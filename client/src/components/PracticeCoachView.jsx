import { useState, useEffect } from "react";
import { Eye, EyeOff, ExternalLink, CheckCircle2, Sparkles, Trophy, RotateCcw } from "lucide-react";
import { api } from "../api.js";
import { SolveModeBadge } from "./StrengthBadge.jsx";

export function PracticeCoachView({
  dashboard,
  topics,
  initialBlindTopic = "all",
  onInspectProblem,
  onQuickMarkReviewed
}) {
  const [blindTopic, setBlindTopic] = useState(initialBlindTopic);
  const [recommendations, setRecommendations] = useState([]);
  const [revealedIds, setRevealedIds] = useState({});
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    setBlindTopic(initialBlindTopic);
  }, [initialBlindTopic]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingRecs(true);
      try {
        const res = await api.getRecommendations(blindTopic, 12);
        if (active) setRecommendations(res.recommendations || []);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoadingRecs(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [blindTopic, dashboard?.kpis?.totalSolved]);

  const toggleReveal = (key) => {
    setRevealedIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const { upsolveQueue = [], reviewQueue = [] } = dashboard;

  return (
    <div className="space-y-6">
      {/* Top 2 Columns: Contest Upsolve + Spaced Repetition Re-solve */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Contest Upsolve Queue */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <div>
                <h2 className="text-base font-semibold">Contest Upsolve Queue (N+1 / N+2)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Unsolved problems immediately after what you solved in live contests.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {upsolveQueue.map((item) => (
              <div
                key={item.problemKey}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    <span className="font-mono text-indigo-500 mr-1.5">{item.problemKey}</span>
                    {item.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.contestName} · Rating {item.rating || "Unrated"}
                  </div>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                >
                  Upsolve <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
            {upsolveQueue.length === 0 && (
              <div className="text-xs text-slate-500 py-6 text-center">
                No contest upsolves found yet. Sync a Codeforces handle with contest history or load sample data.
              </div>
            )}
          </div>
        </div>

        {/* Spaced Repetition Re-solve Queue */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-rose-500" />
            <div>
              <h2 className="text-base font-semibold">Re-solve Queue (Hint / Editorial)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Retry these independently from scratch to convert fragile solves into true aptitude.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {reviewQueue.map((p) => (
              <div
                key={p._id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <button
                  onClick={() => onInspectProblem(p)}
                  className="text-left min-w-0 flex-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold truncate">
                      {p.problemKey} · {p.name}
                    </span>
                    <SolveModeBadge mode={p.solveMode} />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Rating {p.rating || "—"} · Clarity {p.clarityScore}/5
                  </div>
                </button>
                <button
                  onClick={() => onQuickMarkReviewed(p._id)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Solo Now
                </button>
              </div>
            ))}
            {reviewQueue.length === 0 && (
              <div className="text-xs text-emerald-500 py-6 text-center">
                Zero editorial debt! Every problem in your log is solid.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Blind Practice Recommender */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <div>
              <h2 className="text-base font-semibold">Blind Practice Drills (Tags Hidden)</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unsolved Codeforces problems tuned to your target rating and weak/medium topics. Tags stay hidden so you practice spotting the trick yourself.
              </p>
            </div>
          </div>

          <select
            value={blindTopic}
            onChange={(e) => setBlindTopic(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
          >
            <option value="all">Auto-Focus Weak &amp; Target Topics</option>
            {topics.map((t) => (
              <option key={t.tag} value={t.tag}>
                {t.label} ({t.strength})
              </option>
            ))}
          </select>
        </div>

        {loadingRecs ? (
          <div className="text-xs text-slate-500 py-6 text-center">
            Finding unsolved problems at your target rating...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {recommendations.map((rec) => {
              const revealed = Boolean(revealedIds[rec.problemKey]);
              return (
                <div
                  key={rec.problemKey}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-indigo-500">
                        {rec.problemKey} · Rating {rec.rating}
                      </span>
                      <span className="text-xs text-slate-500">
                        {(rec.solvedCount || 0).toLocaleString()} ACs
                      </span>
                    </div>
                    <div className="text-sm font-semibold">{rec.name}</div>
                    <div className="pt-1">
                      {revealed ? (
                        <div className="flex flex-wrap gap-1">
                          {rec.tags.map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400 text-xs"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500 text-xs">
                          Tags hidden (Blind Mode)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => toggleReveal(rec.problemKey)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-400"
                    >
                      {revealed ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" /> Hide Tags
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" /> Reveal Tags
                        </>
                      )}
                    </button>
                    <a
                      href={rec.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                    >
                      Solve <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
            {recommendations.length === 0 && (
              <div className="col-span-full text-xs text-slate-500 py-6 text-center">
                No catalog problems matched yet. Sync a Codeforces handle (which caches the CF problemset) or load the sample dataset.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
