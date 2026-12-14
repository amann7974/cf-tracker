import express from "express";
import { UserProfile } from "../models/UserProfile.js";
import { SolvedProblem } from "../models/SolvedProblem.js";
import { ProblemCatalog } from "../models/ProblemCatalog.js";
import {
  fetchUserInfo,
  fetchUserRatingHistory,
  fetchUserSubmissions,
  fetchProblemsetCatalog,
  aggregateAcceptedSubmissions
} from "../services/codeforcesApi.js";
import { seedDemoWorkspace } from "../services/demoSeedService.js";

const router = express.Router();

export async function getActiveProfile() {
  let profile = await UserProfile.findOne({ isActive: true }).sort({ updatedAt: -1 });
  if (!profile) {
    profile = await UserProfile.findOne().sort({ updatedAt: -1 });
  }
  return profile;
}

router.get("/", async (req, res, next) => {
  try {
    const profile = await getActiveProfile();
    const allProfiles = await UserProfile.find({}, "handle currentRating targetRating rank lastSyncedAt isActive").sort({ updatedAt: -1 });
    res.json({ profile, profiles: allProfiles });
  } catch (err) {
    next(err);
  }
});

router.put("/", async (req, res, next) => {
  try {
    const { handle, targetRating } = req.body;
    let profile = handle
      ? await UserProfile.findOne({ handle: handle.trim().toLowerCase() })
      : await getActiveProfile();

    if (!profile) {
      return res.status(404).json({ error: "Profile not found. Sync a handle or load sample data first." });
    }

    if (typeof targetRating === "number" && targetRating >= 800 && targetRating <= 3500) {
      profile.targetRating = targetRating;
    }
    await UserProfile.updateMany({ _id: { $ne: profile._id } }, { isActive: false });
    profile.isActive = true;
    await profile.save();

    res.json({ profile });
  } catch (err) {
    next(err);
  }
});

router.post("/sync", async (req, res, next) => {
  try {
    const rawHandle = req.body.handle;
    if (!rawHandle || !rawHandle.trim()) {
      return res.status(400).json({ error: "Codeforces handle is required." });
    }
    const handle = rawHandle.trim().toLowerCase();
    const targetRating = Number(req.body.targetRating) || undefined;
    const refreshCatalog = Boolean(req.body.refreshCatalog);

    const [userInfo, ratingHistory, submissions] = await Promise.all([
      fetchUserInfo(handle),
      fetchUserRatingHistory(handle),
      fetchUserSubmissions(handle)
    ]);

    if (!userInfo) {
      return res.status(404).json({ error: `Codeforces user "${rawHandle}" not found.` });
    }

    const { acceptedProblems } = aggregateAcceptedSubmissions(submissions);

    await UserProfile.updateMany({}, { isActive: false });
    const currentRating = userInfo.rating || 800;
    const existingProfile = await UserProfile.findOne({ handle });

    const profile = await UserProfile.findOneAndUpdate(
      { handle },
      {
        handle,
        displayName: userInfo.handle,
        currentRating,
        maxRating: userInfo.maxRating || currentRating,
        targetRating: targetRating || existingProfile?.targetRating || Math.min(3000, currentRating + 200),
        rank: userInfo.rank || "unrated",
        avatar: userInfo.titlePhoto || "",
        contestHistory: ratingHistory.slice(-30),
        lastSyncedAt: new Date(),
        isActive: true
      },
      { upsert: true, new: true }
    );

    if (acceptedProblems.length > 0) {
      const bulkOps = acceptedProblems.map((p) => ({
        updateOne: {
          filter: { handle, problemKey: p.problemKey },
          update: {
            $set: {
              contestId: p.contestId,
              index: p.index,
              name: p.name,
              rating: p.rating,
              tags: p.tags,
              solvedAt: p.solvedAt,
              isContestSolve: p.isContestSolve,
              attemptsBeforeAc: p.attemptsBeforeAc,
              source: "codeforces"
            },
            $setOnInsert: {
              handle,
              problemKey: p.problemKey,
              solveMode: "solo",
              clarityScore: 4,
              mistakeTags: [],
              notes: ""
            }
          },
          upsert: true
        }
      }));
      await SolvedProblem.bulkWrite(bulkOps);
    }

    // Refresh problemset catalog if empty or explicitly requested
    const catalogCount = await ProblemCatalog.countDocuments();
    if (refreshCatalog || catalogCount < 100) {
      try {
        const catalog = await fetchProblemsetCatalog();
        const catalogOps = catalog.map((item) => ({
          updateOne: {
            filter: { problemKey: item.problemKey },
            update: { $set: item },
            upsert: true
          }
        }));
        // Write in chunks to keep memory/packets small
        for (let i = 0; i < catalogOps.length; i += 1000) {
          await ProblemCatalog.bulkWrite(catalogOps.slice(i, i + 1000));
        }
      } catch (catalogErr) {
        console.warn("Catalog refresh skipped:", catalogErr.message);
      }
    }

    res.json({
      profile,
      syncedAcceptedCount: acceptedProblems.length
    });
  } catch (err) {
    next(err);
  }
});

router.post("/demo", async (req, res, next) => {
  try {
    const profile = await seedDemoWorkspace();
    res.json({ profile, seeded: true });
  } catch (err) {
    next(err);
  }
});

export default router;
