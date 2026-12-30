"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  History,
  Lightbulb,
  Lock,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Unlock,
  Video,
} from "lucide-react";
import { RichMarkdown } from "@/components/design/RichMarkdown";
import { registerInvariaSnippets } from "@/lib/editor/snippets";
import { formatRuntimeMs } from "@/lib/format-runtime";
import {
  buildYouTubeSearchUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
  getCuratedVideoForProblem,
} from "@/lib/youtube";
import type {
  AdjacentProblemLink,
  AiMode,
  ExampleItem,
  ExecutionResult,
  HintItem,
  Language,
  SolveStatus,
  StarterCodeMap,
} from "@/types/dsa";
import {
  AiTutorPanel,
  type PendingAiPrompt,
  type UiAiMessage,
} from "./AiTutorPanel";
import { SubmissionSuccessModal } from "./SubmissionSuccessModal";
import { TestResultsPanel } from "./TestResultsPanel";
import { VideoSolutionModal } from "./VideoSolutionModal";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#1e1e1e] text-xs text-zinc-500">
      Loading editor...
    </div>
  ),
});

export interface WorkspaceAttempt {
  id: string;
  language: string;
  code: string;
  status: string;
  passedTests: number;
  totalTests: number;
  runtimeMs: number;
  struggleSeconds: number;
  createdAt: string;
}

export interface ProblemWorkspaceProps {
  problem: {
    slug: string;
    title: string;
    difficulty: string;
    subPattern: string;
    leetcodeNumber: number | null;
    leetcodeUrl: string | null;
    statementMd: string;
    constraints: string[];
    examples: ExampleItem[];
    hints: HintItem[];
    starterCode: StarterCodeMap;
    timeComplexity: string;
    spaceComplexity: string;
    approachSummary: string;
    pattern: {
      slug: string;
      name: string;
      mentalModel: string;
    };
  };
  twinProblem: { slug: string; title: string } | null;
  prevProblem: AdjacentProblemLink | null;
  nextProblem: AdjacentProblemLink | null;
  problemPosition: { index: number; total: number } | null;
  initialProgress: {
    status: SolveStatus;
    savedCode: Partial<Record<Language, string>>;
    scratchpadNotes: string;
    customVideoUrl: string | null;
    struggleSeconds: number;
    hintsUnlocked: number;
    aiMessagesCount: number;
  };
  initialMessages: UiAiMessage[];
  initialAttempts: WorkspaceAttempt[];
}

type LeftTab = "problem" | "scratchpad" | "hints" | "ai" | "submissions";

