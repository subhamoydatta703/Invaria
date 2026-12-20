"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Code2, Github, Loader2, Lock, Sparkles, Unlock } from "lucide-react";
import { RichMarkdown, renderInlineMarkdown } from "./RichMarkdown";

interface ProjectChecklistClientProps {
  projectSlug: string;
  projectKind?: string;
  checklist: string[];
  initialChecked: number[];
  problemSlug: string | null;
  runnerSolvedStatus: string;
  referenceMd: string;
  initialRepoUrl?: string | null;
  initialAiReviewMd?: string | null;
}

export function ProjectChecklistClient({
  projectSlug,
  projectKind = "mini_build",
  checklist,
  initialChecked,
  problemSlug,
  runnerSolvedStatus,
  referenceMd,
  initialRepoUrl = null,
  initialAiReviewMd = null,
}: ProjectChecklistClientProps) {
  const router = useRouter();
  const [checked, setChecked] = useState<number[]>(initialChecked);
  const [saving, setSaving] = useState(false);
  const [repoUrl, setRepoUrl] = useState(initialRepoUrl ?? "");
  const [reviewMd, setReviewMd] = useState<string | null>(initialAiReviewMd);
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const handleRepoReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    setReviewing(true);
    setReviewError(null);
    try {
      const res = await fetch("/api/projects/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectSlug, repoUrl: repoUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Review failed.");
      }
      setReviewMd(data.reviewMd);
      router.refresh();
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setReviewing(false);
    }
  };

  const isRunnerSolved =
    runnerSolvedStatus === "solved_solo" ||
    runnerSolvedStatus === "solved_with_hints" ||
    runnerSolvedStatus === "solved_with_ai";
  const allChecked =
    checklist.length > 0 && checked.length === checklist.length;
  const unlockedReference = isRunnerSolved || allChecked;

  const toggleIndex = async (idx: number) => {
    const next = checked.includes(idx)
      ? checked.filter((i) => i !== idx)
      : [...checked, idx].sort((a, b) => a - b);
    setChecked(next);
    setSaving(true);
    try {
      await fetch("/api/projects/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectSlug, checkedIndices: next }),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 border-t border-[#2C2D3A] pt-6">
      {/* Primary Action Row */}
      {problemSlug && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-l-2 border-[#A9DFD8] pl-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Code2 className="h-4 w-4 text-[#A9DFD8]" />
              {isRunnerSolved
                ? `Verified in Runner (${runnerSolvedStatus.replaceAll("_", " ")})`
                : "Implement & Verify in Code Workspace"}
            </p>
            <p className="mt-0.5 text-xs text-[#87888C]">
              Run hidden operation-sequence tests in Java, TypeScript, or
              Python.
            </p>
          </div>

          <Link
            href={`/problems/${problemSlug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
          >
            Open Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Flat Checklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Requirements Checklist ({checked.length}/{checklist.length})
          </h2>
          {saving && (
            <span className="font-mono text-[11px] text-[#87888C]">
              Saving...
            </span>
          )}
        </div>

        <div className="divide-y divide-[#2C2D3A]/70 border-y border-[#2C2D3A]/70">
          {checklist.map((item, idx) => {
            const isChecked = checked.includes(idx);
            return (
              <label
                key={idx}
                className="flex cursor-pointer items-center gap-3 py-3 text-xs text-zinc-300 transition hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleIndex(idx)}
                  className="accent-[#A9DFD8]"
                />
                <span className={isChecked ? "text-zinc-400 line-through" : ""}>
                  {item}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Capstone Optional AI GitHub Repo Review */}
      {projectKind === "capstone" && (
        <section className="space-y-4 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-white">
              <Github className="h-4 w-4 text-[#A9DFD8]" />
              Optional AI Architecture Review (Public GitHub Repo)
            </p>
            <p className="mt-1 text-xs text-[#87888C]">
              Paste your public GitHub repository URL. Invaria inspects your
              repo structure and README against the capstone requirements
              checklist and returns Staff-Engineer feedback.
            </p>
          </div>

          <form onSubmit={handleRepoReview} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/my-capstone-repo"
              className="flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500/70"
            />
            <button
              type="submit"
              disabled={reviewing || !repoUrl.trim()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90 disabled:opacity-50"
            >
              {reviewing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              {reviewing ? "Reviewing Repo..." : "Run AI Repo Review"}
            </button>
          </form>

          {reviewError && (
            <p className="text-xs text-rose-400">{reviewError}</p>
          )}

          {reviewMd && (
            <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-4">
              <p className="mb-2 font-mono text-[11px] text-emerald-400">
                STAFF-ENGINEER REPOSITORY REVIEW
              </p>
              <RichMarkdown content={reviewMd} />
            </div>
          )}
        </section>
      )}

      {/* Production Scaling Reference */}
      <section className="space-y-2 border-l-2 border-zinc-600 pl-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-white">
          {unlockedReference ? (
            <>
              <Unlock className="h-3.5 w-3.5 text-[#A9DFD8]" />
              Production Scaling Note
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-zinc-500" />
              Production Scaling Note (Locked)
            </>
          )}
        </div>

        {unlockedReference ? (
          <p className="text-xs leading-relaxed text-zinc-300">
            {renderInlineMarkdown(referenceMd)}
          </p>
        ) : (
          <p className="text-xs text-[#87888C]">
            Pass the runner tests or complete the requirements checklist to
            unlock how this component scales in production.
          </p>
        )}

        {isRunnerSolved && (
          <p className="inline-flex items-center gap-1 pt-1 font-mono text-[11px] text-[#A9DFD8]">
            <Check className="h-3.5 w-3.5" />
            Hidden test suite passed
          </p>
        )}
      </section>
    </div>
  );
}
