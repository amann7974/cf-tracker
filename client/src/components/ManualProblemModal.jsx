import { useState } from "react";
import { X } from "lucide-react";

const COMMON_TAGS = [
  "implementation",
  "math",
  "greedy",
  "dp",
  "binary search",
  "two pointers",
  "graphs",
  "trees",
  "data structures",
  "number theory",
  "bitmasks",
  "constructive algorithms",
  "sortings",
  "dfs and similar",
  "dsu",
  "shortest paths"
];

export function ManualProblemModal({ open, onClose, onCreate }) {
  const [problemKey, setProblemKey] = useState("");
  const [name, setName] = useState("");
  const [rating, setRating] = useState("1300");
  const [selectedTags, setSelectedTags] = useState(["dp"]);
  const [solveMode, setSolveMode] = useState("solo");
  const [clarityScore, setClarityScore] = useState(4);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter a problem name.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await onCreate({
        problemKey: problemKey.trim() || undefined,
        name: name.trim(),
        rating: rating ? Number(rating) : null,
        tags: selectedTags,
        solveMode,
        clarityScore: Number(clarityScore),
        notes
      });
      setProblemKey("");
      setName("");
      setNotes("");
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-base font-semibold">Log Problem Manually</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">CF Problem Code (Optional)</label>
              <input
                value={problemKey}
                onChange={(e) => setProblemKey(e.target.value)}
                placeholder="e.g. 1955D"
                className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Rating</label>
              <input
                type="number"
                step="100"
                min="800"
                max="3500"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Problem Name *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Inaccurate Subsequence Search"
              className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-medium mb-1.5">DSA Topics</label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2 py-1 rounded-md border ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-500"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Solve Mode</label>
              <select
                value={solveMode}
                onChange={(e) => setSolveMode(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
              >
                <option value="solo">Solved Solo</option>
                <option value="hint">Used Hint</option>
                <option value="editorial">Read Editorial</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Clarity (1–5)</label>
              <select
                value={clarityScore}
                onChange={(e) => setClarityScore(e.target.value)}
                className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
              >
                <option value="5">5 · Instant</option>
                <option value="4">4 · Solid</option>
                <option value="3">3 · Clear</option>
                <option value="2">2 · Shaky</option>
                <option value="1">1 · Fuzzy</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Key Insight / Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What observation unlocked the problem?"
              className="w-full rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
            >
              {submitting ? "Saving..." : "Save Problem"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
