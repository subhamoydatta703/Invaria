import curatedVideosRaw from "@/data/problem-videos.json";

export interface CuratedVideoEntry {
  videoId: string;
  title: string;
  channel: string;
}

const curatedVideos = curatedVideosRaw as Record<string, CuratedVideoEntry>;

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

/**
 * Strictly extracts a valid 11-character YouTube video ID from a YouTube URL.
 * Returns null for any non-YouTube URL or malformed ID (prevents arbitrary iframe injection).
 */
export function extractYouTubeVideoId(rawUrl: string | null | undefined): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Allow pasting a raw 11-char video ID directly too
  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  // youtu.be/<id>
  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    return YOUTUBE_ID_REGEX.test(id) ? id : null;
  }

  // youtube.com/watch?v=<id>
  const vParam = parsed.searchParams.get("v");
  if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
    return vParam;
  }

  // youtube.com/embed/<id> or /shorts/<id> or /live/<id>
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (
    segments.length >= 2 &&
    (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live")
  ) {
    const id = segments[1];
    return YOUTUBE_ID_REGEX.test(id) ? id : null;
  }

  return null;
}

export function buildYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}

export function buildYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1`;
}

export function buildYouTubeSearchUrl(
  title: string,
  leetcodeNumber?: number | null
): string {
  const query = leetcodeNumber
    ? `LeetCode ${leetcodeNumber} ${title} Striver OR Nikhil Lohia`
    : `${title} LeetCode solution`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function getCuratedVideoForProblem(
  slug: string
): CuratedVideoEntry | null {
  const entry = curatedVideos[slug];
  if (!entry || !YOUTUBE_ID_REGEX.test(entry.videoId)) {
    return null;
  }
  return entry;
}
