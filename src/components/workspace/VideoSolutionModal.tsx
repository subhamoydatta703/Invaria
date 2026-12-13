"use client";

import { memo, useEffect, useMemo, useState } from "react";
import {
  Check,
  ExternalLink,
  Link2,
  Loader2,
  Pencil,
  RotateCcw,
  Video,
  X,
} from "lucide-react";
import {
  buildYouTubeEmbedUrl,
  buildYouTubeSearchUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
  getCuratedVideoForProblem,
} from "@/lib/youtube";

interface VideoSolutionModalProps {
  open: boolean;
  onClose: () => void;
  problemSlug: string;
  problemTitle: string;
  leetcodeNumber: number | null;
  customVideoUrl: string | null;
  onCustomVideoSaved: (nextUrl: string | null) => void;
}

export const VideoSolutionModal = memo(function VideoSolutionModal({
  open,
  onClose,
  problemSlug,
  problemTitle,
  leetcodeNumber,
  customVideoUrl,
  onCustomVideoSaved,
}: VideoSolutionModalProps) {
  const curated = getCuratedVideoForProblem(problemSlug);
  const customVideoId = extractYouTubeVideoId(customVideoUrl);
  const activeVideoId = customVideoId ?? curated?.videoId ?? null;
  const isUsingCustom = Boolean(customVideoId);

  const embedUrl = useMemo(
    () => (activeVideoId ? buildYouTubeEmbedUrl(activeVideoId) : null),
    [activeVideoId]
  );

  const directYouTubeUrl = activeVideoId
    ? buildYouTubeWatchUrl(activeVideoId)
    : buildYouTubeSearchUrl(problemTitle, leetcodeNumber);

  const [editing, setEditing] = useState(false);
  const [urlInput, setUrlInput] = useState(customVideoUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);

  useEffect(() => {
    setUrlInput(customVideoUrl ?? "");
  }, [customVideoUrl]);

  useEffect(() => {
    setEmbedFailed(false);
  }, [activeVideoId, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSaveCustomUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    const parsedId = extractYouTubeVideoId(trimmed);
    if (!parsedId) {
      setError(
        "Please paste a valid YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)."
      );
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug,
          customVideoUrl: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not save custom video link.");
      }

      const normalized = buildYouTubeWatchUrl(parsedId);
      onCustomVideoSaved(normalized);
      setUrlInput(normalized);
      setEditing(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save video link."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug,
          customVideoUrl: null,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not reset video link.");
      }
      onCustomVideoSaved(null);
      setUrlInput("");
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset link.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Video solution for ${problemTitle}`}
    >
      <div
        className="isolate w-full max-w-4xl overflow-hidden rounded-2xl border border-[#2C2D3A] bg-[#21222D] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C2D3A] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Video className="h-4 w-4 shrink-0 text-[#A9DFD8]" />
              <h2 className="truncate text-sm font-semibold text-white">
                {leetcodeNumber ? `${leetcodeNumber}. ` : ""}
                {problemTitle} — Video Solution
              </h2>
              {isUsingCustom ? (
                <span className="rounded-md border border-[#20AEF3]/35 bg-[#20AEF3]/15 px-2 py-0.5 text-[10px] font-medium text-[#20AEF3]">
                  Your Custom Link
                </span>
              ) : curated ? (
                <span className="rounded-md border border-[#A9DFD8]/35 bg-[#A9DFD8]/15 px-2 py-0.5 text-[10px] font-medium text-[#A9DFD8]">
                  {curated.channel}
                </span>
              ) : null}
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                  <Check className="h-3 w-3" />
                  Saved
                </span>
              )}
            </div>
            {!isUsingCustom && curated?.title && (
              <p className="mt-0.5 truncate text-[11px] text-[#87888C]">
                {curated.title}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setEditing((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/50 hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5 text-[#A9DFD8]" />
              {editing ? "Close Editor" : "Change Video"}
            </button>

            <a
              href={directYouTubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3 py-1.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
            >
              Go to YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video modal"
              className="rounded-lg border border-[#2C2D3A] p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Per-User Custom Link Editor */}
        {(editing || !activeVideoId) && (
          <form
            onSubmit={handleSaveCustomUrl}
            className="space-y-2.5 border-b border-[#2C2D3A] bg-[#171821]/70 px-5 py-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                <Link2 className="h-3.5 w-3.5 text-[#A9DFD8]" />
                Your Personal YouTube Link for This Problem
              </label>
              <span className="text-[11px] text-[#87888C]">
                Saved only to your account — does not affect other users.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste any YouTube URL (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
                className="min-w-0 flex-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-[#A9DFD8]/60"
              />

              <button
                type="submit"
                disabled={saving || !urlInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save My Link"
                )}
              </button>

              {isUsingCustom && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleResetToDefault}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800 hover:text-white disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Default
                </button>
              )}
            </div>

            {error && (
              <p className="text-xs text-rose-400">{error}</p>
            )}
          </form>
        )}

        {/* Video Player Container */}
        <div className="bg-[#171821] p-4">
          {embedUrl && !embedFailed ? (
            <div className="rounded-xl border border-[#2C2D3A] bg-black [transform:translateZ(0)]">
              <div className="relative aspect-video w-full">
                <iframe
                  key={activeVideoId}
                  src={embedUrl}
                  title={`${problemTitle} YouTube Video Solution`}
                  className="absolute inset-0 h-full w-full rounded-[11px] border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  onError={() => setEmbedFailed(true)}
                />
              </div>
            </div>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D]/60 p-6 text-center">
              <Video className="h-8 w-8 text-[#A9DFD8]" />
              <h3 className="mt-3 text-sm font-semibold text-white">
                {embedFailed
                  ? "This video cannot be embedded here"
                  : "No default video linked yet for this problem"}
              </h3>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#87888C]">
                {embedFailed
                  ? "The creator may have disabled external embeds. Watch it directly on YouTube or paste a different YouTube link above."
                  : "Open the video directly on YouTube below, or paste your preferred creator's YouTube link above to embed it right here for your account."}
              </p>
              <a
                href={directYouTubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                Go to YouTube
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {/* Always-visible Direct YouTube Fallback Strip inside the Video Container */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#87888C]">
            <span>
              Prefer another creator or having playback trouble? Watch directly on YouTube or customize your personal link above.
            </span>
            <a
              href={directYouTubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-medium text-[#A9DFD8] hover:underline"
            >
              Open video on YouTube
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
});
