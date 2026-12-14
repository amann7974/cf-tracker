import test from "node:test";
import assert from "node:assert/strict";
import { aggregateAcceptedSubmissions } from "../src/services/codeforcesApi.js";
import {
  classifyTopicStrength,
  computeTopicAnalytics,
  buildLearningRecommendations,
  buildBlindRecommendations,
  buildUpsolveQueue,
  buildDashboardSummary
} from "../src/services/analyticsService.js";

test("aggregateAcceptedSubmissions deduplicates ACs and counts attempts", () => {
  const submissions = [
    {
      creationTimeSeconds: 1000,
      verdict: "WRONG_ANSWER",
      author: { participantType: "CONTESTANT" },
      problem: { contestId: 1945, index: "C", name: "Houses", rating: 1200, tags: ["implementation"] }
    },
    {
      creationTimeSeconds: 1100,
      verdict: "OK",
      author: { participantType: "CONTESTANT" },
      problem: { contestId: 1945, index: "C", name: "Houses", rating: 1200, tags: ["implementation"] }
    },
    {
      creationTimeSeconds: 1500,
      verdict: "OK",
      author: { participantType: "PRACTICE" },
      problem: { contestId: 1945, index: "C", name: "Houses", rating: 1200, tags: ["implementation"] }
    }
  ];

  const { acceptedProblems, participatedContests } = aggregateAcceptedSubmissions(submissions);
  assert.equal(acceptedProblems.length, 1);
  assert.equal(acceptedProblems[0].problemKey, "1945C");
  assert.equal(acceptedProblems[0].attemptsBeforeAc, 2);
  assert.equal(acceptedProblems[0].isContestSolve, true);
  assert.ok(participatedContests.get(1945).has("C"));
});

test("classifyTopicStrength separates Strong, Medium, Weak, and To Learn", () => {
  assert.equal(
    classifyTopicStrength({ totalSolved: 0, soloSolved: 0, maxRatingSolo: 0, avgClarity: 0, currentRating: 1300 }),
    "To Learn"
  );
  assert.equal(
    classifyTopicStrength({ totalSolved: 6, soloSolved: 5, maxRatingSolo: 1400, avgClarity: 4.0, currentRating: 1300 }),
    "Strong"
  );
  assert.equal(
    classifyTopicStrength({ totalSolved: 4, soloSolved: 2, maxRatingSolo: 1200, avgClarity: 3.5, currentRating: 1300 }),
    "Medium"
  );
  assert.equal(
    classifyTopicStrength({ totalSolved: 4, soloSolved: 1, maxRatingSolo: 1000, avgClarity: 2.0, currentRating: 1400 }),
    "Weak"
  );
});

test("buildDashboardSummary computes matrix cells, max solo rating, and recommendations", () => {
  const profile = {
    handle: "tester",
    currentRating: 1300,
    targetRating: 1600,
    contestHistory: [{ contestId: 1955, contestName: "Round 938" }]
  };

  const now = new Date();
  const solved = [
    { problemKey: "1955A", contestId: 1955, index: "A", name: "A", rating: 800, tags: ["greedy"], solveMode: "solo", clarityScore: 5, isContestSolve: true, solvedAt: now, mistakeTags: [] },
    { problemKey: "1955B", contestId: 1955, index: "B", name: "B", rating: 1100, tags: ["greedy"], solveMode: "solo", clarityScore: 5, isContestSolve: true, solvedAt: now, mistakeTags: [] },
    { problemKey: "1955C", contestId: 1955, index: "C", name: "C", rating: 1300, tags: ["greedy"], solveMode: "solo", clarityScore: 4, isContestSolve: true, solvedAt: now, mistakeTags: [] },
    { problemKey: "1914D", contestId: 1914, index: "D", name: "D", rating: 1400, tags: ["greedy"], solveMode: "solo", clarityScore: 4, isContestSolve: false, solvedAt: now, mistakeTags: [] },
    { problemKey: "1914E", contestId: 1914, index: "E", name: "E", rating: 1500, tags: ["greedy"], solveMode: "solo", clarityScore: 4, isContestSolve: false, solvedAt: now, mistakeTags: [] },
    { problemKey: "1881E", contestId: 1881, index: "E", name: "Block Seq", rating: 1500, tags: ["dp"], solveMode: "editorial", clarityScore: 2, isContestSolve: false, solvedAt: now, mistakeTags: ["Couldn't Spot Observation"] }
  ];

  const catalog = [
    { problemKey: "1955D", contestId: 1955, index: "D", name: "Upsolve D", rating: 1400, tags: ["dp"], solvedCount: 10000 },
    { problemKey: "1955E", contestId: 1955, index: "E", name: "Upsolve E", rating: 1600, tags: ["graphs"], solvedCount: 5000 }
  ];

  const summary = buildDashboardSummary(profile, solved, catalog);
  assert.equal(summary.kpis.totalSolved, 6);
  assert.equal(summary.kpis.soloSolved, 5);
  assert.equal(summary.kpis.highestRatingOverall, 1500);
  assert.equal(summary.kpis.highestRatingSolo, 1500);

  const greedy = summary.topics.find((t) => t.tag === "greedy");
  assert.equal(greedy.strength, "Strong");
  assert.equal(greedy.maxRatingSolo, 1500);
  assert.equal(greedy.matrixCells["1500-1600"].solo, 1);

  const dp = summary.topics.find((t) => t.tag === "dp");
  assert.equal(dp.strength, "To Learn");
  assert.equal(dp.maxRatingOverall, 1500);
  assert.equal(dp.maxRatingSolo, 0);

  assert.equal(summary.upsolveQueue.length, 2);
  assert.equal(summary.upsolveQueue[0].problemKey, "1955D");

  const blind = buildBlindRecommendations(summary.topics, solved, catalog, profile);
  assert.ok(blind.some((b) => b.problemKey === "1955D"));
  assert.ok(buildLearningRecommendations(summary.topics, profile).length > 0);
});
