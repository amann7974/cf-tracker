import express from "express";
import { SolvedProblem } from "../models/SolvedProblem.js";
import { ProblemCatalog } from "../models/ProblemCatalog.js";
import { getActiveProfile } from "./profileRoutes.js";
import {
  buildDashboardSummary,
  buildBlindRecommendations,
  computeTopicAnalytics
} from "../services/analyticsService.js";
import { MISTAKE_TAG_OPTIONS } from "../config/topicsRoadmap.js";

const router = express.Router();

router.get("/dashboard", async (req, res, next) => {
  try {
    const profile = await getActiveProfile();
    if (!profile) {
      return res.json({ empty: true, mistakeTagOptions: MISTAKE_TAG_OPTIONS });
    }

    const [solvedProblems, catalogProblems] = await Promise.all([
      SolvedProblem.find({ handle: profile.handle }).lean(),
      ProblemCatalog.find({}).lean()
    ]);

    const summary = buildDashboardSummary(profile, solvedProblems, catalogProblems);
    res.json({
      empty: false,
      profile,
      mistakeTagOptions: MISTAKE_TAG_OPTIONS,
      ...summary
    });
  } catch (err) {
    next(err);
  }
});

router.get("/recommendations", async (req, res, next) => {
  try {
    const profile = await getActiveProfile();
    if (!profile) {
      return res.json({ recommendations: [] });
    }

    const topicFilter = req.query.topic && req.query.topic !== "all" ? req.query.topic : null;
    const limit = Math.min(30, Number(req.query.limit) || 12);

    const [solvedProblems, catalogProblems] = await Promise.all([
      SolvedProblem.find({ handle: profile.handle }).lean(),
      ProblemCatalog.find({}).lean()
    ]);

    const topics = computeTopicAnalytics(profile, solvedProblems);
    const recommendations = buildBlindRecommendations(
      topics,
      solvedProblems,
      catalogProblems,
      profile,
      { limit, topicFilter }
    );

    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
});

export default router;
