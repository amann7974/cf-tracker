import { useState, useEffect, useCallback } from "react";
import {
  LayoutGrid,
  Compass,
  BookMarked,
  Zap,
  RefreshCw,
  Sun,
  Moon,
  Database,
  Sparkles
} from "lucide-react";
import { api } from "./api.js";
import { OverviewMatrixView } from "./components/OverviewMatrixView.jsx";
import { TopicsRoadmapView } from "./components/TopicsRoadmapView.jsx";
import { ProblemNotebookView } from "./components/ProblemNotebookView.jsx";
import { PracticeCoachView } from "./components/PracticeCoachView.jsx";
import { ProblemInspectorModal } from "./components/ProblemInspectorModal.jsx";
import { ManualProblemModal } from "./components/ManualProblemModal.jsx";

const NAV_ITEMS = [
  { id: "overview", label: "Overview & Matrix", icon: LayoutGrid },
  { id: "topics", label: "Topics & Roadmap", icon: Compass },
  { id: "notebook", label: "Problem Notebook", icon: BookMarked },
  { id: "coach", label: "Practice Coach", icon: Zap }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [darkMode, setDarkMode] = useState(true);
  const [health, setHealth] = useState({ mongoStatus: "checking" });
  const [dashboard, setDashboard] = useState(null);
  const [problems, setProblems] = useState([]);
  const [handleInput, setHandleInput] = useState("");
  const [targetRatingInput, setTargetRatingInput] = useState("1600");
  const [syncing, setSyncing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState("");
  const [toast, setToast] = useState("");
  const [inspectingProblem, setInspectingProblem] = useState(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [selectedTopicTag, setSelectedTopicTag] = useState("dp");
  const [blindTopic, setBlindTopic] = useState("all");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorBanner("");
    try {
      const [h, dash, probs] = await Promise.all([
        api.getHealth().catch(() => ({ mongoStatus: "disconnected" })),
        api.getDashboard(),
        api.getProblems()
      ]);
      setHealth(h);
      setDashboard(dash);
      setProblems(probs.problems || []);
      if (dash?.profile) {
        setHandleInput(dash.profile.displayName || dash.profile.handle || "");
        setTargetRatingInput(String(dash.profile.targetRating || 1600));
      }
    } catch (err) {
      setErrorBanner(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSync = async (e) => {
    e.preventDefault();
    if (!handleInput.trim()) return;
    setSyncing(true);
    setErrorBanner("");
    try {
      const res = await api.syncHandle(
        handleInput.trim(),
        Number(targetRatingInput) || 1600
      );
      showToast(`Synced ${res.syncedAcceptedCount} accepted problems for ${res.profile.displayName}`);
      await loadAll();
    } catch (err) {
      setErrorBanner(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleSeedDemo = async () => {
    setSyncing(true);
    setErrorBanner("");
    try {
      await api.seedDemo();
      showToast("Loaded sample Codeforces profile & practice workspace");
      await loadAll();
    } catch (err) {
      setErrorBanner(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleTargetBlur = async () => {
    const val = Number(targetRatingInput);
    if (!dashboard?.profile || !val || val === dashboard.profile.targetRating) return;
    try {
      await api.updateProfile({ targetRating: val });
      showToast(`Target rating updated to ${val}`);
      await loadAll();
    } catch (err) {
      setErrorBanner(err.message);
    }
  };

  const handleSaveProblem = async (id, payload) => {
    await api.updateProblem(id, payload);
    showToast("Problem clarity & notes saved");
    await loadAll();
  };

  const handleDeleteProblem = async (id) => {
    await api.deleteProblem(id);
    showToast("Problem removed");
    await loadAll();
  };

  const handleCreateProblem = async (payload) => {
    await api.createProblem(payload);
    showToast("Problem logged");
    await loadAll();
  };

  const handleQuickMarkReviewed = async (id) => {
    await api.updateProblem(id, { markReviewed: true });
    showToast("Marked as re-solved solo!");
    await loadAll();
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white dark:bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-base font-bold tracking-tight flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                CF Radar
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                DSA Clarity &amp; Rating Tracker
              </div>
            </div>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile & DB Status Card */}
        <div className="hidden lg:block space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          {dashboard?.profile && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="font-semibold">{dashboard.profile.displayName}</div>
              <div className="text-slate-500 capitalize">
                {dashboard.profile.rank} · Rating {dashboard.profile.currentRating}
              </div>
              <div className="text-indigo-400 font-medium">
                Goal: {dashboard.profile.targetRating}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Database className="w-3.5 h-3.5" />
            <span>MongoDB:</span>
            <span
              className={`font-medium ${
                health.mongoStatus === "connected" ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {health.mongoStatus}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-5">
        {/* Top Sync Header */}
        <header className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={handleSync} className="flex flex-wrap items-center gap-2.5 flex-1">
            <input
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="Codeforces handle (e.g. tourist)"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs min-w-[200px] focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">Target:</span>
              <input
                type="number"
                step="100"
                min="800"
                max="3500"
                value={targetRatingInput}
                onChange={(e) => setTargetRatingInput(e.target.value)}
                onBlur={handleTargetBlur}
                className="w-20 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing..." : "Sync Codeforces"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleSeedDemo}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-medium"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Load Sample Profile
          </button>
        </header>

        {health.mongoStatus === "disconnected" && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            MongoDB is disconnected. Start your local MongoDB service (`mongod`) or set <code className="font-mono">MONGODB_URI</code> in <code className="font-mono">server/.env</code>.
          </div>
        )}

        {errorBanner && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-400">
            {errorBanner}
          </div>
        )}

        {toast && (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-400">
            {toast}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center text-sm text-slate-500">
            Loading workspace...
          </div>
        ) : dashboard?.empty ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 text-center space-y-4 max-w-xl mx-auto mt-8">
            <h2 className="text-xl font-bold">Welcome to CF Radar</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Sync your Codeforces handle above to automatically import your solved problems, topic ceilings, and contest upsolves — or load the sample competitor profile to explore immediately.
            </p>
            <button
              onClick={handleSeedDemo}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
            >
              <Sparkles className="w-4 h-4" /> Load Sample Profile
            </button>
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <OverviewMatrixView
                dashboard={dashboard}
                problems={problems}
                onInspectProblem={setInspectingProblem}
                onNavigateTopic={(tag) => {
                  setSelectedTopicTag(tag);
                  setActiveTab("topics");
                }}
              />
            )}

            {activeTab === "topics" && (
              <TopicsRoadmapView
                topics={dashboard.topics}
                problems={problems}
                selectedTopicTag={selectedTopicTag}
                onSelectTopicTag={setSelectedTopicTag}
                onInspectProblem={setInspectingProblem}
                onPracticeTopic={(tag) => {
                  setBlindTopic(tag);
                  setActiveTab("coach");
                }}
              />
            )}

            {activeTab === "notebook" && (
              <ProblemNotebookView
                problems={problems}
                topics={dashboard.topics}
                onInspectProblem={setInspectingProblem}
                onOpenManualModal={() => setManualModalOpen(true)}
              />
            )}

            {activeTab === "coach" && (
              <PracticeCoachView
                dashboard={dashboard}
                topics={dashboard.topics}
                initialBlindTopic={blindTopic}
                onInspectProblem={setInspectingProblem}
                onQuickMarkReviewed={handleQuickMarkReviewed}
              />
            )}
          </>
        )}
      </main>

      <ProblemInspectorModal
        problem={inspectingProblem}
        mistakeTagOptions={dashboard?.mistakeTagOptions || []}
        onClose={() => setInspectingProblem(null)}
        onSave={handleSaveProblem}
        onDelete={handleDeleteProblem}
      />

      <ManualProblemModal
        open={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        onCreate={handleCreateProblem}
      />
    </div>
  );
}
