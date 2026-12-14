import {
  TOPICS_ROADMAP,
  RATING_BUCKETS
} from "../config/topicsRoadmap.js";

function getBucketForRating(rating) {
  if (!rating) return null;
  for (const bucket of RATING_BUCKETS) {
    if (rating >= bucket.min && rating <= bucket.max) {
      return bucket.id;
    }
  }
  return null;
}

/**
 * Classifies a DSA topic into Strong / Medium / Weak / To Learn
 * based on solo mastery, peak solo rating relative to currentRating, and clarity.
 */
export function classifyTopicStrength({
  totalSolved,
  soloSolved,
  maxRatingSolo,
  avgClarity,
  currentRating
}) {
  if (totalSolved === 0) return "To Learn";
  if (soloSolved >= 5 && maxRatingSolo >= currentRating && avgClarity >= 3.5) {
    return "Strong";
  }
  if (
    soloSolved >= 2 &&
    (maxRatingSolo >= Math.max(800, currentRating - 200) || totalSolved >= 4)
  ) {
    return "Medium";
  }
  if (soloSolved === 0 && totalSolved <= 2) {
    return "To Learn";
  }
  return "Weak";
}

export function computeTopicAnalytics(profile, solvedProblems) {
  const currentRating = profile?.currentRating || 1000;
  const targetRating = profile?.targetRating || Math.max(1200, currentRating + 200);
  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

  const roadmapMap = new Map(TOPICS_ROADMAP.map((t) => [t.tag, t]));
  const topicBuckets = new Map();

  for (const item of TOPICS_ROADMAP) {
    topicBuckets.set(item.tag, []);
  }

  for (const prob of solvedProblems) {
    const tags = prob.tags && prob.tags.length > 0 ? prob.tags : ["implementation"];
    for (const tag of tags) {
      if (!topicBuckets.has(tag)) {
        topicBuckets.set(tag, []);
      }
      topicBuckets.get(tag).push(prob);
    }
  }

  const topics = [];

  for (const [tag, probs] of topicBuckets.entries()) {
    const meta = roadmapMap.get(tag) || {
      tag,
      label: tag.replace(/\b\w/g, (c) => c.toUpperCase()),
      tier: 3,
      minRating: 1200,
      contestWeight: 5,
      prerequisites: [],
      description: `Codeforces problems tagged with "${tag}".`
    };

    const totalSolved = probs.length;
    const soloProbs = probs.filter((p) => p.solveMode === "solo");
    const hintProbs = probs.filter((p) => p.solveMode === "hint");
    const editorialProbs = probs.filter((p) => p.solveMode === "editorial");

    const ratedOverall = probs.filter((p) => typeof p.rating === "number");
    const ratedSolo = soloProbs.filter((p) => typeof p.rating === "number");

    const maxRatingOverall = ratedOverall.length
      ? Math.max(...ratedOverall.map((p) => p.rating))
      : 0;
    const maxRatingSolo = ratedSolo.length
      ? Math.max(...ratedSolo.map((p) => p.rating))
      : 0;

    const avgClarity = totalSolved
      ? Number(
          (
            probs.reduce((acc, p) => acc + (p.clarityScore || 3), 0) / totalSolved
          ).toFixed(2)
        )
      : 0;

    const recentCount = probs.filter(
      (p) => now - new Date(p.solvedAt).getTime() <= thirtyDaysMs
    ).length;

    const strength = classifyTopicStrength({
      totalSolved,
      soloSolved: soloProbs.length,
      maxRatingSolo,
      avgClarity,
      currentRating
    });

    const matrixCells = {};
    for (const bucket of RATING_BUCKETS) {
      matrixCells[bucket.id] = { total: 0, solo: 0, editorial: 0, problemKeys: [] };
    }
    for (const p of probs) {
      const bId = getBucketForRating(p.rating);
      if (bId && matrixCells[bId]) {
        matrixCells[bId].total += 1;
        if (p.solveMode === "solo") matrixCells[bId].solo += 1;
        if (p.solveMode === "editorial") matrixCells[bId].editorial += 1;
        matrixCells[bId].problemKeys.push(p.problemKey);
      }
    }

    const effectiveTarget = Math.max(targetRating, meta.minRating);
    const ratingGap = Math.max(0, effectiveTarget - (maxRatingSolo || 800));

    topics.push({
      tag,
      label: meta.label,
      tier: meta.tier,
      minRating: meta.minRating,
      contestWeight: meta.contestWeight,
      prerequisites: meta.prerequisites,
      description: meta.description,
      totalSolved,
      soloSolved: soloProbs.length,
      hintSolved: hintProbs.length,
      editorialSolved: editorialProbs.length,
      maxRatingOverall,
      maxRatingSolo,
      avgClarity,
      recentCount,
      strength,
      ratingGap,
      matrixCells
    });
  }

  return topics.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    return b.contestWeight - a.contestWeight;
  });
}

