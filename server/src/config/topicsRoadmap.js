/**
 * Core DSA topic taxonomy mapped to Codeforces tags, prerequisite order,
 * and typical rating milestones where mastery impacts contest performance.
 */
export const TOPICS_ROADMAP = [
  {
    tag: "implementation",
    label: "Implementation",
    tier: 1,
    minRating: 800,
    contestWeight: 9,
    prerequisites: [],
    description: "Translating problem constraints cleanly into bug-free code."
  },
  {
    tag: "math",
    label: "Math & Ad-hoc",
    tier: 1,
    minRating: 800,
    contestWeight: 10,
    prerequisites: [],
    description: "Parity, modular arithmetic, invariants, and counting insights."
  },
  {
    tag: "greedy",
    label: "Greedy",
    tier: 1,
    minRating: 800,
    contestWeight: 10,
    prerequisites: ["implementation"],
    description: "Optimal local choices, exchange arguments, and sorting tricks."
  },
  {
    tag: "brute force",
    label: "Brute Force",
    tier: 1,
    minRating: 800,
    contestWeight: 7,
    prerequisites: ["implementation"],
    description: "Bounded search, pruning, and checking small constraint spaces."
  },
  {
    tag: "constructive algorithms",
    label: "Constructive",
    tier: 1,
    minRating: 900,
    contestWeight: 9,
    prerequisites: ["greedy", "math"],
    description: "Building valid permutations, grids, or sequences under constraints."
  },
  {
    tag: "sortings",
    label: "Sortings",
    tier: 1,
    minRating: 800,
    contestWeight: 8,
    prerequisites: ["implementation"],
    description: "Custom comparators, sweep-line prep, and order statistics."
  },
  {
    tag: "strings",
    label: "Strings",
    tier: 1,
    minRating: 800,
    contestWeight: 7,
    prerequisites: ["implementation"],
    description: "Frequency maps, palindromes, KMP/Z-function at higher ratings."
  },
  {
    tag: "two pointers",
    label: "Two Pointers",
    tier: 2,
    minRating: 1000,
    contestWeight: 9,
    prerequisites: ["sortings"],
    description: "Sliding windows and monotonic index sweeps in O(N)."
  },
  {
    tag: "binary search",
    label: "Binary Search",
    tier: 2,
    minRating: 1100,
    contestWeight: 10,
    prerequisites: ["sortings"],
    description: "Binary search on answer and monotonic predicate design."
  },
  {
    tag: "number theory",
    label: "Number Theory",
    tier: 2,
    minRating: 1100,
    contestWeight: 8,
    prerequisites: ["math"],
    description: "GCD, primes, sieve, prime factorization, and modular inverse."
  },
  {
    tag: "bitmasks",
    label: "Bitmasks",
    tier: 2,
    minRating: 1100,
    contestWeight: 8,
    prerequisites: ["math"],
    description: "Bitwise properties, XOR invariants, and subset iteration."
  },
  {
    tag: "data structures",
    label: "Data Structures",
    tier: 2,
    minRating: 1200,
    contestWeight: 9,
    prerequisites: ["sortings", "binary search"],
    description: "Sets, priority queues, Fenwick/Segment trees, sparse tables."
  },
  {
    tag: "dp",
    label: "Dynamic Programming",
    tier: 2,
    minRating: 1200,
    contestWeight: 10,
    prerequisites: ["greedy", "brute force"],
    description: "State definition, transitions, knapsack, LIS, and tree/bitmask DP."
  },
  {
    tag: "dfs and similar",
    label: "DFS & Traversal",
    tier: 2,
    minRating: 1200,
    contestWeight: 9,
    prerequisites: ["implementation"],
    description: "Connected components, flood fill, cycles, and recursion."
  },
  {
    tag: "graphs",
    label: "Graphs",
    tier: 3,
    minRating: 1300,
    contestWeight: 9,
    prerequisites: ["dfs and similar"],
    description: "BFS, Dijkstra, topological sort, bipartite checks, SCC."
  },
  {
    tag: "trees",
    label: "Trees",
    tier: 3,
    minRating: 1300,
    contestWeight: 9,
    prerequisites: ["dfs and similar"],
    description: "Subtree sizes, diameter, LCA, and rerooting DP."
  },
  {
    tag: "combinatorics",
    label: "Combinatorics",
    tier: 3,
    minRating: 1400,
    contestWeight: 8,
    prerequisites: ["number theory", "dp"],
    description: "nCr mod p, inclusion-exclusion, and counting arrangements."
  },
  {
    tag: "dsu",
    label: "Disjoint Set (DSU)",
    tier: 3,
    minRating: 1400,
    contestWeight: 8,
    prerequisites: ["graphs"],
    description: "Union-find, Kruskal MST, and offline connectivity queries."
  },
  {
    tag: "shortest paths",
    label: "Shortest Paths",
    tier: 3,
    minRating: 1400,
    contestWeight: 8,
    prerequisites: ["graphs"],
    description: "0-1 BFS, Dijkstra, Bellman-Ford, Floyd-Warshall."
  },
  {
    tag: "games",
    label: "Game Theory",
    tier: 3,
    minRating: 1400,
    contestWeight: 6,
    prerequisites: ["math", "dp"],
    description: "Winning/losing states, Nim, Grundy numbers."
  }
];

export const RATING_BUCKETS = [
  { id: "800-1000", label: "800–1000", min: 800, max: 1000 },
  { id: "1100-1200", label: "1100–1200", min: 1100, max: 1200 },
  { id: "1300-1400", label: "1300–1400", min: 1300, max: 1400 },
  { id: "1500-1600", label: "1500–1600", min: 1500, max: 1600 },
  { id: "1700-1800", label: "1700–1800", min: 1700, max: 1800 },
  { id: "1900+", label: "1900+", min: 1900, max: 4000 }
];

export const MISTAKE_TAG_OPTIONS = [
  "Missed Edge Case",
  "Couldn't Spot Observation",
  "TLE / Wrong Complexity",
  "Implementation Bug",
  "New Technique Needed",
  "Misread Constraints"
];
