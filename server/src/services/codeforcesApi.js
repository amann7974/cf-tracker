const CF_BASE_URL = "https://codeforces.com/api";

async function fetchCfJson(endpoint) {
  const response = await fetch(`${CF_BASE_URL}/${endpoint}`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    throw new Error(`Codeforces API HTTP ${response.status} on ${endpoint}`);
  }
  const data = await response.json();
  if (data.status !== "OK") {
    throw new Error(data.comment || `Codeforces API error on ${endpoint}`);
  }
  return data.result;
}

export async function fetchUserInfo(handle) {
  const users = await fetchCfJson(`user.info?handles=${encodeURIComponent(handle)}`);
  return users[0] || null;
}

export async function fetchUserRatingHistory(handle) {
  try {
    return await fetchCfJson(`user.rating?handle=${encodeURIComponent(handle)}`);
  } catch (err) {
    // Unrated handles may return an empty or error response on user.rating
    if (String(err.message).toLowerCase().includes("not found")) {
      throw err;
    }
    return [];
  }
}

export async function fetchUserSubmissions(handle) {
  return fetchCfJson(`user.status?handle=${encodeURIComponent(handle)}&from=1&count=5000`);
}

export async function fetchProblemsetCatalog() {
  const result = await fetchCfJson("problemset.problems");
  const statsMap = new Map();
  for (const stat of result.problemStatistics || []) {
    statsMap.set(`${stat.contestId}${stat.index}`, stat.solvedCount || 0);
  }
  return (result.problems || [])
    .filter((p) => p.contestId && p.index && p.name)
    .map((p) => {
      const problemKey = `${p.contestId}${p.index}`;
      return {
        problemKey,
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: p.rating || null,
        tags: p.tags || [],
        solvedCount: statsMap.get(problemKey) || 0
      };
    });
}

/**
 * Aggregates raw CF submissions into deduplicated accepted problems
 * while tracking attempts before first AC and contest participation.
 */
export function aggregateAcceptedSubmissions(submissions) {
  const sorted = [...submissions].sort(
    (a, b) => (a.creationTimeSeconds || 0) - (b.creationTimeSeconds || 0)
  );

  const attemptCounts = new Map();
  const acceptedMap = new Map();
  const participatedContests = new Map();

  for (const sub of sorted) {
    const p = sub.problem;
    if (!p || !p.contestId || !p.index) continue;

    const key = `${p.contestId}${p.index}`;
    const isContest =
      sub.author?.participantType === "CONTESTANT" ||
      sub.author?.participantType === "OUT_OF_COMPETITION";

    if (isContest) {
      if (!participatedContests.has(p.contestId)) {
        participatedContests.set(p.contestId, new Set());
      }
      if (sub.verdict === "OK") {
        participatedContests.get(p.contestId).add(p.index);
      }
    }

    if (acceptedMap.has(key)) continue;

    const prevAttempts = attemptCounts.get(key) || 0;
    attemptCounts.set(key, prevAttempts + 1);

    if (sub.verdict === "OK") {
      acceptedMap.set(key, {
        problemKey: key,
        contestId: p.contestId,
        index: p.index,
        name: p.name,
        rating: p.rating || null,
        tags: p.tags || [],
        solvedAt: new Date((sub.creationTimeSeconds || Date.now() / 1000) * 1000),
        isContestSolve: isContest,
        attemptsBeforeAc: prevAttempts + 1
      });
    }
  }

  return {
    acceptedProblems: Array.from(acceptedMap.values()),
    participatedContests
  };
}