export function buildLearningRecommendations(topics, profile) {
  const targetRating = profile?.targetRating || 1400;
  const strengthMap = new Map(topics.map((t) => [t.tag, t.strength]));

  return topics
    .filter((t) => {
      if (t.minRating > targetRating + 200) return false;
      return t.strength === "To Learn" || t.strength === "Weak" || (t.strength === "Medium" && t.maxRatingSolo < targetRating);
    })
    .map((t) => {
      const prereqsMet = (t.prerequisites || []).every((pre) => {
        const s = strengthMap.get(pre);
        return s === "Strong" || s === "Medium";
      });
      const strengthPenalty =
        t.strength === "To Learn" ? 30 : t.strength === "Weak" ? 22 : 12;
      const priorityScore =
        t.contestWeight * 4 +
        strengthPenalty +
        Math.min(25, Math.round(t.ratingGap / 20)) +
        (prereqsMet ? 15 : -10);

      let reason = "";
      if (t.totalSolved === 0) {
        reason = `Unexplored topic relevant at ${t.minRating}+ rating.`;
      } else if (t.maxRatingSolo < targetRating) {
        reason = `Solo ceiling (${t.maxRatingSolo || "none"}) is below your ${targetRating} target.`;
      } else {
        reason = `High editorial reliance or low clarity (${t.avgClarity}/5).`;
      }

      return {
        tag: t.tag,
        label: t.label,
        strength: t.strength,
        minRating: t.minRating,
        maxRatingSolo: t.maxRatingSolo,
        prereqsMet,
        prerequisites: t.prerequisites,
        priorityScore,
        reason
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 8);
}

export function buildBlindRecommendations(
  topics,
  solvedProblems,
  catalogProblems,
  profile,
  { limit = 12, topicFilter = null } = {}
) {
  const targetRating = profile?.targetRating || 1400;
  const currentRating = profile?.currentRating || 1000;
  const solvedKeys = new Set(solvedProblems.map((p) => p.problemKey));

  const focusTags = topicFilter
    ? new Set([topicFilter])
    : new Set(
        topics
          .filter((t) => t.strength === "Weak" || t.strength === "To Learn" || t.strength === "Medium")
          .slice(0, 8)
          .map((t) => t.tag)
      );

  const minR = Math.max(800, Math.min(currentRating, targetRating) - 100);
  const maxR = targetRating + 100;

  const candidates = catalogProblems.filter((p) => {
    if (solvedKeys.has(p.problemKey)) return false;
    if (!p.rating || p.rating < minR || p.rating > maxR) return false;
    return p.tags.some((t) => focusTags.has(t));
  });

  candidates.sort((a, b) => (b.solvedCount || 0) - (a.solvedCount || 0));

  return candidates.slice(0, limit).map((p) => ({
    problemKey: p.problemKey,
    contestId: p.contestId,
    index: p.index,
    name: p.name,
    rating: p.rating,
    tags: p.tags,
    solvedCount: p.solvedCount,
    url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`
  }));
}

export function buildUpsolveQueue(profile, solvedProblems, catalogProblems) {
  const solvedKeys = new Set(solvedProblems.map((p) => p.problemKey));
  const contestSolvedMap = new Map();

  for (const p of solvedProblems) {
    if (p.isContestSolve && p.contestId) {
      if (!contestSolvedMap.has(p.contestId)) {
        contestSolvedMap.set(p.contestId, []);
      }
      contestSolvedMap.get(p.contestId).push(p);
    }
  }

  // Also include recent contests from rating history
  const contestIds = new Set(contestSolvedMap.keys());
  for (const c of (profile?.contestHistory || []).slice(-10)) {
    contestIds.add(c.contestId);
  }

  const catalogByContest = new Map();
  for (const item of catalogProblems) {
    if (!contestIds.has(item.contestId)) continue;
    if (!catalogByContest.has(item.contestId)) {
      catalogByContest.set(item.contestId, []);
    }
    catalogByContest.get(item.contestId).push(item);
  }

  const contestNameMap = new Map(
    (profile?.contestHistory || []).map((c) => [c.contestId, c.contestName])
  );

  const upsolveList = [];

  for (const contestId of Array.from(contestIds).sort((a, b) => b - a)) {
    const problemsInContest = (catalogByContest.get(contestId) || []).sort((a, b) =>
      a.index.localeCompare(b.index)
    );
    const unsolved = problemsInContest.filter((p) => !solvedKeys.has(p.problemKey));
    for (const nextProb of unsolved.slice(0, 2)) {
      upsolveList.push({
        contestId,
        contestName: contestNameMap.get(contestId) || `Contest #${contestId}`,
        problemKey: nextProb.problemKey,
        index: nextProb.index,
        name: nextProb.name,
        rating: nextProb.rating,
        tags: nextProb.tags,
        url: `https://codeforces.com/contest/${contestId}/problem/${nextProb.index}`
      });
    }
    if (upsolveList.length >= 12) break;
  }

  return upsolveList;
}

export function buildDashboardSummary(profile, solvedProblems, catalogProblems = []) {
  const topics = computeTopicAnalytics(profile, solvedProblems);
  const totalSolved = solvedProblems.length;
  const soloSolved = solvedProblems.filter((p) => p.solveMode === "solo").length;
  const contestSolved = solvedProblems.filter((p) => p.isContestSolve).length;

  const ratedAll = solvedProblems.filter((p) => typeof p.rating === "number");
  const ratedSolo = solvedProblems.filter(
    (p) => typeof p.rating === "number" && p.solveMode === "solo"
  );

  const highestRatingOverall = ratedAll.length
    ? Math.max(...ratedAll.map((p) => p.rating))
    : 0;
  const highestRatingSolo = ratedSolo.length
    ? Math.max(...ratedSolo.map((p) => p.rating))
    : 0;

  const now = new Date();
  const reviewQueue = solvedProblems
    .filter(
      (p) =>
        p.solveMode !== "solo" ||
        (p.clarityScore && p.clarityScore <= 2) ||
        (p.nextReviewDate && new Date(p.nextReviewDate) <= now)
    )
    .sort((a, b) => (a.clarityScore || 3) - (b.clarityScore || 3))
    .slice(0, 20);

  const mistakeCounts = {};
  for (const p of solvedProblems) {
    for (const m of p.mistakeTags || []) {
      mistakeCounts[m] = (mistakeCounts[m] || 0) + 1;
    }
  }

  const strengthCounts = {
    Strong: topics.filter((t) => t.strength === "Strong").length,
    Medium: topics.filter((t) => t.strength === "Medium").length,
    Weak: topics.filter((t) => t.strength === "Weak").length,
    "To Learn": topics.filter((t) => t.strength === "To Learn").length
  };

  return {
    kpis: {
      totalSolved,
      soloSolved,
      soloRate: totalSolved ? Math.round((soloSolved / totalSolved) * 100) : 0,
      contestSolved,
      highestRatingOverall,
      highestRatingSolo,
      dueReviewCount: reviewQueue.length,
      strengthCounts
    },
    ratingBuckets: RATING_BUCKETS,
    topics,
    learningPriorities: buildLearningRecommendations(topics, profile),
    reviewQueue,
    mistakeBreakdown: Object.entries(mistakeCounts)
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count),
    upsolveQueue: buildUpsolveQueue(profile, solvedProblems, catalogProblems)
  };
}
