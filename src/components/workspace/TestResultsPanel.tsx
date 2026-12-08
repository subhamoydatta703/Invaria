"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from "lucide-react";
import type { AiMode, ExecutionResult } from "@/types/dsa";

interface TestResultsPanelProps {
  result: ExecutionResult | null;
  running: boolean;
  lastMode: "run" | "submit" | null;
  attemptStatus: string | null;
  twinProblem: { slug: string; title: string } | null;
  onAskAi: (prompt: string, mode: AiMode) => void;
}

export function TestResultsPanel({
  result,
  running,
  lastMode,
  attemptStatus,
  twinProblem,
  onAskAi,
}: TestResultsPanelProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (running) {
    return (
      <div className="flex h-full items-center justify-center gap-2 text-xs text-zinc-400">
        <Terminal className="h-4 w-4 animate-pulse text-emerald-400" />
        Compiling & executing test cases...
      </div>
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
    <div className="flex h-full flex-col overflow-y-auto p-3.5 text-xs">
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
