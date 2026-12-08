"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  EyeOff,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from "lucide-react";
import type { AiMode, ExecutionResult, Language } from "@/types/dsa";

interface TestResultsPanelProps {
  result: ExecutionResult | null;
  running: boolean;
  language: Language;
  lastMode: "run" | "submit" | null;
  attemptStatus: string | null;
  twinProblem: { slug: string; title: string } | null;
  onAskAi: (prompt: string, mode: AiMode) => void;
}

function ExecutionProgressView({
  mode,
  language,
}: {
  mode: "run" | "submit" | null;
  language: Language;
}) {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, language]);

  const isSubmit = mode === "submit";
  const langLabel =
    language === "java"
      ? "Java"
      : language === "typescript"
        ? "TypeScript"
        : "Python";

  const stages = [
    {
      label:
        language === "java"
          ? "Compiling Java source"
          : `Preparing ${langLabel} runtime`,
      icon: Cpu,
    },
    {
      label: isSubmit
        ? "Running visible & hidden suite"
        : "Running visible test cases",
      icon: Play,
    },
    {
      label: isSubmit
        ? "Verifying & recording submission"
        : "Checking outputs & runtime",
      icon: ShieldCheck,
    },
  ];

  const activeStage = elapsedMs < 1100 ? 0 : elapsedMs < 2600 ? 1 : 2;
  const elapsedSec = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="flex h-full flex-col justify-center px-5 py-4 text-xs animate-invaria-fade-up">
      <div className="mx-auto w-full max-w-xl space-y-3.5">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-7 w-7 items-center justify-center rounded-lg border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 text-[#A9DFD8]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#A9DFD8] animate-ping" />
              <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#A9DFD8]" />
            </span>
            <div>
              <p className="font-semibold text-zinc-100">
                {isSubmit ? "Evaluating Submission" : "Executing Test Cases"}
              </p>
              <p className="text-[11px] text-zinc-400">
                {stages[activeStage].label}...
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="rounded-md border border-zinc-700 bg-zinc-800/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-300">
              {langLabel}
            </span>
            <span className="tabular-nums text-[#A9DFD8]">{elapsedSec}s</span>
          </div>
        </div>

        {/* Animated Shimmer Progress Track */}
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A9DFD8] via-[#20AEF3] to-[#A9DFD8] transition-all duration-500 ease-out"
            style={{
              width:
                activeStage === 0 ? "36%" : activeStage === 1 ? "72%" : "92%",
            }}
          />
          <div className="animate-invaria-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        </div>

        {/* 3-Stage Stepper */}
        <div className="grid grid-cols-3 gap-2">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const isDone = idx < activeStage;
            const isCurrent = idx === activeStage;

            return (
              <div
                key={stage.label}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 transition-all duration-300 ${
                  isCurrent
                    ? "border-[#A9DFD8]/40 bg-[#A9DFD8]/10 text-zinc-100"
                    : isDone
                      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-500"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : isCurrent ? (
                  <Icon className="h-3.5 w-3.5 shrink-0 animate-pulse text-[#A9DFD8]" />
                ) : (
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-60" />
                )}
                <span className="truncate text-[11px] font-medium">
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Animated Test Case Pills Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {["Case 1", "Case 2", "Case 3", ...(isSubmit ? ["Hidden Suite"] : [])].map(
              (label, idx) => (
                <span
                  key={label}
                  style={{ animationDelay: `${idx * 160}ms` }}
                  className="inline-flex animate-pulse items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/70 px-2 py-0.5 text-[10px] font-medium text-zinc-400"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#20AEF3]" />
                  {label}
                </span>
              )
            )}
          </div>

          {elapsedMs >= 7000 && (
            <span className="text-[10px] text-zinc-400 animate-invaria-fade-up">
              Warming up execution environment — almost ready...
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function TestResultsPanel({
  result,
  running,
  language,
  lastMode,
  attemptStatus,
  twinProblem,
  onAskAi,
}: TestResultsPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (running) {
    return <ExecutionProgressView mode={lastMode} language={language} />;
  }

  if (!result) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1.5 p-4 text-center text-xs text-zinc-500">
        <Terminal className="h-5 w-5 text-zinc-600" />
        <p>
          Click <span className="font-medium text-zinc-300">Run Tests</span> to
          check visible cases or{" "}
          <span className="font-medium text-emerald-400">Submit</span> to grade
          all visible + hidden cases.
        </p>
      </div>
    );
  }

  const activeCase = result.results[selectedIdx] ?? result.results[0];

  return (
    <div className="flex h-full flex-col overflow-y-auto p-3.5 text-xs animate-invaria-fade-up">
      {/* Step 10 Victory Banner */}
      {lastMode === "submit" && result.allPassed && (
        <div
          className={`mb-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
            attemptStatus === "solved_solo"
              ? "border-emerald-500/30 bg-emerald-500/10"
              : "border-amber-500/30 bg-amber-500/10"
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Trophy
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                attemptStatus === "solved_solo"
                  ? "text-emerald-400"
                  : "text-amber-400"
              }`}
            />
            <div>
              <p className="font-semibold text-zinc-100">
                {attemptStatus === "solved_solo"
                  ? "Solved Solo — Pattern Mastery Confirmed!"
                  : "Accepted (Assisted with Hints/AI)"}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-300">
                {attemptStatus === "solved_solo"
                  ? "Zero hints, zero AI. Logged to your consistency heatmap as a Solo Mastery solve."
                  : "Step 10: Now solve a twin problem on this exact same pattern SOLO to prove you truly own it."}
              </p>
            </div>
          </div>

          {twinProblem && (
            <Link
              href={`/problems/${twinProblem.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-300"
            >
              Try Twin: {twinProblem.title}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Summary Header */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {result.allPassed ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              All {result.totalCount} Tests Passed
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-rose-400">
              <XCircle className="h-4 w-4" />
              {result.passedCount}/{result.totalCount} Tests Passed
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400">
          {result.allPassed ? (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  "Explain how my accepted solution works step by step, verify its time and space complexity, and tell me if there is any cleaner or more optimal way to write it.",
                  "intuition"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-[#A9DFD8]/40 bg-[#A9DFD8]/15 px-2.5 py-1 font-sans text-[11px] font-medium text-[#A9DFD8] transition hover:bg-[#A9DFD8]/25"
            >
              <Sparkles className="h-3 w-3" />
              Explain My Solution
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  "Explain why my current code failed on this test case / error, walk through what my code is doing wrong, and guide me to fix it.",
                  "debug"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-md border border-[#FEB95A]/40 bg-[#FEB95A]/15 px-2.5 py-1 font-sans text-[11px] font-medium text-[#FEB95A] transition hover:bg-[#FEB95A]/25"
            >
              <Sparkles className="h-3 w-3" />
              Ask AI Why It Failed
            </button>
          )}
          <span>{result.totalRuntimeMs} ms</span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase">
            {result.language}
          </span>
        </div>
      </div>

      {/* Compile / Global Runtime Error */}
      {(result.compileError || result.runtimeError) && (
        <div className="mb-3 rounded-lg border border-rose-500/30 bg-rose-950/30 p-3">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            {result.compileError ? "Compilation / Syntax Error" : "Runtime Error"}
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[11px] text-rose-200">
            {result.compileError || result.runtimeError}
          </pre>
        </div>
      )}

      {/* Case Selector Tabs */}
      {result.results.length > 0 && (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {result.results.map((tc, idx) => (
              <button
                key={tc.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  selectedIdx === idx
                    ? "border-zinc-600 bg-zinc-800 text-zinc-100"
                    : "border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:bg-zinc-800/60"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    tc.passed ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                />
                {tc.label}
                {tc.isHidden && <EyeOff className="h-3 w-3 text-zinc-500" />}
              </button>
            ))}
          </div>

          {activeCase && (
            <div className="space-y-2.5 rounded-lg border border-zinc-800 bg-zinc-950/70 p-3 font-mono text-[11px]">
              <div>
                <span className="text-zinc-500">Input:</span>
                <div className="mt-1 rounded bg-zinc-900 px-2.5 py-1.5 text-zinc-200">
                  {activeCase.inputDisplay}
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-zinc-500">Expected Output:</span>
                  <div className="mt-1 rounded bg-zinc-900 px-2.5 py-1.5 text-emerald-300">
                    {JSON.stringify(activeCase.expected)}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500">Your Output:</span>
                  <div
                    className={`mt-1 rounded bg-zinc-900 px-2.5 py-1.5 ${
                      activeCase.passed ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {activeCase.error
                      ? activeCase.error
                      : JSON.stringify(activeCase.actual)}
                  </div>
                </div>
              </div>

              {activeCase.stdout && (
                <div>
                  <span className="text-zinc-500">Stdout:</span>
                  <pre className="mt-1 whitespace-pre-wrap rounded bg-zinc-900 px-2.5 py-1.5 text-zinc-300">
                    {activeCase.stdout}
                  </pre>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
