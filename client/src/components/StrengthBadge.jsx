const STYLES = {
  Strong:
    "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 dark:text-emerald-300",
  Medium:
    "bg-amber-500/15 text-amber-600 border-amber-500/30 dark:text-amber-300",
  Weak: "bg-rose-500/15 text-rose-600 border-rose-500/30 dark:text-rose-300",
  "To Learn":
    "bg-indigo-500/15 text-indigo-600 border-indigo-500/30 dark:text-indigo-300"
};

export function StrengthBadge({ strength }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
        STYLES[strength] || STYLES["To Learn"]
      }`}
    >
      {strength}
    </span>
  );
}

export function SolveModeBadge({ mode }) {
  const map = {
    solo: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    hint: "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30",
    editorial: "bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30"
  };
  const labels = {
    solo: "Solo AC",
    hint: "Used Hint",
    editorial: "Editorial"
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
        map[mode] || map.solo
      }`}
    >
      {labels[mode] || mode}
    </span>
  );
}
