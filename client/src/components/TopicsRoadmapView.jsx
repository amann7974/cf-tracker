import { useState } from "react";
import { StrengthBadge, SolveModeBadge } from "./StrengthBadge.jsx";
import { ChevronRight, Sparkles } from "lucide-react";

export function TopicsRoadmapView({
  topics,
  problems,
  selectedTopicTag,
  onSelectTopicTag,
  onInspectProblem,
  onPracticeTopic
}) {
  const [tierFilter, setTierFilter] = useState("All");

  const filteredTopics = topics.filter(
    (t) => tierFilter === "All" || t.strength === tierFilter
  );

  const activeTopic =
    topics.find((t) => t.tag === selectedTopicTag) || filteredTopics[0] || topics[0];

  const topicProblems = activeTopic
    ? problems
        .filter((p) => (p.tags || []).includes(activeTopic.tag))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    : [];

  return (
    <div className="space-y-5">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["All", "Strong", "Medium", "Weak", "To Learn"].map((status) => (
            <button
              key={status}
              onClick={() => setTierFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                tierFilter === status
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400"
              }`}
            >
              {status} (
              {status === "All"
                ? topics.length
                : topics.filter((t) => t.strength === status).length}
              )
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Strong = 5+ solo solves, max solo ≥ rating, clarity ≥ 3.5
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Topic Cards List */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
          {filteredTopics.map((t) => {
            const isSelected = activeTopic?.tag === t.tag;
            return (
              <button
                key={t.tag}
                onClick={() => onSelectTopicTag(t.tag)}
                className={`text-left p-4 rounded-2xl border transition-all space-y-2.5 ${
                  isSelected
                    ? "bg-indigo-500/10 border-indigo-500"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{t.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Tier {t.tier} · Benchmark {t.minRating}+
                    </div>
                  </div>
                  <StrengthBadge strength={t.strength} />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Solved</div>
                    <div className="font-semibold tabular-nums">
                      {t.soloSolved} / {t.totalSolved}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Max Solo</div>
                    <div className="font-semibold font-mono tabular-nums">
                      {t.maxRatingSolo || "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Clarity</div>
                    <div className="font-semibold tabular-nums">
                      {t.avgClarity ? `${t.avgClarity}/5` : "—"}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Topic Deep-Dive Inspector */}
        {activeTopic && (
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold">{activeTopic.label}</h3>
                  <StrengthBadge strength={activeTopic.strength} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {activeTopic.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Highest Overall Rating</div>
                <div className="text-base font-bold font-mono mt-0.5">
                  {activeTopic.maxRatingOverall || "None"}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-slate-500">Highest Solo Rating</div>
                <div className="text-base font-bold font-mono text-emerald-500 mt-0.5">
                  {activeTopic.maxRatingSolo || "None"}
                </div>
              </div>
            </div>

            {activeTopic.prerequisites?.length > 0 && (
              <div className="text-xs flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500">Prerequisites:</span>
                {activeTopic.prerequisites.map((pre) => (
                  <button
                    key={pre}
                    onClick={() => onSelectTopicTag(pre)}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:text-indigo-400"
                  >
                    {pre}
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => onPracticeTopic(activeTopic.tag)}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Get Blind Practice Problems for {activeTopic.label}
            </button>

            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-semibold">
                Solved in {activeTopic.label} ({topicProblems.length})
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {topicProblems.map((p) => (
                  <button
                    key={p._id}
                    onClick={() => onInspectProblem(p)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">
                        {p.problemKey} · {p.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        Rating {p.rating || "—"} · Clarity {p.clarityScore}/5
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <SolveModeBadge mode={p.solveMode} />
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </button>
                ))}
                {topicProblems.length === 0 && (
                  <div className="text-xs text-slate-500 py-4 text-center">
                    No problems solved in this topic yet. Start with blind practice!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
