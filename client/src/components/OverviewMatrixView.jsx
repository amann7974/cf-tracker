import { useState } from "react";
import { Target, Award, Flame, BookOpen, AlertTriangle, ArrowRight } from "lucide-react";
import { StrengthBadge, SolveModeBadge } from "./StrengthBadge.jsx";

export function OverviewMatrixView({
  dashboard,
  problems,
  onInspectProblem,
  onNavigateTopic
}) {
  const [selectedCell, setSelectedCell] = useState(null);
  const { kpis, ratingBuckets, topics, learningPriorities, mistakeBreakdown } = dashboard;

  const cellProblems = selectedCell
    ? problems.filter((p) => selectedCell.problemKeys.includes(p.problemKey))
    : [];

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Problems Solved</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold tabular-nums">{kpis.totalSolved}</div>
          <div className="text-xs text-emerald-500 font-medium">
            {kpis.soloRate}% solved solo ({kpis.soloSolved}) · {kpis.contestSolved} in contest
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Highest Rating Solved</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold tabular-nums">
            {kpis.highestRatingOverall || "—"}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Highest solo AC: <span className="font-semibold text-slate-700 dark:text-slate-200">{kpis.highestRatingSolo || "—"}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Topic Mastery Spread</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg font-bold flex items-center gap-2 pt-0.5">
            <span className="text-emerald-500">{kpis.strengthCounts.Strong} Strong</span>
            <span className="text-slate-400">·</span>
            <span className="text-amber-500">{kpis.strengthCounts.Medium} Med</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {kpis.strengthCounts.Weak} Weak · {kpis.strengthCounts["To Learn"]} To Learn
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Review &amp; Re-solve Queue</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold tabular-nums">{kpis.dueReviewCount}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Hint/editorial problems ready to retry
          </div>
        </div>
      </div>

      {/* Main Grid: Heatmap Matrix + Priorities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Topic × Rating Mastery Matrix</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cells display <span className="font-mono">solo / total</span> ACs. Click any cell to inspect problems in that bracket.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="text-left py-2.5 pr-3 font-medium">Topic</th>
                  <th className="text-left py-2.5 px-2 font-medium">Strength</th>
                  {ratingBuckets.map((b) => (
                    <th key={b.id} className="py-2.5 px-1.5 text-center font-medium whitespace-nowrap">
                      {b.label}
                    </th>
                  ))}
                  <th className="py-2.5 pl-2 text-right font-medium whitespace-nowrap">Max Solo</th>
                </tr>
              </thead>
              <tbody>
                {topics.slice(0, 16).map((t) => (
                  <tr
                    key={t.tag}
                    className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="py-2 pr-3 font-medium whitespace-nowrap">
                      <button
                        onClick={() => onNavigateTopic(t.tag)}
                        className="hover:text-indigo-500 text-left"
                      >
                        {t.label}
                      </button>
                    </td>
                    <td className="py-2 px-2">
                      <StrengthBadge strength={t.strength} />
                    </td>
                    {ratingBuckets.map((b) => {
                      const cell = t.matrixCells[b.id] || { total: 0, solo: 0, problemKeys: [] };
                      const intensity =
                        cell.solo >= 4
                          ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                          : cell.solo >= 1
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30"
                            : cell.total > 0
                              ? "bg-rose-500/15 text-rose-500 border-rose-500/30"
                              : "bg-slate-50 dark:bg-slate-950/60 text-slate-400 border-slate-200/70 dark:border-slate-800";

                      return (
                        <td key={b.id} className="p-1 text-center">
                          <button
                            type="button"
                            disabled={cell.total === 0}
                            onClick={() =>
                              setSelectedCell({
                                topicLabel: t.label,
                                bucketLabel: b.label,
                                ...cell
                              })
                            }
                            className={`w-full py-1.5 px-1.5 rounded-md border tabular-nums transition-all ${intensity} ${
                              cell.total > 0 ? "cursor-pointer hover:ring-1 hover:ring-indigo-500" : "cursor-default"
                            }`}
                          >
                            {cell.total === 0 ? "·" : `${cell.solo}/${cell.total}`}
                          </button>
                        </td>
                      );
                    })}
                    <td className="py-2 pl-2 text-right font-mono font-semibold tabular-nums">
                      {t.maxRatingSolo || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Cell Inspector + What to Learn Next + Mistakes */}
        <div className="xl:col-span-4 space-y-5">
          {selectedCell && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-500/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  {selectedCell.topicLabel} · {selectedCell.bucketLabel}
                </h3>
                <button
                  onClick={() => setSelectedCell(null)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {cellProblems.map((p) => (
                  <button
                    key={p._id}
                    onClick={() => onInspectProblem(p)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-medium">{p.problemKey} · {p.name}</div>
                      <div className="text-xs text-slate-500">Rating {p.rating} · Clarity {p.clarityScore}/5</div>
                    </div>
                    <SolveModeBadge mode={p.solveMode} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* What to Learn Next */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div>
              <h3 className="text-sm font-semibold">What to Learn Next for Your Target</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ranked by contest impact, rating gap, and prerequisites.
              </p>
            </div>
            <div className="space-y-2">
              {learningPriorities.slice(0, 5).map((item) => (
                <button
                  key={item.tag}
                  onClick={() => onNavigateTopic(item.tag)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      {item.label}
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />
                    </span>
                    <StrengthBadge strength={item.strength} />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {item.reason}
                  </div>
                </button>
              ))}
              {learningPriorities.length === 0 && (
                <div className="text-xs text-emerald-500">
                  All topics in your current target rating band look solid! Raise your target rating to unlock higher tiers.
                </div>
              )}
            </div>
          </div>

          {/* Mistake Pattern Breakdown */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-semibold">Common Bottlenecks</h3>
            </div>
            {mistakeBreakdown.length > 0 ? (
              <div className="space-y-2">
                {mistakeBreakdown.slice(0, 5).map((m) => (
                  <div key={m.tag} className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300">{m.tag}</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-500">
                      {m.count}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tag mistakes on problems you struggled with to reveal recurring contest bottlenecks.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