const MONACO_LANG: Record<Language, string> = {
  java: "java",
  cpp: "cpp",
  typescript: "typescript",
  python: "python",
};

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function renderInlineMarkdown(text: string) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-[#2B2B36] px-1.5 py-0.5 font-mono text-[12px] text-[#A9DFD8]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export function ProblemWorkspace({
  problem,
  twinProblem,
  prevProblem,
  nextProblem,
  problemPosition,
  initialProgress,
  initialMessages,
  initialAttempts,
}: ProblemWorkspaceProps) {
  const router = useRouter();
  const [leftTab, setLeftTab] = useState<LeftTab>("problem");
  const [language, setLanguage] = useState<Language>("java");
  const [codeByLang, setCodeByLang] = useState<Record<Language, string>>({
    java: initialProgress.savedCode.java || problem.starterCode.java,
    cpp:
      initialProgress.savedCode.cpp ||
      problem.starterCode.cpp ||
      "class Solution {\npublic:\n    // Write your C++ solution here\n};\n",
    typescript:
      initialProgress.savedCode.typescript || problem.starterCode.typescript,
    python: initialProgress.savedCode.python || problem.starterCode.python,
  });

  // Step 2: Pen & paper companion checklist + scratchpad
  const [scratchpad, setScratchpad] = useState(initialProgress.scratchpadNotes);
  const [checklist, setChecklist] = useState({
    constraints: false,
    bruteForce: false,
    invariant: false,
    edgeCases: false,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  // Step 3: Struggle Timer (30m or 45m target), early hint safeguard & editor assist mode
  const [timerTargetMins, setTimerTargetMins] = useState<30 | 45>(30);
  const [hintGuardMins, setHintGuardMins] = useState<number>(15);
  const [editorMode, setEditorMode] = useState<"practice" | "interview">(
    "practice"
  );
  const editorModeRef = useRef<"practice" | "interview">("practice");
  useEffect(() => {
    editorModeRef.current = editorMode;
  }, [editorMode]);
  const [struggleSeconds, setStruggleSeconds] = useState(
    initialProgress.struggleSeconds
  );
  const [timerRunning, setTimerRunning] = useState(false);
  const unsyncedDeltaRef = useRef(0);

  // Load saved browser study preferences (language, timer target, hint safeguard, editor mode)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("invaria:study-preferences");
      if (!raw) return;
      const prefs = JSON.parse(raw) as {
        defaultLanguage?: Language;
        defaultTimerMinutes?: 30 | 45;
        hintGuardMinutes?: number;
        editorMode?: "practice" | "interview";
      };
      if (
        prefs.defaultLanguage &&
        ["java", "cpp", "typescript", "python"].includes(prefs.defaultLanguage)
      ) {
        setLanguage(prefs.defaultLanguage);
      }
      if (prefs.defaultTimerMinutes === 30 || prefs.defaultTimerMinutes === 45) {
        setTimerTargetMins(prefs.defaultTimerMinutes);
      }
      if (typeof prefs.hintGuardMinutes === "number") {
        setHintGuardMins(prefs.hintGuardMinutes);
      }
      if (prefs.editorMode === "practice" || prefs.editorMode === "interview") {
        setEditorMode(prefs.editorMode);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleEditorMode = () => {
    const next = editorMode === "practice" ? "interview" : "practice";
    setEditorMode(next);
    try {
      const raw = localStorage.getItem("invaria:study-preferences");
      const prev = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      localStorage.setItem(
        "invaria:study-preferences",
        JSON.stringify({ ...prev, editorMode: next })
      );
    } catch {
      // Ignore storage errors
    }
  };

  // Steps 4–5: Progressive Hints
  const [hintsUnlocked, setHintsUnlocked] = useState(
    initialProgress.hintsUnlocked
  );
  const [confirmEarlyHint, setConfirmEarlyHint] = useState(false);

  // Mastery status & execution state
  const [status, setStatus] = useState<SolveStatus>(initialProgress.status);
  const [aiUsedCount, setAiUsedCount] = useState(
    initialProgress.aiMessagesCount
  );
  const [running, setRunning] = useState(false);
  const [coldStartRetrying, setColdStartRetrying] = useState(false);
  const [lastMode, setLastMode] = useState<"run" | "submit" | null>(null);
  const [lastAttemptStatus, setLastAttemptStatus] = useState<string | null>(
    null
  );
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [attempts, setAttempts] = useState<WorkspaceAttempt[]>(initialAttempts);
  const [showApproach, setShowApproach] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const handleCloseVideoModal = useCallback(() => setVideoModalOpen(false), []);
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(
    initialProgress.customVideoUrl
  );
  const [pendingAiPrompt, setPendingAiPrompt] =
    useState<PendingAiPrompt | null>(null);

  const curatedVideo = getCuratedVideoForProblem(problem.slug);
  const resolvedVideoId =
    extractYouTubeVideoId(customVideoUrl) ?? curatedVideo?.videoId ?? null;
  const fallbackYouTubeUrl = resolvedVideoId
    ? buildYouTubeWatchUrl(resolvedVideoId)
    : buildYouTubeSearchUrl(problem.title, problem.leetcodeNumber);

  const hasTriedCode = execResult !== null || attempts.length > 0;

  const triggerAskAi = (prompt: string, mode: AiMode) => {
    setLeftTab("ai");
    if (!hasTriedCode) return;
    setPendingAiPrompt({ id: Date.now(), prompt, mode });
  };
  const [editorTheme, setEditorTheme] = useState<"vs-dark" | "light">("vs-dark");

  useEffect(() => {
    const syncTheme = () => {
      const isLight = document.documentElement.classList.contains("light");
      setEditorTheme(isLight ? "light" : "vs-dark");
    };
    syncTheme();
    window.addEventListener("invaria-theme-change", syncTheme);
    return () => window.removeEventListener("invaria-theme-change", syncTheme);
  }, []);

  const currentCode = codeByLang[language];

  const syncProgress = useCallback(
    async (extra?: {
      scratchpadNotes?: string;
      hintsUnlocked?: number;
      studySecondsDelta?: number;
      code?: string;
      language?: Language;
    }) => {
      try {
        await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            problemSlug: problem.slug,
            struggleSeconds,
            ...extra,
          }),
        });
      } catch {
        // Silent background save
      }
    },
    [problem.slug, struggleSeconds]
  );

  // Struggle Timer tick + 30s background sync to DailyActivity
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setStruggleSeconds((prev) => prev + 1);
      unsyncedDeltaRef.current += 1;
      if (unsyncedDeltaRef.current >= 30) {
        const delta = unsyncedDeltaRef.current;
        unsyncedDeltaRef.current = 0;
        syncProgress({ studySecondsDelta: delta });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, syncProgress]);

  // Flush unsynced study seconds on pause or unmount
  useEffect(() => {
    return () => {
      if (unsyncedDeltaRef.current > 0) {
        const delta = unsyncedDeltaRef.current;
        unsyncedDeltaRef.current = 0;
        fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            problemSlug: problem.slug,
            studySecondsDelta: delta,
          }),
          keepalive: true,
        }).catch(() => {});
      }
    };
  }, [problem.slug]);

  const handleSaveScratchpad = async () => {
    await syncProgress({ scratchpadNotes: scratchpad });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  };

  const handleUnlockNextHint = async () => {
    const nextTier = Math.min(hintsUnlocked + 1, problem.hints.length);
    // Gentle safeguard if under configured solo struggle minutes
    if (
      hintGuardMins > 0 &&
      struggleSeconds < hintGuardMins * 60 &&
      !confirmEarlyHint &&
      hintsUnlocked === 0
    ) {
      setConfirmEarlyHint(true);
      return;
    }
    setConfirmEarlyHint(false);
    setHintsUnlocked(nextTier);
    await syncProgress({ hintsUnlocked: nextTier });
  };

  const handleExecute = async (mode: "run" | "submit") => {
    if (running) return;
    setRunning(true);
    setColdStartRetrying(false);
    setLastMode(mode);

    // Flush any pending timer delta
    if (unsyncedDeltaRef.current > 0) {
      const delta = unsyncedDeltaRef.current;
      unsyncedDeltaRef.current = 0;
      await syncProgress({ studySecondsDelta: delta });
    }

    const runOnce = async () => {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          code: currentCode,
          mode,
          struggleSeconds,
          hintsUsedCount: hintsUnlocked,
        }),
      });
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        return {
          gatewayTimeout: true as const,
          data: null,
        };
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Execution failed.");
      }
      return { gatewayTimeout: false as const, data };
    };

    try {
      let attemptRes = await runOnce();

      // If Render Docker needed >50s to cold boot, silently retry once so the
      // user gets seamless execution instead of having to manually click Run again.
      if (
        attemptRes.gatewayTimeout ||
        attemptRes.data?.execution?.coldStartPending
      ) {
        setColdStartRetrying(true);
        await new Promise((r) => setTimeout(r, 2_000));
        attemptRes = await runOnce();
      }

      if (attemptRes.gatewayTimeout || !attemptRes.data) {
        throw new Error(
          "Code runner is still starting up. Please run again in a few seconds."
        );
      }

      const { data } = attemptRes;
      setExecResult(data.execution);
      setLastAttemptStatus(data.attemptStatus ?? null);
      if (data.recordedStatus) {
        setStatus(data.recordedStatus);
      }

      if (mode === "submit" && !data.execution?.coldStartPending) {
        if (data.execution?.allPassed) {
          setCelebrationOpen(true);
        }
        setAttempts((prev) => [
          {
            id: `local-${Date.now()}`,
            language,
            code: currentCode,
            status: data.attemptStatus,
            passedTests: data.execution.passedCount,
            totalTests: data.execution.totalCount,
            runtimeMs: data.execution.totalRuntimeMs,
            struggleSeconds,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        // Invalidate Next.js client router cache so Dashboard & Pattern counts update immediately on back navigation
        router.refresh();
      }
    } catch (err) {
      setExecResult({
        provider: "local",
        language,
        compiled: false,
        compileError: err instanceof Error ? err.message : "Execution error",
        allPassed: false,
        passedCount: 0,
        totalCount: 0,
        totalRuntimeMs: 0,
        results: [],
      });
    } finally {
      setColdStartRetrying(false);
      setRunning(false);
    }
  };

  const lastErrorOrFailure = useMemo(() => {
    if (!execResult) return undefined;
    if (execResult.compileError) return `Compile error: ${execResult.compileError}`;
    if (execResult.runtimeError) return `Runtime error: ${execResult.runtimeError}`;
    const failed = execResult.results.find((r) => !r.passed);
    if (!failed) return undefined;
    return `Failed on ${failed.label}: input (${failed.inputDisplay}), expected ${JSON.stringify(
      failed.expected
    )}, got ${failed.error ? failed.error : JSON.stringify(failed.actual)}`;
  }, [execResult]);

  const targetSeconds = timerTargetMins * 60;
  const timerProgressPct = Math.min(100, (struggleSeconds / targetSeconds) * 100);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#171821]">
      {/* Top Workspace Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C2D3A] bg-[#21222D]/70 px-4 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/patterns/${problem.pattern.slug}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1 text-xs text-[#87888C] transition hover:border-[#A9DFD8]/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {problem.pattern.name}
          </Link>

          {(prevProblem || nextProblem) && (
            <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#2C2D3A] bg-[#171821]">
              {prevProblem ? (
                <Link
                  href={`/problems/${prevProblem.slug}`}
                  title={`Previous: ${prevProblem.title}${
                    prevProblem.isDifferentPattern
                      ? ` (${prevProblem.patternName})`
                      : ""
                  }`}
                  aria-label={`Previous problem: ${prevProblem.title}`}
                  className="inline-flex items-center px-1.5 py-1 text-[#87888C] transition hover:bg-[#21222D] hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="inline-flex cursor-not-allowed items-center px-1.5 py-1 text-zinc-700">
                  <ChevronLeft className="h-3.5 w-3.5" />
                </span>
              )}

              {problemPosition && (
                <span className="border-x border-[#2C2D3A] px-2 py-1 font-mono text-[10px] text-[#87888C] tabular-nums">
                  {problemPosition.index}/{problemPosition.total}
                </span>
              )}

              {nextProblem ? (
                <Link
                  href={`/problems/${nextProblem.slug}`}
                  title={`${
                    nextProblem.isDifferentPattern
                      ? `Next Pattern (${nextProblem.patternName}): `
                      : "Next Problem: "
                  }${nextProblem.title}`}
                  aria-label={`Next problem: ${nextProblem.title}`}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium transition ${
                    status.startsWith("solved")
                      ? "bg-[#A9DFD8]/15 text-[#A9DFD8] hover:bg-[#A9DFD8]/25"
                      : "text-[#87888C] hover:bg-[#21222D] hover:text-white"
                  }`}
                >
                  {status.startsWith("solved") ? (
                    <>
                      <span>Next</span>
                      <ArrowRight className="h-3 w-3" />
                    </>
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </Link>
              ) : (
                <span className="inline-flex cursor-not-allowed items-center px-1.5 py-1 text-zinc-700">
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          )}

          <h1 className="text-sm font-semibold text-zinc-100">
            {problem.leetcodeNumber ? `${problem.leetcodeNumber}. ` : ""}
            {problem.title}
          </h1>

          <span
            className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
              problem.difficulty === "Basic"
                ? "border-sky-500/25 bg-sky-500/10 text-sky-300"
                : problem.difficulty === "Easy"
                  ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-400"
                  : problem.difficulty === "Medium"
                    ? "border-amber-500/25 bg-amber-500/10 text-amber-400"
                    : "border-rose-500/25 bg-rose-500/10 text-rose-400"
            }`}
          >
            {problem.difficulty}
          </span>

          {status !== "not_started" && (
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                status === "solved_solo"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : status === "solved_with_hints" || status === "solved_with_ai"
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {status.replaceAll("_", " ")}
            </span>
          )}

          {problem.leetcodeUrl && (
            <a
              href={problem.leetcodeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-emerald-400"
            >
              LeetCode
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            title={
              customVideoUrl
                ? "Watch your custom YouTube video solution"
                : curatedVideo
                  ? `Watch video solution (${curatedVideo.channel})`
                  : "Watch or link a YouTube video solution"
            }
            className="inline-flex items-center gap-1.5 rounded-md border border-[#A9DFD8]/35 bg-[#A9DFD8]/10 px-2 py-0.5 text-[11px] font-medium text-[#A9DFD8] transition hover:bg-[#A9DFD8]/20"
          >
            <Video className="h-3 w-3" />
            Video
            {customVideoUrl && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#20AEF3]" />
            )}
          </button>

          <a
            href={fallbackYouTubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open video directly on YouTube"
            className="hidden items-center gap-1 text-[11px] text-zinc-500 transition hover:text-[#A9DFD8] sm:inline-flex"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        {/* Per-Problem Stopwatch */}
        <div className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1">
          <span className="hidden text-[10px] font-medium tracking-wide text-zinc-500 uppercase sm:inline">
            Problem
          </span>
          <Clock
            className={`h-3.5 w-3.5 ${
              timerRunning ? "text-emerald-400" : "text-zinc-500"
            }`}
          />
          <span className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
            {formatClock(struggleSeconds)}
          </span>
          <span className="font-mono text-[10px] text-zinc-500">
            / {timerTargetMins}m
          </span>

          <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-zinc-800 sm:block">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${timerProgressPct}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-200 transition hover:bg-zinc-700"
          >
            {timerRunning ? (
              <span className="inline-flex items-center gap-1">
                <Pause className="h-3 w-3" /> Pause
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Play className="h-3 w-3" /> Start
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setStruggleSeconds(0);
            }}
            title="Reset problem stopwatch"
            className="rounded border border-zinc-800 p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => setTimerTargetMins((m) => (m === 30 ? 45 : 30))}
            title="Toggle 30m / 45m target"
            className="rounded border border-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-zinc-200"
          >
            {timerTargetMins === 30 ? "45m" : "30m"}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Problem / Scratchpad / Hints / AI Deep-Dive / Submissions */}
        <div className="flex min-h-0 flex-col border-b border-[#2C2D3A] lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#2C2D3A] bg-[#21222D]/40 px-2 py-1.5">
            {(
              [
                { id: "problem", label: "Problem", icon: BookOpen },
                { id: "scratchpad", label: "Scratchpad", icon: NotebookPen },
                {
                  id: "hints",
                  label: `Hints (${hintsUnlocked}/${problem.hints.length})`,
                  icon: Lightbulb,
                },
                {
                  id: "ai",
                  label: `AI Tutor${aiUsedCount > 0 ? ` (${aiUsedCount})` : ""}`,
                  icon: Sparkles,
                },
                {
                  id: "submissions",
                  label: `Runs (${attempts.length})`,
                  icon: History,
                },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    leftTab === t.id
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {leftTab === "problem" && (
              <div className="space-y-5 text-sm leading-relaxed text-zinc-300">
                {/* Variety & Pattern Pill */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-md bg-[#21222D] px-2.5 py-1 font-medium text-[#A9DFD8] ring-1 ring-[#2C2D3A]">
                    {problem.pattern.name}
                  </span>
                  <span className="rounded-md bg-[#21222D] px-2.5 py-1 text-[#87888C] ring-1 ring-[#2C2D3A]">
                    Variety: {problem.subPattern}
                  </span>
                </div>

                {/* Formatted Problem Statement (supports paragraphs, bullet rules, inline code) */}
                <div className="text-[13.5px] leading-relaxed">
                  <RichMarkdown content={problem.statementMd} />
                </div>

                {/* LeetCode / NeetCode-style Numbered Examples with Explanations */}
                {problem.examples.length > 0 && (
                  <div className="space-y-3">
                    {problem.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-3.5"
                      >
                        <p className="mb-2 text-xs font-semibold text-white">
                          Example {i + 1}:
                        </p>
                        <div className="space-y-1.5 border-l-2 border-[#A9DFD8]/50 pl-3 font-mono text-xs">
                          <div>
                            <span className="font-semibold text-[#87888C]">
                              Input:{" "}
                            </span>
                            <span className="text-white">{ex.input}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#87888C]">
                              Output:{" "}
                            </span>
                            <span className="font-semibold text-[#A9DFD8]">
                              {ex.output}
                            </span>
                          </div>
                          {ex.explanation && (
                            <div className="pt-1 font-sans text-xs leading-relaxed text-zinc-300">
                              <span className="font-semibold text-[#87888C]">
                                Explanation:{" "}
                              </span>
                              {renderInlineMarkdown(ex.explanation)}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {problem.constraints.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold tracking-wider text-[#87888C] uppercase">
                      Constraints
                    </h3>
                    <ul className="list-disc space-y-1.5 pl-5 font-mono text-xs text-zinc-400">
                      {problem.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Collapsible Solution Intuition & Complexity (hidden by default to protect solo struggle) */}
                <div className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-white">
                        Target Complexity &amp; Pattern Walkthrough
                      </span>
                      <p className="mt-0.5 font-mono text-[11px] text-[#87888C]">
                        Time {problem.timeComplexity} · Space{" "}
                        {problem.spaceComplexity}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowApproach((v) => !v)}
                      className="rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1 text-[11px] font-medium text-[#A9DFD8] transition hover:border-[#A9DFD8]/50"
                    >
                      {showApproach ? "Hide Intuition" : "Reveal Intuition"}
                    </button>
                  </div>

                  {showApproach && (
                    <div className="mt-3 space-y-2 border-t border-[#2C2D3A] pt-3 leading-relaxed text-zinc-300">
                      <p>
                        <span className="font-semibold text-white">
                          Why this pattern works:{" "}
                        </span>
                        {renderInlineMarkdown(problem.approachSummary)}
                      </p>
                      <p>
                        <span className="font-semibold text-white">
                          Pattern Mental Model:{" "}
                        </span>
                        {problem.pattern.mentalModel}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {leftTab === "scratchpad" && (
              <div className="flex h-full flex-col space-y-4">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
                  <p className="text-xs font-semibold text-zinc-200">
                    Step 2: Pen-and-Paper Pre-Flight Checklist
                  </p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {(
                      [
                        ["constraints", "Understood input bounds & edge cases"],
                        ["bruteForce", "Wrote down brute-force complexity"],
                        ["invariant", "Identified the pattern & key invariant"],
                        ["edgeCases", "Dry-ran empty, single & duplicate cases"],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300"
                      >
                        <input
                          type="checkbox"
                          checked={checklist[key]}
                          onChange={(e) =>
                            setChecklist((prev) => ({
                              ...prev,
                              [key]: e.target.checked,
                            }))
                          }
                          className="rounded border-zinc-700 bg-zinc-950 accent-emerald-500"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400">
                      Your Pattern Notes & Dry-Run Trace
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveScratchpad}
                      className="rounded bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                    >
                      {savedNotice ? "Saved ✓" : "Save Notes"}
                    </button>
                  </div>
                  <textarea
                    value={scratchpad}
                    onChange={(e) => setScratchpad(e.target.value)}
                    onBlur={handleSaveScratchpad}
                    placeholder="Jot down your brute-force idea, pointer movement rules, recurrence relation, or edge cases..."
                    className="min-h-[240px] flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950 p-3 font-mono text-xs leading-relaxed text-zinc-200 outline-none focus:border-emerald-500/60"
                  />
                </div>
              </div>
            )}

            {leftTab === "hints" && (
              <div className="space-y-3">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 text-xs text-zinc-400">
                  <p className="font-medium text-zinc-200">
                    Steps 4–5: Progressive Hint Ladder
                  </p>
                  <p className="mt-1">
                    Unlock only one tier at a time, then return to pen & paper
                    and try solving it yourself before unlocking the next tier.
                  </p>
                </div>

                {problem.hints.map((hint) => {
                  const unlocked = hint.tier <= hintsUnlocked;
                  return (
                    <div
                      key={hint.tier}
                      className={`rounded-xl border p-3.5 ${
                        unlocked
                          ? "border-amber-500/30 bg-amber-500/5"
                          : "border-zinc-800 bg-zinc-900/40"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span
                          className={
                            unlocked ? "text-amber-300" : "text-zinc-500"
                          }
                        >
                          Tier {hint.tier}: {hint.title}
                        </span>
                        {unlocked ? (
                          <Unlock className="h-3.5 w-3.5 text-amber-400" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-zinc-600" />
                        )}
                      </div>
                      {unlocked ? (
                        <p className="mt-2 text-xs leading-relaxed text-zinc-200">
                          {hint.content}
                        </p>
                      ) : (
                        <p className="mt-1.5 text-[11px] text-zinc-500">
                          Locked — try solo first or unlock the next tier below.
                        </p>
                      )}
                    </div>
                  );
                })}

                {hintsUnlocked < problem.hints.length && (
                  <div className="space-y-2 pt-1">
                    {confirmEarlyHint && (
                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                        You&apos;ve logged{" "}
                        <span className="font-mono font-semibold">
                          {formatClock(struggleSeconds)}
                        </span>{" "}
                        so far (under 15m). Unlocking a hint marks this attempt
                        as Assisted and queues a Step 10 Twin. Click again to
                        confirm.
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={handleUnlockNextHint}
                      className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {confirmEarlyHint
                        ? `Confirm: Unlock Tier ${hintsUnlocked + 1} Hint`
                        : `Unlock Tier ${hintsUnlocked + 1} Hint`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {leftTab === "ai" && (
              <AiTutorPanel
                problemSlug={problem.slug}
                language={language}
                userCode={currentCode}
                hintsUnlocked={hintsUnlocked}
                hasTriedCode={hasTriedCode}
                lastErrorOrFailure={lastErrorOrFailure}
                initialMessages={initialMessages}
                pendingPrompt={pendingAiPrompt}
                onPendingPromptConsumed={() => setPendingAiPrompt(null)}
                onRunCodeClick={() => handleExecute("run")}
                onAiUsed={() => setAiUsedCount((c) => c + 1)}
              />
            )}

            {leftTab === "submissions" && (
              <div className="space-y-2.5">
                {attempts.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No submissions yet. Hit Submit once your tests pass!
                  </p>
                ) : (
                  attempts.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className={`h-3.5 w-3.5 ${
                              att.status === "solved_solo"
                                ? "text-emerald-400"
                                : att.status.startsWith("solved")
                                  ? "text-amber-400"
                                  : "text-rose-400"
                            }`}
                          />
                          <span className="font-medium text-zinc-200">
                            {att.status.replaceAll("_", " ")}
                          </span>
                          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 uppercase">
                            {att.language}
                          </span>
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-zinc-500">
                          {att.passedTests}/{att.totalTests} passed ·{" "}
                          {att.totalTests > 0
                            ? formatRuntimeMs(att.runtimeMs)
                            : "0 ms"}
                          {att.struggleSeconds > 0 && (
                            <> · solved in {formatClock(att.struggleSeconds)}</>
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const lang = att.language as Language;
                          setLanguage(lang);
                          setCodeByLang((prev) => ({
                            ...prev,
                            [lang]: att.code,
                          }));
                        }}
                        className="rounded border border-zinc-700 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-zinc-800"
                      >
                        Load Code
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Monaco Editor + Test Runner */}
        <div className="flex min-h-0 flex-col lg:col-span-7">
          {/* Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2D3A] bg-[#21222D]/40 px-3 py-1.5">
            <div className="flex items-center gap-1">
              {(["java", "cpp", "typescript", "python"] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    language === lang
                      ? "bg-[#A9DFD8]/15 text-[#A9DFD8] ring-1 ring-[#A9DFD8]/35"
                      : "text-[#87888C] hover:bg-[#21222D] hover:text-white"
                  }`}
                >
                  {lang === "java"
                    ? "Java"
                    : lang === "cpp"
                      ? "C++"
                      : lang === "typescript"
                        ? "TypeScript"
                        : "Python"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleEditorMode}
                title={
                  editorMode === "practice"
                    ? "Practice Mode: light syntax & stdlib snippets enabled. Click for strict Interview Mode."
                    : "Interview Mode (Strict): all editor suggestions disabled. Click to re-enable Practice snippets."
                }
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  editorMode === "interview"
                    ? "border-[#20AEF3]/40 bg-[#20AEF3]/15 text-[#20AEF3] hover:bg-[#20AEF3]/25"
                    : "border-[#2C2D3A] bg-[#171821] text-zinc-300 hover:border-[#A9DFD8]/40 hover:text-white"
                }`}
              >
                {editorMode === "interview" ? (
                  <>
                    <ShieldCheck className="h-3 w-3" />
                    Interview
                  </>
                ) : (
                  <>
                    <Code2 className="h-3 w-3 text-[#A9DFD8]" />
                    Practice
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!hasTriedCode}
                onClick={() =>
                  triggerAskAi(
                    execResult && !execResult.allPassed
                      ? "Explain why my current code failed on the test cases and how to fix it."
                      : "Explain the optimal solution approach and how my current code works step by step.",
                    execResult && !execResult.allPassed ? "debug" : "intuition"
                  )
                }
                title={
                  hasTriedCode
                    ? "Ask AI to explain or debug your solution"
                    : "Run your code at least once to unlock Ask AI"
                }
                className="inline-flex items-center gap-1 rounded-md border border-[#FEB95A]/40 bg-[#FEB95A]/15 px-2.5 py-1 text-xs font-medium text-[#FEB95A] transition hover:bg-[#FEB95A]/25 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {hasTriedCode ? (
                  <Sparkles className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                Ask AI
              </button>

              <button
                type="button"
                onClick={() =>
                  setCodeByLang((prev) => ({
                    ...prev,
                    [language]: problem.starterCode[language] ?? "",
                  }))
                }
                title="Reset to starter template"
                className="inline-flex items-center gap-1 rounded-md border border-zinc-800 px-2 py-1 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>

              <button
                type="button"
                disabled={running}
                onClick={() => handleExecute("run")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3 py-1 text-xs font-medium text-white transition hover:border-[#A9DFD8]/50 disabled:opacity-50"
              >
                <Play className="h-3 w-3 text-[#A9DFD8]" />
                Run Tests
              </button>

              <button
                type="button"
                disabled={running}
                onClick={() => handleExecute("submit")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3.5 py-1 text-xs font-semibold text-[#171821] transition active:scale-[0.98] hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
                Submit
              </button>
            </div>
          </div>

          {/* Code Editor */}
          <div className="min-h-[260px] flex-1">
            <MonacoEditor
              height="100%"
              language={MONACO_LANG[language]}
              theme={editorTheme}
              value={currentCode}
              beforeMount={(monaco) =>
                registerInvariaSnippets(
                  monaco,
                  () => editorModeRef.current === "practice"
                )
              }
              onMount={(_editor, monaco) =>
                registerInvariaSnippets(
                  monaco,
                  () => editorModeRef.current === "practice"
                )
              }
              onChange={(val) =>
                setCodeByLang((prev) => ({
                  ...prev,
                  [language]: val ?? "",
                }))
              }
              options={{
                minimap: { enabled: false },
                fontSize: 13.5,
                lineHeight: 22,
                padding: { top: 12 },
                scrollBeyondLastLine: false,
                tabSize: language === "typescript" ? 2 : 4,
                automaticLayout: true,
                quickSuggestions:
                  editorMode === "practice"
                    ? { other: true, comments: false, strings: false }
                    : false,
                suggestOnTriggerCharacters: editorMode === "practice",
                snippetSuggestions:
                  editorMode === "practice" ? "top" : "none",
                wordBasedSuggestions:
                  editorMode === "practice" ? "currentDocument" : "off",
                parameterHints: { enabled: editorMode === "practice" },
                tabCompletion: editorMode === "practice" ? "on" : "off",
                suggest: {
                  showSnippets: editorMode === "practice",
                  showKeywords: editorMode === "practice",
                  showWords: editorMode === "practice",
                  showMethods: editorMode === "practice",
                  showFunctions: editorMode === "practice",
                  showProperties: editorMode === "practice",
                  showFields: editorMode === "practice",
                  showVariables: editorMode === "practice",
                  showClasses: editorMode === "practice",
                  showConstants: editorMode === "practice",
                },
              }}
            />
          </div>

          {/* Test Results Drawer */}
          <div className="h-[235px] shrink-0 border-t border-[#2C2D3A] bg-[#21222D]/35">
            <TestResultsPanel
              result={execResult}
              running={running}
              coldStartRetrying={coldStartRetrying}
              language={language}
              lastMode={lastMode}
              attemptStatus={lastAttemptStatus}
              nextProblem={nextProblem}
              twinProblem={twinProblem}
              onAskAi={triggerAskAi}
            />
          </div>
        </div>
      </div>

      <VideoSolutionModal
        open={videoModalOpen}
        onClose={handleCloseVideoModal}
        problemSlug={problem.slug}
        problemTitle={problem.title}
        leetcodeNumber={problem.leetcodeNumber}
        customVideoUrl={customVideoUrl}
        onCustomVideoSaved={setCustomVideoUrl}
      />

      <SubmissionSuccessModal
        open={celebrationOpen}
        onClose={() => setCelebrationOpen(false)}
        problemTitle={problem.title}
        leetcodeNumber={problem.leetcodeNumber}
        patternName={problem.pattern.name}
        patternSlug={problem.pattern.slug}
        attemptStatus={lastAttemptStatus}
        result={execResult}
        language={language}
        struggleSeconds={struggleSeconds}
        nextProblem={nextProblem}
        twinProblem={twinProblem}
        onAskAi={triggerAskAi}
      />
    </div>
  );
}
