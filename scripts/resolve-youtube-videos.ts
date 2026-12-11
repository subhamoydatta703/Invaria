import fs from "node:fs";
import path from "node:path";
import { CATALOG_PART_1 } from "../prisma/seed-catalog-1";
import { CATALOG_PART_2 } from "../prisma/seed-catalog-2";
import { CATALOG_PART_3 } from "../prisma/seed-catalog-3";
import { CATALOG_PART_4 } from "../prisma/seed-catalog-4";
import { CATALOG_PART_5 } from "../prisma/seed-catalog-5";
import { CATALOG_PART_6 } from "../prisma/seed-catalog-6";

interface VideoEntry {
  videoId: string;
  title: string;
  channel: string;
}

const OUTPUT_PATH = path.resolve(process.cwd(), "src/data/problem-videos.json");

const PREFERRED_CHANNELS: Array<{ match: RegExp; weight: number }> = [
  { match: /take\s*u\s*forward|striver/i, weight: 100 },
  { match: /nikhil\s*lohia|study\s*algorithms/i, weight: 95 },
  { match: /neetcode/i, weight: 80 },
  { match: /codestorywithmik/i, weight: 75 },
  { match: /greg\s*hogg/i, weight: 70 },
  { match: /tech\s*dose|knowledge\s*center|kevin\s*naughton/i, weight: 60 },
];

function scoreCandidate(
  videoTitle: string,
  channel: string,
  problemTitle: string,
  lcNumber: number
): number {
  const tLower = videoTitle.toLowerCase();
  const pLower = problemTitle.toLowerCase();
  const words = pLower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const matchedWords = words.filter((w) => tLower.includes(w)).length;
  const hasLcNumber = new RegExp(`\\b${lcNumber}\\b`).test(videoTitle);

  // Reject clearly unrelated videos
  if (!hasLcNumber && words.length > 0 && matchedWords / words.length < 0.5) {
    return -1;
  }

  let score = matchedWords * 10 + (hasLcNumber ? 35 : 0);
  for (const pref of PREFERRED_CHANNELS) {
    if (pref.match.test(channel)) {
      score += pref.weight;
      break;
    }
  }
  return score;
}

async function verifyEmbeddable(videoId: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}&format=json`,
      { signal: AbortSignal.timeout(8000) }
    );
    return res.ok;
  } catch {
    return false;
  }
}

async function searchYouTubeHtml(query: string): Promise<VideoEntry[]> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) return [];

  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!match) return [];

  const results: VideoEntry[] = [];
  try {
    const data = JSON.parse(match[1]) as Record<string, unknown>;
    const stack: unknown[] = [data];
    while (stack.length > 0 && results.length < 15) {
      const node = stack.pop();
      if (!node || typeof node !== "object") continue;
      if (Array.isArray(node)) {
        for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
        continue;
      }
      const obj = node as Record<string, unknown>;
      if (obj.videoRenderer && typeof obj.videoRenderer === "object") {
        const vr = obj.videoRenderer as {
          videoId?: string;
          title?: { runs?: Array<{ text?: string }> };
          ownerText?: { runs?: Array<{ text?: string }> };
        };
        const videoId = vr.videoId;
        const title = vr.title?.runs?.map((r) => r.text ?? "").join("").trim();
        const channel = vr.ownerText?.runs?.map((r) => r.text ?? "").join("").trim();
        if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) && title && channel) {
          results.push({ videoId, title, channel });
        }
        continue;
      }
      for (const val of Object.values(obj)) {
        if (val && typeof val === "object") stack.push(val);
      }
    }
  } catch {
    return [];
  }
  return results;
}

async function resolveProblemVideo(
  title: string,
  lcNumber: number
): Promise<VideoEntry | null> {
  const queries = [
    `LeetCode ${lcNumber} ${title} Striver take U forward`,
    `LeetCode ${lcNumber} ${title} Nikhil Lohia`,
    `LeetCode ${lcNumber} ${title} NeetCode`,
  ];

  const seen = new Map<string, { entry: VideoEntry; score: number }>();

  for (const q of queries) {
    const candidates = await searchYouTubeHtml(q);
    for (const c of candidates) {
      const score = scoreCandidate(c.title, c.channel, title, lcNumber);
      if (score < 0) continue;
      const existing = seen.get(c.videoId);
      if (!existing || score > existing.score) {
        seen.set(c.videoId, { entry: c, score });
      }
    }
    // Early exit if we already found a strong Striver or Nikhil Lohia match
    const bestSoFar = Array.from(seen.values()).sort((a, b) => b.score - a.score)[0];
    if (bestSoFar && bestSoFar.score >= 120) {
      if (await verifyEmbeddable(bestSoFar.entry.videoId)) {
        return bestSoFar.entry;
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  const ranked = Array.from(seen.values()).sort((a, b) => b.score - a.score);
  for (const item of ranked.slice(0, 5)) {
    if (await verifyEmbeddable(item.entry.videoId)) {
      return item.entry;
    }
  }

  return null;
}

async function main() {
  const allProblems = [
    ...CATALOG_PART_1,
    ...CATALOG_PART_2,
    ...CATALOG_PART_3,
    ...CATALOG_PART_4,
    ...CATALOG_PART_5,
    ...CATALOG_PART_6,
  ];

  let existing: Record<string, VideoEntry> = {};
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      existing = JSON.parse(fs.readFileSync(OUTPUT_PATH, "utf8")) as Record<
        string,
        VideoEntry
      >;
    } catch {
      existing = {};
    }
  }

  console.log(
    `Resolving verified YouTube videos for ${allProblems.length} problems (${Object.keys(existing).length} already cached)...`
  );

  let resolvedCount = 0;
  let missingCount = 0;

  for (let i = 0; i < allProblems.length; i++) {
    const prob = allProblems[i];
    if (existing[prob.slug]?.videoId) {
      resolvedCount++;
      continue;
    }

    const found = await resolveProblemVideo(prob.title, prob.leetcodeNumber);
    if (found) {
      existing[prob.slug] = found;
      resolvedCount++;
      console.log(
        `[${i + 1}/${allProblems.length}] OK  LC ${prob.leetcodeNumber} ${prob.title} -> ${found.channel} (${found.videoId})`
      );
    } else {
      missingCount++;
      console.log(
        `[${i + 1}/${allProblems.length}] --  LC ${prob.leetcodeNumber} ${prob.title} (not found)`
      );
    }

    // Save incrementally every 5 problems so progress is never lost
    if ((i + 1) % 5 === 0 || i === allProblems.length - 1) {
      const sorted: Record<string, VideoEntry> = {};
      for (const key of Object.keys(existing).sort()) {
        sorted[key] = existing[key];
      }
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + "\n", "utf8");
    }
  }

  console.log(
    `\nDone! Resolved: ${resolvedCount}/${allProblems.length}, Missing: ${missingCount}. Saved to src/data/problem-videos.json.`
  );
}

main().catch((err) => {
  console.error("Resolver failed:", err);
  process.exit(1);
});
