"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Lightbulb,
  Link2,
  Loader2,
  Lock,
  PlayCircle,
  RotateCcw,
  Unlock,
  XCircle,
} from "lucide-react";
import { buildLectureYouTubeSearchUrl } from "@/lib/design-resources";
import {
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
} from "@/lib/youtube";
import type {
  DesignExercisePayload,
  DesignLessonResources,
} from "@/types/design";
import { MermaidDiagram } from "./MermaidDiagram";
import { renderInlineMarkdown, RichMarkdown } from "./RichMarkdown";

interface DesignModuleWorkspaceProps {
  module: {
    slug: string;
    code: string;
    name: string;
    description: string;
    coreTradeoff: string;
    invariaNote: string;
    linkedLldSlug: string | null;
  };
  lesson: {
    slug: string;
    title: string;
    contentMd: string;
    diagramMermaid: string | null;
    completed: boolean;
    customVideoUrl: string | null;
  } | null;
  exercise: {
    slug: string;
    title: string;
    kind: string;
    promptMd: string;
    payload: DesignExercisePayload;
    passed: boolean;
    unlockedReferenceMd: string | null;
  } | null;
  resources: DesignLessonResources;
  prevModule: { slug: string; code: string; name: string } | null;
  nextModule: { slug: string; code: string; name: string } | null;
}

