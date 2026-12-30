"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  EyeOff,
  Loader2,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from "lucide-react";
import { formatRuntimeMs } from "@/lib/format-runtime";
import type {
  AdjacentProblemLink,
  AiMode,
  ExecutionResult,
  Language,
} from "@/types/dsa";

interface TestResultsPanelProps {
  result: ExecutionResult | null;
  running: boolean;
  coldStartRetrying?: boolean;
  language: Language;
  lastMode: "run" | "submit" | null;
  attemptStatus: string | null;
  nextProblem: AdjacentProblemLink | null;
  twinProblem: { slug: string; title: string } | null;
  onAskAi: (prompt: string, mode: AiMode) => void;
}

function ExecutionProgressView({
  mode,
  language,
  coldStartRetrying,
}: {
  mode: "run" | "submit" | null;
  language: Language;
  coldStartRetrying?: boolean;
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
      : language === "cpp"
        ? "C++"
        : language === "typescript"
          ? "TypeScript"
          : "Python";

  const stages = [
    language === "java" || language === "cpp" ? "Compile" : "Prepare",
    isSubmit ? "Run full suite" : "Run test cases",
    isSubmit ? "Record submission" : "Check outputs",
  ];

  const activeStage = elapsedMs < 1100 ? 0 : elapsedMs < 2600 ? 1 : 2;
  const elapsedSec = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="flex h-full flex-col justify-between p-4 text-xs animate-invaria-fade-up">
      {/* Top Status & Hairline Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A9DFD8]" />
            <span className="font-semibold text-[#F4F5F7]">
              {isSubmit ? "Evaluating submission" : "Running test cases"}
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#87888C]">
            <span className="rounded border border-[#2C2D3A] bg-[#21222D] px-1.5 py-0.5 text-[10px] uppercase text-[#F4F5F7]">
              {langLabel}
            </span>
            <span className="tabular-nums text-[#A9DFD8]">{elapsedSec}s</span>
          </div>
        </div>

        {/* Hairline Invaria Mint Progress Bar */}
        <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-[#2B2B36]">
          <div
            className="h-full rounded-full bg-[#A9DFD8] transition-all duration-500 ease-out"
            style={{
              width:
                activeStage === 0 ? "32%" : activeStage === 1 ? "68%" : "90%",
            }}
          />
          <div className="animate-invaria-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>

        {/* Minimal Inline Stage Breadcrumb */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {stages.map((label, idx) => {
            const isDone = idx < activeStage;
            const isCurrent = idx === activeStage;
            return (
              <div key={label} className="flex items-center gap-1.5">
                {idx > 0 && (
                  <ChevronRight className="h-3 w-3 text-[#2C2D3A]" />
                )}
                <span
                  className={`inline-flex items-center gap-1 transition-colors ${
                    isCurrent
                      ? "font-medium text-[#F4F5F7]"
                      : isDone
                        ? "text-[#A9DFD8]"
                        : "text-[#87888C]/70"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-3 w-3 text-[#A9DFD8]" />
                  ) : (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isCurrent
                          ? "animate-pulse bg-[#A9DFD8]"
                          : "bg-[#2C2D3A]"
                      }`}
                    />
                  )}
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Native-Matched Test Case Skeleton Strip */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {["Case 1", "Case 2", "Case 3", ...(isSubmit ? ["Hidden"] : [])].map(
            (label, idx) => (
              <span
                key={label}
                style={{ animationDelay: `${idx * 150}ms` }}
                className="inline-flex animate-pulse items-center gap-1.5 rounded-md border border-[#2C2D3A] bg-[#21222D] px-2.5 py-1 text-[11px] font-medium text-[#87888C]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#A9DFD8]/50" />
                {label}
              </span>
            )
          )}
        </div>

        <div className="flex items-center justify-between rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-2 font-mono text-[11px] text-[#87888C]">
          <span className="truncate">
            {coldStartRetrying
              ? "Finishing cloud code runner startup — retrying automatically..."
              : elapsedMs >= 7000
                ? "Waking up cloud code runner..."
                : `${stages[activeStage]}...`}
          </span>
          <span className="ml-3 h-2 w-16 animate-pulse rounded bg-[#2B2B36]" />
        </div>
      </div>
    </div>
  );
}

export function TestResultsPanel({
  result,
  running,
  coldStartRetrying,
  language,
  lastMode,
  attemptStatus,
  nextProblem,
  twinProblem,
  onAskAi,
}: TestResultsPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (running) {
    return (
      <ExecutionProgressView
        mode={lastMode}
        language={language}
        coldStartRetrying={coldStartRetrying}
      />
    );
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

          <div className="flex flex-wrap items-center gap-2">
            {attemptStatus !== "solved_solo" &&
              twinProblem &&
              twinProblem.slug !== nextProblem?.slug && (
                <Link
                  href={`/problems/${twinProblem.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-400/15 px-2.5 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-400/25"
                >
                  Try Twin
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}

            {nextProblem && (
              <Link
                href={`/problems/${nextProblem.slug}`}
                title={`${
                  nextProblem.isDifferentPattern
                    ? `Next Pattern (${nextProblem.patternName}): `
                    : "Next Problem: "
                }${nextProblem.title}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#A9DFD8] px-3 py-1.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                <span className="max-w-[180px] truncate">
                  {nextProblem.isDifferentPattern
                    ? `Next Pattern: ${nextProblem.title}`
                    : `Next: ${nextProblem.title}`}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            )}
          </div>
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
          <span>
            {result.compiled && result.results.length > 0
              ? formatRuntimeMs(result.totalRuntimeMs)
              : "0 ms"}
          </span>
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
