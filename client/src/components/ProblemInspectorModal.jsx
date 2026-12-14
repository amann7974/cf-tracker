import { useState, useEffect } from "react";
import { X, ExternalLink, CheckCircle2, Trash2 } from "lucide-react";

const CLARITY_LABELS = {
  1: "1 · Fuzzy",
  2: "2 · Shaky",
  3: "3 · Clear",
  4: "4 · Solid",
  5: "5 · Instant"
};

export function ProblemInspectorModal({
  problem,
  mistakeTagOptions = [],
  onClose,
  onSave,
  onDelete
}) {
  const [solveMode, setSolveMode] = useState("solo");
  const [clarityScore, setClarityScore] = useState(4);
  const [mistakeTags, setMistakeTags] = useState([]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!problem) return;
    setSolveMode(problem.solveMode || "solo");
    setClarityScore(problem.clarityScore || 4);
    setMistakeTags(problem.mistakeTags || []);
    setNotes(problem.notes || "");
  }, [problem]);

  if (!problem) return null;

  const toggleMistake = (tag) => {
    setMistakeTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = async (markReviewed = false) => {
    setSaving(true);
    try {
      await onSave(problem._id, {
        solveMode: markReviewed ? "solo" : solveMode,
        clarityScore,
        mistakeTags,
        notes,
        markReviewed
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const cfUrl =
    problem.contestId && problem.index
      ? `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`
      : null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full overflow-y-auto p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {problem.problemKey} · Rating {problem.rating || "Unrated"} ·{" "}
                {problem.isContestSolve ? "Live Contest" : "Practice"}
              </div>
              <h3 className="text-lg font-semibold mt-1">{problem.name}</h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(problem.tags || []).map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cfUrl && (
            <a
              href={cfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-500 hover:text-indigo-400"
            >
              Open Problem on Codeforces <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          {/* Solve Mode */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              How did you solve it?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "solo", label: "Solved Solo" },
                { id: "hint", label: "Used Hint" },
                { id: "editorial", label: "Read Editorial" }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSolveMode(opt.id)}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors ${
                    solveMode === opt.id
                      ? "bg-indigo-600 text-white border-indigo-500"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {solveMode !== "solo" && (
              <p className="text-xs text-amber-500">
                Marked for spaced-repetition re-solve in 7 days.
              </p>
            )}
          </div>

          {/* Clarity Score */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Topic Clarity Rating
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setClarityScore(num)}
                  className={`py-2 px-1 rounded-lg text-xs font-medium border transition-colors ${
                    clarityScore === num
                      ? "bg-indigo-600 text-white border-indigo-500"
                      : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                  }`}
                >
                  {CLARITY_LABELS[num]}
                </button>
              ))}
            </div>
          </div>

          {/* Mistake Tags */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mistake / Bottleneck Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {mistakeTagOptions.map((tag) => {
                const active = mistakeTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleMistake(tag)}
                    className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                      active
                        ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label
              htmlFor="inspector-notes"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              "Aha!" Insight &amp; Takeaways
            </label>
            <textarea
              id="inspector-notes"
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write the key observation, edge case, or trick so you recognize it in future contests..."
              className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
          {onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(problem._id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="w-4 h-4" /> Remove
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            {problem.solveMode !== "solo" && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                <CheckCircle2 className="w-4 h-4" /> Mark Re-solved Solo
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
