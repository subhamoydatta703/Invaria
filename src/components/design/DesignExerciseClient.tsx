"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Lock,
  Unlock,
  XCircle,
} from "lucide-react";
import type { DesignExercisePayload } from "@/types/design";

interface DesignExerciseClientProps {
  exerciseSlug: string;
  moduleSlug: string;
  payload: DesignExercisePayload;
  initialPassed: boolean;
  initialReferenceMd: string | null;
  nextModule: { slug: string; code: string; name: string } | null;
}

export function DesignExerciseClient({
  exerciseSlug,
  moduleSlug,
  payload,
  initialPassed,
  initialReferenceMd,
  nextModule,
}: DesignExerciseClientProps) {
  const router = useRouter();
  const [selectedOptionId, setSelectedOptionId] = useState<string>("");
  const [numericEstimate, setNumericEstimate] = useState<string>("");
  const [justification, setJustification] = useState<string>("");
  const [showHint, setShowHint] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    passed: boolean;
    feedback: string;
    referenceMd: string;
  } | null>(
    initialReferenceMd
      ? {
          passed: initialPassed,
          feedback: initialPassed
            ? "Previously completed — you can retry anytime below."
            : "Previously attempted — review the reference or retry below.",
          referenceMd: initialReferenceMd,
        }
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/design/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseSlug,
          selectedOptionId: selectedOptionId || undefined,
          numericEstimate:
            payload.kind === "estimate" && numericEstimate.trim() !== ""
              ? Number(numericEstimate)
              : undefined,
          justification:
            payload.kind === "scenario" ? justification : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Submission failed.");
      }

      setResult({
        passed: Boolean(data.passed),
        feedback: data.feedback,
        referenceMd: data.referenceMd,
      });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-6"
      >
        <p className="text-sm font-semibold text-white">
          {payload.kind === "hld"
            ? "Complete the 9-section HLD template in the HLD Workspace."
            : payload.question}
        </p>

        {/* Concept or Scenario Options */}
        {(payload.kind === "concept" || payload.kind === "scenario") && (
          <div className="space-y-2.5">
            {payload.options.map((opt) => {
              const checked = selectedOptionId === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-xs transition ${
                    checked
                      ? "border-[#A9DFD8]/60 bg-[#A9DFD8]/10 text-white"
                      : "border-[#2C2D3A] bg-[#171821] text-zinc-300 hover:border-zinc-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="design-option"
                    value={opt.id}
                    checked={checked}
                    onChange={() => setSelectedOptionId(opt.id)}
                    className="mt-0.5 accent-[#A9DFD8]"
                  />
                  <span className="leading-relaxed">{opt.label}</span>
                </label>
              );
            })}
          </div>
        )}

        {/* Numeric Estimation Input */}
        {payload.kind === "estimate" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="any"
                min="0"
                value={numericEstimate}
                onChange={(e) => setNumericEstimate(e.target.value)}
                placeholder="Enter your estimate..."
                className="w-56 rounded-xl border border-[#2C2D3A] bg-[#171821] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]/60"
              />
              <span className="rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-2.5 font-mono text-xs text-[#A9DFD8]">
                {payload.unit}
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs text-[#FEB95A] hover:underline"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {showHint ? "Hide Formula Hint" : "Need a Formula Hint?"}
              </button>
              {showHint && (
                <p className="mt-2 rounded-lg border border-[#FEB95A]/30 bg-[#FEB95A]/10 p-3 text-xs text-amber-200">
                  {payload.hintFormula}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Scenario Written Justification (Struggle First) */}
        {payload.kind === "scenario" && (
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Explain your trade-off reasoning (struggle first to unlock the
              reference breakdown):
            </label>
            <textarea
              rows={3}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Why does this option fit the workload, and what trade-off are you accepting?"
              className="w-full rounded-xl border border-[#2C2D3A] bg-[#171821] p-3 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]/60"
            />
          </div>
        )}

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#87888C]">
            {result ? (
              <>
                <Unlock className="h-3.5 w-3.5 text-[#A9DFD8]" />
                Reference unlocked
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5 text-zinc-500" />
                Submit your attempt to unlock reference breakdown
              </>
            )}
          </span>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Submit Answer
          </button>
        </div>
      </form>

      {/* Auto-Graded Feedback + Unlocked Reference */}
      {result && (
        <div
          className={`space-y-3 rounded-2xl border p-5 ${
            result.passed
              ? "border-emerald-500/35 bg-emerald-500/10"
              : "border-amber-500/35 bg-amber-500/10"
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            {result.passed ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                Correct — Solid Reasoning!
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-amber-400" />
                Not Quite — Review the Breakdown &amp; Retry
              </>
            )}
          </div>

          <p className="text-xs leading-relaxed text-zinc-200">
            {result.feedback}
          </p>

          <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-4 text-xs leading-relaxed text-zinc-300">
            <p className="mb-1 font-mono text-[10px] font-semibold tracking-wider text-[#A9DFD8] uppercase">
              Reference Breakdown
            </p>
            <p>{result.referenceMd}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Link
              href={`/design/${moduleSlug}`}
              className="text-xs font-medium text-zinc-300 hover:text-white"
            >
              ← Back to Module
            </Link>

            {nextModule && (
              <Link
                href={`/design/${nextModule.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-3.5 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                Next Module: {nextModule.code} · {nextModule.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