export function DesignModuleWorkspace({
  module: mod,
  lesson,
  exercise,
  resources,
  prevModule,
  nextModule,
}: DesignModuleWorkspaceProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"lesson" | "practice">("lesson");

  // Lesson state
  const [lessonDone, setLessonDone] = useState(lesson?.completed ?? false);
  const [savingDone, setSavingDone] = useState(false);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(
    lesson?.customVideoUrl ?? null
  );
  const [activeLectureIdx, setActiveLectureIdx] = useState(0);
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [urlInput, setUrlInput] = useState(lesson?.customVideoUrl ?? "");
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  // Practice state
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [numericEstimate, setNumericEstimate] = useState("");
  const [justification, setJustification] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [exerciseResult, setExerciseResult] = useState<{
    passed: boolean;
    feedback: string;
    referenceMd: string;
  } | null>(
    exercise?.unlockedReferenceMd
      ? {
          passed: exercise.passed,
          feedback: exercise.passed
            ? "Completed — you can review the breakdown or retry anytime."
            : "Previously attempted — review the breakdown or retry.",
          referenceMd: exercise.unlockedReferenceMd,
        }
      : null
  );

  const customVideoId = extractYouTubeVideoId(customVideoUrl);
  const activeCuratedVideo =
    resources.videos[activeLectureIdx] ?? resources.videos[0] ?? null;
  const embeddedVideoId = customVideoId ?? activeCuratedVideo?.videoId ?? null;
  const directWatchUrl = embeddedVideoId
    ? buildYouTubeWatchUrl(embeddedVideoId)
    : activeCuratedVideo
      ? buildLectureYouTubeSearchUrl(activeCuratedVideo.searchQuery)
      : null;

  const toggleLessonDone = async () => {
    if (!lesson) return;
    const next = !lessonDone;
    setLessonDone(next);
    setSavingDone(true);
    try {
      await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug: lesson.slug, completed: next }),
      });
      router.refresh();
    } finally {
      setSavingDone(false);
    }
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson) return;
    const trimmed = urlInput.trim();
    const id = extractYouTubeVideoId(trimmed);
    if (!id) {
      setVideoError("Paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).");
      return;
    }
    setVideoError(null);
    setSavingVideo(true);
    try {
      const res = await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug: lesson.slug, customVideoUrl: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save video.");
      const normalized = buildYouTubeWatchUrl(id);
      setCustomVideoUrl(normalized);
      setUrlInput(normalized);
      setShowVideoInput(false);
      router.refresh();
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSavingVideo(false);
    }
  };

  const handleClearVideo = async () => {
    if (!lesson) return;
    setSavingVideo(true);
    try {
      await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug: lesson.slug, customVideoUrl: null }),
      });
      setCustomVideoUrl(null);
      setUrlInput("");
      router.refresh();
    } finally {
      setSavingVideo(false);
    }
  };

  const handleExerciseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exercise) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/design/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseSlug: exercise.slug,
          selectedOptionId: selectedOptionId || undefined,
          numericEstimate:
            exercise.payload.kind === "estimate" && numericEstimate.trim() !== ""
              ? Number(numericEstimate)
              : undefined,
          justification:
            exercise.payload.kind === "scenario" ? justification : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed.");
      setExerciseResult({
        passed: Boolean(data.passed),
        feedback: data.feedback,
        referenceMd: data.referenceMd,
      });
      if (data.passed) {
        setLessonDone(true);
      }
      router.refresh();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header matching /patterns/[slug] */}
      <div>
        <Link
          href="/design"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to System Design
        </Link>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-400 uppercase">
            {mod.code} · Fundamentals
          </span>
        </div>

        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
          {mod.name}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">{mod.description}</p>
      </div>

      {/* 2-Column Core Trade-Off + Real-World Invaria — matches /patterns/[slug] */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <Lightbulb className="h-4 w-4" />
            Core Trade-Off (The Invariant)
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-300">
            {mod.coreTradeoff}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
            <Compass className="h-4 w-4 text-sky-400" />
            Real-World Example (In Invaria)
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {renderInlineMarkdown(mod.invariaNote)}
          </p>
        </div>
      </div>

      {/* Clean Tabs: Playbook & Code | Practice Check */}
      <div className="flex items-center justify-between border-b border-[#2C2D3A]">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setTab("lesson")}
            className={`relative pb-3 text-xs font-semibold transition ${
              tab === "lesson"
                ? "text-white"
                : "text-[#87888C] hover:text-zinc-200"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              Playbook, Code &amp; Resources
              {lessonDone && <Check className="h-3.5 w-3.5 text-emerald-400" />}
            </span>
            {tab === "lesson" && (
              <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-emerald-400" />
            )}
          </button>

          {exercise && (
            <button
              type="button"
              onClick={() => setTab("practice")}
              className={`relative pb-3 text-xs font-semibold transition ${
                tab === "practice"
                  ? "text-white"
                  : "text-[#87888C] hover:text-zinc-200"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                Practice Check
                {exerciseResult?.passed && (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                )}
              </span>
              {tab === "practice" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-emerald-400" />
              )}
            </button>
          )}
        </div>

        {mod.linkedLldSlug && (
          <Link
            href={`/problems/${mod.linkedLldSlug}`}
            className="hidden items-center gap-1.5 pb-3 text-xs font-medium text-emerald-400 hover:underline sm:inline-flex"
          >
            <Code2 className="h-3.5 w-3.5" />
            Code Matching LLD Problem
          </Link>
        )}
      </div>

      {/* TAB 1: LEARN, PLAYBOOK & CODE */}
      {tab === "lesson" && lesson && (
        <div className="space-y-6">
          {/* 1. Embedded Curated Video Lecture FIRST */}
          <section className="space-y-4 rounded-2xl bg-[#21222D] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  1. Watch · Curated Free Video Lectures
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {customVideoId
                    ? "Playing your pinned personal video"
                    : activeCuratedVideo
                      ? `${activeCuratedVideo.channel} · ${activeCuratedVideo.title}`
                      : "Watch curated free lectures below"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {directWatchUrl && (
                  <a
                    href={directWatchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#A9DFD8] px-2.5 py-1 text-xs font-semibold text-[#171821] transition hover:opacity-90"
                  >
                    Go to YouTube
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setShowVideoInput((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 hover:text-white"
                >
                  <Link2 className="h-3 w-3" />
                  {customVideoUrl ? "Edit Link" : "Use My Video"}
                </button>
              </div>
            </div>

            {resources.videos.length > 1 && !customVideoId && (
              <div className="flex flex-wrap items-center gap-2">
                {resources.videos.map((v, idx) => (
                  <button
                    key={v.videoId || v.title}
                    type="button"
                    onClick={() => setActiveLectureIdx(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      activeLectureIdx === idx
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                        : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                    }`}
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Lecture {idx + 1}: {v.channel}
                  </button>
                ))}
              </div>
            )}

            {embeddedVideoId && (
              <div className="rounded-xl border border-[#2C2D3A] bg-black [transform:translateZ(0)]">
                <div className="relative aspect-video w-full">
                  <iframe
                    key={embeddedVideoId}
                    src={buildYouTubeEmbedUrl(embeddedVideoId)}
                    title={
                      activeCuratedVideo?.title ||
                      `${lesson.title} — Video Lecture`
                    }
                    className="absolute inset-0 h-full w-full rounded-[11px] border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {showVideoInput && (
              <form
                onSubmit={handleSaveVideo}
                className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste YouTube URL (private to your account)..."
                    className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-[#171821] px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={savingVideo || !urlInput.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3 py-1.5 text-xs font-semibold text-[#171821] disabled:opacity-50"
                  >
                    {savingVideo && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    Save
                  </button>
                  {customVideoUrl && (
                    <button
                      type="button"
                      disabled={savingVideo}
                      onClick={handleClearVideo}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Default
                    </button>
                  )}
                </div>
                {videoError && (
                  <p className="text-xs text-rose-400">{videoError}</p>
                )}
              </form>
            )}
          </section>

          {/* 2. Architecture Diagram */}
          {lesson.diagramMermaid && (
            <MermaidDiagram
              chart={lesson.diagramMermaid}
              caption={lesson.title}
            />
          )}

          {/* 3. Concept Deep-Dive -> Real Problems & Fixes -> Project Code */}
          <div className="rounded-2xl bg-[#21222D] p-5 sm:p-6">
            <RichMarkdown content={lesson.contentMd} />
          </div>

          {/* 4. Free Authoritative Reading & Official Docs */}
          {resources.reading.length > 0 && (
            <section className="rounded-2xl bg-[#21222D] p-5">
              <p className="mb-3 text-sm font-semibold text-white">
                Further Reading · Engineering Blogs &amp; Official Docs
              </p>
              <div className="divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/80 bg-zinc-950/60">
                {resources.reading.map((r) => (
                  <a
                    key={r.url}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs transition hover:bg-zinc-900/80"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:text-emerald-400" />
                      <span className="truncate font-medium text-zinc-200 group-hover:text-white">
                        {r.title}
                      </span>
                      <span className="hidden shrink-0 text-zinc-500 sm:inline">
                        · {r.source}
                      </span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:text-emerald-400" />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Bottom Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={savingDone}
              onClick={toggleLessonDone}
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                lessonDone
                  ? "border-[#A9DFD8]/40 bg-[#A9DFD8]/10 text-[#A9DFD8]"
                  : "border-[#2C2D3A] bg-transparent text-zinc-300 hover:border-zinc-500 hover:text-white"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {lessonDone ? "Completed" : "Mark as Read"}
            </button>

            {exercise && (
              <button
                type="button"
                onClick={() => setTab("practice")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                Continue to Practice Check
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRACTICE CHECK */}
      {tab === "practice" && exercise && (
        <div className="space-y-6">
          <div>
            <h2 className="text-base font-semibold text-white">
              {exercise.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
              {exercise.promptMd}
            </p>
          </div>

          <form onSubmit={handleExerciseSubmit} className="space-y-5">
            <p className="text-xs font-semibold text-white">
              {exercise.payload.kind === "hld"
                ? "Complete the 9-section HLD template in the HLD Workspace."
                : exercise.payload.question}
            </p>

            {(exercise.payload.kind === "concept" ||
              exercise.payload.kind === "scenario") && (
              <div className="divide-y divide-[#2C2D3A]/80 rounded-xl border border-[#2C2D3A] bg-[#21222D]/40">
                {exercise.payload.options.map((opt) => {
                  const checked = selectedOptionId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-start gap-3 px-4 py-3 text-xs transition first:rounded-t-xl last:rounded-b-xl ${
                        checked
                          ? "bg-[#21222D] text-white"
                          : "text-zinc-300 hover:bg-[#21222D]/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name="module-option"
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

            {exercise.payload.kind === "estimate" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={numericEstimate}
                    onChange={(e) => setNumericEstimate(e.target.value)}
                    placeholder="Enter your estimate"
                    className="w-52 rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3 py-2 font-mono text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]"
                  />
                  <span className="font-mono text-xs text-[#87888C]">
                    {exercise.payload.unit}
                  </span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#87888C] hover:text-[#A9DFD8]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {showHint ? "Hide formula hint" : "Show formula hint"}
                  </button>
                  {showHint && (
                    <p className="mt-2 border-l-2 border-zinc-600 pl-3 text-xs text-zinc-300">
                      {exercise.payload.hintFormula}
                    </p>
                  )}
                </div>
              </div>
            )}

            {exercise.payload.kind === "scenario" && (
              <div className="space-y-1.5">
                <label className="block text-xs text-[#87888C]">
                  Briefly justify your trade-off (required to unlock reference):
                </label>
                <textarea
                  rows={3}
                  value={justification}
                  onChange={(e) => setJustification(e.target.value)}
                  placeholder="Why this option, and what trade-off are you accepting?"
                  className="w-full rounded-lg border border-[#2C2D3A] bg-[#21222D] p-3 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]"
                />
              </div>
            )}

            {submitError && (
              <p className="text-xs text-rose-400">{submitError}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#87888C]">
                {exerciseResult ? (
                  <>
                    <Unlock className="h-3.5 w-3.5 text-[#A9DFD8]" />
                    Reference unlocked
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-zinc-500" />
                    Submit to unlock reference breakdown
                  </>
                )}
              </span>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Check Answer
              </button>
            </div>
          </form>

          {exerciseResult && (
            <div className="space-y-3 border-t border-[#2C2D3A] pt-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                {exerciseResult.passed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#A9DFD8]" />
                    Correct
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-amber-400" />
                    Review &amp; Try Again
                  </>
                )}
              </div>
              <p className="text-xs leading-relaxed text-zinc-300">
                {exerciseResult.feedback}
              </p>
              <div className="border-l-2 border-[#A9DFD8] pl-4 text-xs leading-relaxed text-zinc-300">
                <p className="mb-1 font-mono text-[10px] font-medium tracking-wider text-[#87888C] uppercase">
                  Reference Breakdown
                </p>
                <p>{renderInlineMarkdown(exerciseResult.referenceMd)}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Prev / Next Module Footer */}
      <footer className="flex items-center justify-between border-t border-[#2C2D3A] pt-6 text-xs">
        {prevModule ? (
          <Link
            href={`/design/${prevModule.slug}`}
            className="text-[#87888C] hover:text-white"
          >
            ← {prevModule.code} · {prevModule.name}
          </Link>
        ) : (
          <span />
        )}
        {nextModule && (
          <Link
            href={`/design/${nextModule.slug}`}
            className="inline-flex items-center gap-1 font-medium text-[#A9DFD8] hover:underline"
          >
            {nextModule.code} · {nextModule.name}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </footer>
    </div>
  );
}
