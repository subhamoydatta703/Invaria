"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Repeat2, Sparkles, X } from "lucide-react";
import { formatRuntimeMs } from "@/lib/format-runtime";
import type {
  AdjacentProblemLink,
  AiMode,
  ExecutionResult,
  Language,
} from "@/types/dsa";

interface SubmissionSuccessModalProps {
  open: boolean;
  onClose: () => void;
  problemTitle: string;
  leetcodeNumber: number | null;
  patternName: string;
  patternSlug: string;
  attemptStatus: string | null;
  result: ExecutionResult | null;
  language: Language;
  struggleSeconds: number;
  nextProblem: AdjacentProblemLink | null;
  twinProblem: { slug: string; title: string } | null;
  onAskAi: (prompt: string, mode: AiMode) => void;
}

function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function SubmissionSuccessModal({
  open,
  onClose,
  problemTitle,
  leetcodeNumber,
  patternName,
  patternSlug,
  attemptStatus,
  result,
  language,
  struggleSeconds,
  nextProblem,
  twinProblem,
  onAskAi,
}: SubmissionSuccessModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !result) return null;

  const isSolo = attemptStatus === "solved_solo";
  const accentHex = isSolo ? "#A9DFD8" : "#FEB95A";
  const showDistinctTwin =
    !isSolo && Boolean(twinProblem) && twinProblem?.slug !== nextProblem?.slug;
  const langLabel =
    language === "java"
      ? "Java"
      : language === "cpp"
        ? "C++"
        : language === "typescript"
          ? "TypeScript"
          : "Python";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Submission accepted"
    >
      <div
        className="animate-invaria-modal-pop relative w-full max-w-md overflow-hidden rounded-2xl border border-[#2C2D3A] bg-[#21222D] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Crisp 2px semantic top bar */}
        <div className="h-[2px] w-full" style={{ backgroundColor: accentHex }} />

        <div className="p-6">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-[#171821]"
                style={{
                  borderColor: isSolo
                    ? "rgba(169, 223, 216, 0.35)"
                    : "rgba(254, 185, 90, 0.35)",
                }}
              >
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 14.5L11.5 19.5L21.5 9"
                    stroke={accentHex}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-invaria-check-draw"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold tracking-[-0.015em] text-white">
                    {isSolo ? "Accepted — Solved Solo" : "Accepted"}
                  </h2>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      isSolo
                        ? "border-[#A9DFD8]/35 bg-[#A9DFD8]/10 text-[#A9DFD8]"
                        : "border-[#FEB95A]/35 bg-[#FEB95A]/10 text-[#FEB95A]"
                    }`}
                  >
                    {isSolo ? "Solo" : "Assisted"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#87888C]">
                  {leetcodeNumber ? `${leetcodeNumber}. ` : ""}
                  {problemTitle} · {patternName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1 text-[#87888C] transition hover:bg-[#171821] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-zinc-400">
            {isSolo
              ? "Zero hints and zero AI used. Recorded on your activity heatmap as an independent solve."
              : showDistinctTwin
                ? "All test cases passed. Continue to the next problem or solve the twin solo to verify pattern transfer."
                : "All test cases passed. Ready for the next problem in your curriculum."}
          </p>

          {/* Clean Horizontal Metric Strip */}
          <div className="mt-4 grid grid-cols-3 divide-x divide-[#2C2D3A] rounded-xl border border-[#2C2D3A] bg-[#171821]">
            <div className="px-3 py-2.5">
              <p className="text-[10px] font-medium text-[#87888C]">Passed</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[#A9DFD8] tabular-nums">
                {result.passedCount}/{result.totalCount}
              </p>
            </div>

            <div className="px-3 py-2.5">
              <p className="text-[10px] font-medium text-[#87888C]">Runtime</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                {formatRuntimeMs(result.totalRuntimeMs)}
              </p>
            </div>

            <div className="px-3 py-2.5">
              <p className="text-[10px] font-medium text-[#87888C]">
                {struggleSeconds > 0 ? "Focus Time" : "Language"}
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                {struggleSeconds > 0
                  ? formatDuration(struggleSeconds)
                  : langLabel}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col gap-2">
            {nextProblem ? (
              <Link
                href={`/problems/${nextProblem.slug}`}
                onClick={onClose}
                className="group inline-flex w-full items-center justify-between gap-3 rounded-xl bg-[#A9DFD8] px-4 py-2.5 text-[#171821] transition active:scale-[0.99] hover:opacity-95"
              >
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#171821]/75">
                    <span>
                      {nextProblem.isDifferentPattern
                        ? `Next Pattern · ${nextProblem.patternName}`
                        : "Next Problem"}
                    </span>
                    <span>·</span>
                    <span>{nextProblem.difficulty}</span>
                  </div>
                  <p className="truncate text-xs font-bold text-[#171821]">
                    {nextProblem.leetcodeNumber
                      ? `${nextProblem.leetcodeNumber}. `
                      : ""}
                    {nextProblem.title}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <Link
                href={`/patterns/${patternSlug}`}
                onClick={onClose}
                className="inline-flex w-full items-center justify-between rounded-xl bg-[#A9DFD8] px-4 py-2.5 text-xs font-semibold text-[#171821] transition active:scale-[0.99] hover:opacity-90"
              >
                <span>Back to {patternName}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            )}

            {showDistinctTwin && twinProblem && (
              <Link
                href={`/problems/${twinProblem.slug}`}
                onClick={onClose}
                className="inline-flex w-full items-center justify-between rounded-xl border border-[#FEB95A]/35 bg-[#FEB95A]/10 px-3.5 py-2 text-xs font-medium text-[#FEB95A] transition hover:bg-[#FEB95A]/20"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <Repeat2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    Practice Twin Solo: {twinProblem.title}
                  </span>
                </span>
                <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0" />
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAskAi(
                    "Explain how my accepted solution works step by step, verify its time and space complexity, and tell me if there is any cleaner or more optimal way to write it.",
                    "intuition"
                  );
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/40 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#A9DFD8]" />
                Explain Solution
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-xl border border-[#2C2D3A] bg-transparent px-3 py-2 text-xs font-medium text-[#87888C] transition hover:bg-[#171821] hover:text-white"
              >
                Stay on Problem
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
