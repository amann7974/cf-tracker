import { UserProfile } from "../models/UserProfile.js";
import { SolvedProblem } from "../models/SolvedProblem.js";
import { ProblemCatalog } from "../models/ProblemCatalog.js";

export async function seedDemoWorkspace() {
  const handle = "demo_coder";

  await UserProfile.updateMany({}, { isActive: false });
  const profile = await UserProfile.findOneAndUpdate(
    { handle },
    {
      handle,
      displayName: "Demo Competitor",
      currentRating: 1342,
      maxRating: 1388,
      targetRating: 1600,
      rank: "pupil",
      isActive: true,
      lastSyncedAt: new Date(),
      contestHistory: [
        {
          contestId: 1945,
          contestName: "Codeforces Round 935 (Div. 3)",
          rank: 1420,
          oldRating: 1280,
          newRating: 1315,
          ratingUpdateTimeSeconds: Math.floor(Date.now() / 1000) - 86400 * 21
        },
        {
          contestId: 1955,
          contestName: "Codeforces Round 938 (Div. 3)",
          rank: 980,
          oldRating: 1315,
          newRating: 1342,
          ratingUpdateTimeSeconds: Math.floor(Date.now() / 1000) - 86400 * 7
        }
      ]
    },
    { upsert: true, new: true }
  );

  const now = Date.now();
  const day = 86400 * 1000;

  const sampleProblems = [
    { problemKey: "1945A", contestId: 1945, index: "A", name: "Setting up Camp", rating: 800, tags: ["greedy", "math"], isContestSolve: true, solveMode: "solo", clarityScore: 5, notes: "Simple modular check.", mistakeTags: [] },
    { problemKey: "1945B", contestId: 1945, index: "B", name: "Fireworks", rating: 900, tags: ["math"], isContestSolve: true, solveMode: "solo", clarityScore: 5, notes: "Count multiples cleanly.", mistakeTags: [] },
    { problemKey: "1945C", contestId: 1945, index: "C", name: "Left and Right Houses", rating: 1200, tags: ["implementation", "brute force"], isContestSolve: true, solveMode: "solo", clarityScore: 4, notes: "Prefix sums for zeros/ones.", mistakeTags: [] },
    { problemKey: "1945E", contestId: 1945, index: "E", name: "Binary Search", rating: 1400, tags: ["binary search", "greedy"], isContestSolve: false, solveMode: "editorial", clarityScore: 3, notes: "Check whether target x appeared along the simulated binary search path.", mistakeTags: ["Missed Edge Case"], nextReviewDate: new Date(now - day) },
    { problemKey: "1955A", contestId: 1955, index: "A", name: "Yogurt Sale", rating: 800, tags: ["math", "greedy"], isContestSolve: true, solveMode: "solo", clarityScore: 5, notes: "", mistakeTags: [] },
    { problemKey: "1955B", contestId: 1955, index: "B", name: "Progressive Square", rating: 1000, tags: ["implementation", "sortings"], isContestSolve: true, solveMode: "solo", clarityScore: 5, notes: "", mistakeTags: [] },
    { problemKey: "1955C", contestId: 1955, index: "C", name: "Inhabitant of the Deep Sea", rating: 1300, tags: ["greedy", "two pointers"], isContestSolve: true, solveMode: "solo", clarityScore: 4, notes: "Simulate attacks from left/right ends.", mistakeTags: [] },
    { problemKey: "1914D", contestId: 1914, index: "D", name: "Three Activities", rating: 1200, tags: ["dp", "greedy", "sortings"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Only top-3 indices per activity matter.", mistakeTags: [] },
    { problemKey: "1914E2", contestId: 1914, index: "E2", name: "Game with Marbles (Hard)", rating: 1400, tags: ["greedy", "sortings", "games"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Sort by a[i] + b[i] descending.", mistakeTags: [] },
    { problemKey: "1914F", contestId: 1914, index: "F", name: "Programming Competition", rating: 1600, tags: ["dfs and similar", "greedy", "trees"], isContestSolve: false, solveMode: "hint", clarityScore: 3, notes: "Pair heaviest subtree when its size > half.", mistakeTags: ["Couldn't Spot Observation"], nextReviewDate: new Date(now) },
    { problemKey: "1881D", contestId: 1881, index: "D", name: "Divide and Equalize", rating: 1300, tags: ["math", "number theory"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Prime factor exponent sum divisible by n.", mistakeTags: [] },
    { problemKey: "1881E", contestId: 1881, index: "E", name: "Block Sequence", rating: 1500, tags: ["dp"], isContestSolve: false, solveMode: "editorial", clarityScore: 2, notes: "Iterate backwards: keep or delete current element.", mistakeTags: ["Couldn't Spot Observation"], nextReviewDate: new Date(now - 2 * day) },
    { problemKey: "1873F", contestId: 1873, index: "F", name: "Money Trees", rating: 1300, tags: ["binary search", "two pointers"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Reset window whenever divisibility breaks.", mistakeTags: [] },
    { problemKey: "1873G", contestId: 1873, index: "G", name: "ABBC or BACB", rating: 1500, tags: ["greedy", "constructive algorithms"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Drop minimum A-block if no adjacent B.", mistakeTags: [] },
    { problemKey: "1843D", contestId: 1843, index: "D", name: "Apple Tree", rating: 1200, tags: ["dfs and similar", "trees"], isContestSolve: false, solveMode: "solo", clarityScore: 5, notes: "Multiply leaf counts of u and v.", mistakeTags: [] },
    { problemKey: "1857D", contestId: 1857, index: "D", name: "Strong Vertices", rating: 1300, tags: ["math", "sortings", "trees"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Maximize a[u] - b[u].", mistakeTags: [] },
    { problemKey: "1857F", contestId: 1857, index: "F", name: "Sum and Product", rating: 1600, tags: ["binary search", "math"], isContestSolve: false, solveMode: "editorial", clarityScore: 3, notes: "Solve quadratic x^2 - b*x + c = 0.", mistakeTags: ["TLE / Wrong Complexity"], nextReviewDate: new Date(now + 2 * day) },
    { problemKey: "1915E", contestId: 1915, index: "E", name: "Romantic Glasses", rating: 1300, tags: ["data structures", "greedy", "math"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Alternating sign prefix sum + set check.", mistakeTags: [] },
    { problemKey: "1899C", contestId: 1899, index: "C", name: "Yarik and Array", rating: 1100, tags: ["dp", "greedy", "two pointers"], isContestSolve: false, solveMode: "solo", clarityScore: 5, notes: "Kadane with parity alternation guard.", mistakeTags: [] },
    { problemKey: "1899E", contestId: 1899, index: "E", name: "Queue Sort", rating: 1300, tags: ["greedy", "implementation"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Suffix after global minimum must already be sorted.", mistakeTags: [] },
    { problemKey: "1921D", contestId: 1921, index: "D", name: "Very Different Array", rating: 1100, tags: ["greedy", "sortings", "two pointers"], isContestSolve: false, solveMode: "solo", clarityScore: 5, notes: "Match smallest with largest from both ends.", mistakeTags: [] },
    { problemKey: "1931E", contestId: 1931, index: "E", name: "Anna and the Valentine's Day Gift", rating: 1400, tags: ["greedy", "math", "sortings"], isContestSolve: false, solveMode: "solo", clarityScore: 4, notes: "Sort by trailing zeros descending.", mistakeTags: [] }
  ];

  for (let i = 0; i < sampleProblems.length; i++) {
    const p = sampleProblems[i];
    await SolvedProblem.findOneAndUpdate(
      { handle, problemKey: p.problemKey },
      {
        $set: {
          ...p,
          handle,
          solvedAt: new Date(now - (sampleProblems.length - i) * day),
          attemptsBeforeAc: p.solveMode === "solo" ? 1 : 3,
          source: "seed"
        }
      },
      { upsert: true }
    );
  }

  // Seed lightweight sample catalog for upsolve & blind recommendations
  const sampleCatalog = [
    { problemKey: "1945D", contestId: 1945, index: "D", name: "Seraphim the Owl", rating: 1300, tags: ["greedy", "dp"], solvedCount: 14500 },
    { problemKey: "1945F", contestId: 1945, index: "F", name: "Kirill and Mushrooms", rating: 1600, tags: ["data structures", "sortings"], solvedCount: 6800 },
    { problemKey: "1955D", contestId: 1955, index: "D", name: "Inaccurate Subsequence Search", rating: 1400, tags: ["two pointers", "data structures"], solvedCount: 12100 },
    { problemKey: "1955E", contestId: 1955, index: "E", name: "Long Inversions", rating: 1600, tags: ["greedy", "implementation"], solvedCount: 6400 },
    { problemKey: "1921E", contestId: 1921, index: "E", name: "Eat the Chip", rating: 1500, tags: ["games", "greedy", "math"], solvedCount: 9200 },
    { problemKey: "1829F", contestId: 1829, index: "F", name: "Forever Winter", rating: 1300, tags: ["dfs and similar", "graphs"], solvedCount: 16400 },
    { problemKey: "1846E1", contestId: 1846, index: "E1", name: "Rudolf and Snowflakes", rating: 1300, tags: ["brute force", "math"], solvedCount: 15100 },
    { problemKey: "1850F", contestId: 1850, index: "F", name: "We Were Both Children", rating: 1300, tags: ["brute force", "number theory"], solvedCount: 18300 },
    { problemKey: "1931F", contestId: 1931, index: "F", name: "Chat Screenshots", rating: 1500, tags: ["dfs and similar", "graphs"], solvedCount: 8900 },
    { problemKey: "1915F", contestId: 1915, index: "F", name: "Greetings", rating: 1500, tags: ["data structures", "sortings"], solvedCount: 14200 },
    { problemKey: "1907E", contestId: 1907, index: "E", name: "Good Triples", rating: 1600, tags: ["combinatorics", "number theory"], solvedCount: 11200 },
    { problemKey: "1872E", contestId: 1872, index: "E", name: "Data Structures Fan", rating: 1500, tags: ["bitmasks", "data structures"], solvedCount: 13700 }
  ];

  for (const item of sampleCatalog) {
    await ProblemCatalog.findOneAndUpdate(
      { problemKey: item.problemKey },
      { $set: item },
      { upsert: true }
    );
  }

  return profile;
}
