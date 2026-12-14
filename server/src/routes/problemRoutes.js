import express from "express";
import { SolvedProblem } from "../models/SolvedProblem.js";
import { getActiveProfile } from "./profileRoutes.js";

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const profile = await getActiveProfile();
    if (!profile) {
      return res.json({ problems: [], total: 0 });
    }

    const {
      topic,
      minRating,
      maxRating,
      solveMode,
      maxClarity,
      contestOnly,
      search
    } = req.query;

    const query = { handle: profile.handle };
    if (topic && topic !== "all") query.tags = topic;
    if (solveMode && solveMode !== "all") query.solveMode = solveMode;
    if (contestOnly === "true") query.isContestSolve = true;
    if (maxClarity) query.clarityScore = { $lte: Number(maxClarity) };

    if (minRating || maxRating) {
      query.rating = {};
      if (minRating) query.rating.$gte = Number(minRating);
      if (maxRating) query.rating.$lte = Number(maxRating);
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { problemKey: regex }, { notes: regex }];
    }

    const problems = await SolvedProblem.find(query).sort({ solvedAt: -1 }).limit(500);
    res.json({ problems, total: problems.length });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const profile = await getActiveProfile();
    if (!profile) {
      return res.status(400).json({ error: "Create or sync a profile first." });
    }

    const {
      problemKey,
      name,
      rating,
      tags,
      solveMode = "solo",
      clarityScore = 4,
      mistakeTags = [],
      notes = "",
      isContestSolve = false
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Problem name is required." });
    }

    const cleanKey = (problemKey && problemKey.trim()) || `MAN-${Date.now()}`;
    const nextReviewDate =
      solveMode !== "solo" ? new Date(Date.now() + 7 * 86400 * 1000) : null;

    const created = await SolvedProblem.findOneAndUpdate(
      { handle: profile.handle, problemKey: cleanKey },
      {
        $set: {
          handle: profile.handle,
          problemKey: cleanKey,
          name: name.trim(),
          rating: rating ? Number(rating) : null,
          tags: Array.isArray(tags) ? tags : [],
          solveMode,
          clarityScore: Number(clarityScore),
          mistakeTags,
          notes,
          isContestSolve: Boolean(isContestSolve),
          nextReviewDate,
          source: "manual",
          solvedAt: new Date()
        }
      },
      { upsert: true, new: true }
    );

    res.status(201).json({ problem: created });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const {
      solveMode,
      clarityScore,
      mistakeTags,
      notes,
      markReviewed,
      nextReviewDate
    } = req.body;

    const problem = await SolvedProblem.findById(req.params.id);
    if (!problem) {
      return res.status(404).json({ error: "Problem not found." });
    }

    if (solveMode && ["solo", "hint", "editorial"].includes(solveMode)) {
      problem.solveMode = solveMode;
      if (solveMode !== "solo" && !problem.nextReviewDate && !nextReviewDate) {
        problem.nextReviewDate = new Date(Date.now() + 7 * 86400 * 1000);
      } else if (solveMode === "solo" && nextReviewDate === undefined) {
        problem.nextReviewDate = null;
      }
    }

    if (clarityScore !== undefined) {
      problem.clarityScore = Math.max(1, Math.min(5, Number(clarityScore)));
    }
    if (Array.isArray(mistakeTags)) {
      problem.mistakeTags = mistakeTags;
    }
    if (typeof notes === "string") {
      problem.notes = notes;
    }
    if (nextReviewDate !== undefined) {
      problem.nextReviewDate = nextReviewDate ? new Date(nextReviewDate) : null;
    }
    if (markReviewed) {
      problem.reviewCount = (problem.reviewCount || 0) + 1;
      problem.solveMode = "solo";
      problem.clarityScore = Math.max(problem.clarityScore || 3, 4);
      problem.nextReviewDate = null;
    }

    await problem.save();
    res.json({ problem });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await SolvedProblem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Problem not found." });
    }
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
