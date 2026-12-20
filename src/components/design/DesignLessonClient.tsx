"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Link2,
  Loader2,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { buildLectureYouTubeSearchUrl } from "@/lib/design-resources";
import {
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
} from "@/lib/youtube";
import type { DesignLessonResources } from "@/types/design";
import { MermaidDiagram } from "./MermaidDiagram";

interface DesignLessonClientProps {
  lessonSlug: string;
  lessonTitle: string;
  contentMd: string;
  diagramMermaid: string | null;
  invariaNote: string;
  resources: DesignLessonResources;
  initialCompleted: boolean;
  initialCustomVideoUrl: string | null;
  nextExercise: { slug: string; title: string; kind: string } | null;
  linkedLldSlug: string | null;
}

function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((tok, i) => {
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

function LessonMarkdown({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/);
  return (
    <div className="space-y-4 text-sm leading-relaxed text-zinc-300">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (trimmed.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="pt-2 text-base font-bold tracking-tight text-white"
            >
              {trimmed.slice(4)}
            </h3>
          );
        }
        const lines = trimmed.split("\n");
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul key={idx} className="list-disc space-y-2 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
          return (
            <ol key={idx} className="list-decimal space-y-2 pl-5">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().replace(/^\d+\.\s/, ""))}</li>
              ))}
            </ol>
          );
        }
        return <p key={idx}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

export function DesignLessonClient({
  lessonSlug,
  lessonTitle,
  contentMd,
  diagramMermaid,
  invariaNote,
  resources,
  initialCompleted,
  initialCustomVideoUrl,
  nextExercise,
  linkedLldSlug,
}: DesignLessonClientProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [savingDone, setSavingDone] = useState(false);

  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(
    initialCustomVideoUrl
  );
  const [urlInput, setUrlInput] = useState(initialCustomVideoUrl ?? "");
  const [savingVideo, setSavingVideo] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);

  const embeddedVideoId = extractYouTubeVideoId(customVideoUrl);

  const toggleCompleted = async () => {
    const next = !completed;
    setCompleted(next);
    setSavingDone(true);
    try {
      await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug, completed: next }),
      });
      router.refresh();
    } finally {
      setSavingDone(false);
    }
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    const id = extractYouTubeVideoId(trimmed);
    if (!id) {
      setVideoError(
        "Paste a valid YouTube URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)."
      );
      return;
    }
    setVideoError(null);
    setSavingVideo(true);
    try {
      const res = await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug, customVideoUrl: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save link.");
      const normalized = buildYouTubeWatchUrl(id);
      setCustomVideoUrl(normalized);
      setUrlInput(normalized);
      router.refresh();
    } catch (err) {
      setVideoError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSavingVideo(false);
    }
  };

  const handleClearVideo = async () => {
    setSavingVideo(true);
    setVideoError(null);
    try {
      await fetch("/api/design/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonSlug, customVideoUrl: null }),
      });
      setCustomVideoUrl(null);
      setUrlInput("");
      router.refresh();
    } finally {
      setSavingVideo(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Architecture Diagram */}
      {diagramMermaid && (
        <MermaidDiagram chart={diagramMermaid} caption={lessonTitle} />
      )}

      {/* Structured Lesson Notes */}
      <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-6">
        <LessonMarkdown content={contentMd} />

        {invariaNote && (
          <div className="mt-6 rounded-xl border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 p-4">
            <p className="font-mono text-[10px] font-semibold tracking-wider text-[#A9DFD8] uppercase">
              In Invaria · Real-World Case Study
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
              {renderInline(invariaNote)}
            </p>
          </div>
        )}
      </div>

      {/* Curated Free Videos + Personal Embed */}
      <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PlayCircle className="h-4 w-4 text-[#A9DFD8]" />
            <h2 className="text-sm font-semibold text-white">
              Free Video Lectures &amp; Personal Embed
            </h2>
          </div>
          <span className="text-[11px] text-[#87888C]">
            Curated free channels · paste any YouTube URL to embed it for your account
          </span>
        </div>

        {embeddedVideoId && (
          <div className="rounded-xl border border-[#2C2D3A] bg-black [transform:translateZ(0)]">
            <div className="relative aspect-video w-full">
              <iframe
                key={embeddedVideoId}
                src={buildYouTubeEmbedUrl(embeddedVideoId)}
                title={`${lessonTitle} — Personal Video Lecture`}
                className="absolute inset-0 h-full w-full rounded-[11px] border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        )}

        {resources.videos.length > 0 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {resources.videos.map((v) => (
              <a
                key={v.title}
                href={
                  v.videoId
                    ? buildYouTubeWatchUrl(v.videoId)
                    : buildLectureYouTubeSearchUrl(v.searchQuery)
                }
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#2C2D3A] bg-[#171821] p-3 transition hover:border-[#A9DFD8]/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-100 group-hover:text-[#A9DFD8]">
                    {v.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#87888C]">
                    {v.channel} · YouTube
                  </p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#87888C] group-hover:text-[#A9DFD8]" />
              </a>
            ))}
          </div>
        )}

        <form onSubmit={handleSaveVideo} className="space-y-2 pt-1">
          <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Link2 className="h-3.5 w-3.5 text-[#A9DFD8]" />
            Pin your preferred YouTube lecture here (private to your account)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="min-w-0 flex-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]/60"
            />
            <button
              type="submit"
              disabled={savingVideo || !urlInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3.5 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90 disabled:opacity-50"
            >
              {savingVideo && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Embed Video
            </button>
            {customVideoUrl && (
              <button
                type="button"
                disabled={savingVideo}
                onClick={handleClearVideo}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs text-zinc-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          {videoError && <p className="text-xs text-rose-400">{videoError}</p>}
        </form>
      </div>

      {/* Curated Free Reading / Blogs / Docs */}
      {resources.reading.length > 0 && (
        <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#20AEF3]" />
            <h2 className="text-sm font-semibold text-white">
              Free Reading, Docs &amp; Engineering Blogs
            </h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {resources.reading.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#2C2D3A] bg-[#171821] p-3 transition hover:border-[#20AEF3]/50"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-100 group-hover:text-[#20AEF3]">
                    {r.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#87888C]">{r.source}</p>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#87888C] group-hover:text-[#20AEF3]" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-4">
        <button
          type="button"
          disabled={savingDone}
          onClick={toggleCompleted}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
            completed
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border-[#2C2D3A] bg-[#171821] text-zinc-200 hover:border-[#A9DFD8]/50"
          }`}
        >
          {completed ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          ) : (
            <Circle className="h-4 w-4 text-zinc-500" />
          )}
          {completed ? "Lesson Completed" : "Mark Lesson Complete"}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {linkedLldSlug && (
            <Link
              href={`/problems/${linkedLldSlug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C2D3A] bg-[#171821] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/50 hover:text-white"
            >
              Code Matching LLD Problem
              <ArrowRight className="h-3.5 w-3.5 text-[#A9DFD8]" />
            </Link>
          )}
          {nextExercise && (
            <Link
              href={`/design/practice/${nextExercise.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Next: Practice ({nextExercise.kind})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
