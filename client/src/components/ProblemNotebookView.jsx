import { useState } from "react";
import { Search, Plus, MessageSquare } from "lucide-react";
import { SolveModeBadge } from "./StrengthBadge.jsx";

export function ProblemNotebookView({
  problems,
  topics,
  onInspectProblem,
  onOpenManualModal
}) {
  const [search, setSearch] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [minRating, setMinRating] = useState("");
  const [maxRating, setMaxRating] = useState("");

  const filtered = problems.filter((p) => {
    if (topicFilter !== "all" && !(p.tags || []).includes(topicFilter)) return false;
    if (modeFilter !== "all" && p.solveMode !== modeFilter) return false;
    if (minRating && (!p.rating || p.rating < Number(minRating))) return false;
    if (maxRating && (!p.rating || p.rating > Number(maxRating))) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${p.problemKey} ${p.name} ${p.notes || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by problem code, title, or notes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
        >
          <option value="all">All Topics</option>
          {topics.map((t) => (
            <option key={t.tag} value={t.tag}>
              {t.label} ({t.totalSolved})
            </option>
          ))}
        </select>

        <select
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
        >
          <option value="all">All Modes</option>
          <option value="solo">Solo AC</option>
          <option value="hint">Used Hint</option>
          <option value="editorial">Editorial</option>
        </select>

        <div className="flex items-center gap-1.5 text-xs">
          <input
            type="number"
            step="100"
            placeholder="Min"
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <span className="text-slate-400">–</span>
          <input
            type="number"
            step="100"
            placeholder="Max"
            value={maxRating}
            onChange={(e) => setMaxRating(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
        </div>

        <button
          onClick={onOpenManualModal}
          className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
        >
          <Plus className="w-4 h-4" /> Log Problem
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                <th className="text-left py-3 px-4 font-medium">Problem</th>
                <th className="text-left py-3 px-3 font-medium">Rating</th>
                <th className="text-left py-3 px-3 font-medium">Topics</th>
                <th className="text-left py-3 px-3 font-medium">Mode</th>
                <th className="text-left py-3 px-3 font-medium">Clarity</th>
                <th className="text-left py-3 px-4 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p._id}
                  onClick={() => onInspectProblem(p)}
                  className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                >
                  <td className="py-3 px-4 font-medium">
                    <span className="font-mono text-indigo-500 mr-2">{p.problemKey}</span>
                    {p.name}
                    {p.isContestSolve && (
                      <span className="ml-2 px-1.5 py-0.5 rounded text-[11px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        Contest
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold tabular-nums">
                    {p.rating || "—"}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {(p.tags || []).slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <SolveModeBadge mode={p.solveMode} />
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums">
                    {p.clarityScore}/5
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                    {p.notes ? (
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        {p.notes}
                      </span>
                    ) : (
                      <span className="opacity-50">Click to add note...</span>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No solved problems match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
