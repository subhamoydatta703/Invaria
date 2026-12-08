"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Link2,
  Loader2,
  Sparkles,
} from "lucide-react";

interface PatternOption {
  slug: string;
  name: string;
}

const SAMPLE_LINKS = [
  {
    label: "Subarray Sum Equals K (LeetCode)",
    url: "https://leetcode.com/problems/subarray-sum-equals-k/",
  },
  {
    label: "Product of Array Except Self (LeetCode)",
    url: "https://leetcode.com/problems/product-of-array-except-self/",
  },
  {
    label: "3Sum (NeetCode)",
    url: "https://neetcode.io/problems/three-integer-sum",
  },
];

export function NewProblemForm({ patterns }: { patterns: PatternOption[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [patternSlug, setPatternSlug] = useState("auto");
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || importing) return;

    setError(null);
    setStatusMessage(
      "Analyzing problem, generating progressive hints, starter templates, and test suite..."
    );
    setImporting(true);

    try {
      const res = await fetch("/api/problems/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          patternSlug,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not import problem.");
      }

      if (data.alreadyExists) {
        setStatusMessage(
          `"${data.problem.title}" is already in your library — opening workspace...`
        );
      } else {
        setStatusMessage(
          `Imported "${data.problem.title}" into ${data.problem.patternName} — opening workspace...`
        );
      }

      router.push(`/problems/${data.problem.slug}`);
    } catch (err) {
      setStatusMessage(null);
      setError(
        err instanceof Error ? err.message : "Failed to import problem."
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <form onSubmit={handleImport} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {statusMessage && !error && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {importing ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-200">
            LeetCode or NeetCode Problem URL
          </label>
          <div className="relative">
            <Link2 className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://leetcode.com/problems/subarray-sum-equals-k/"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2.5 pr-3 pl-10 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-emerald-500"
            />
          </div>
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Supports <span className="font-mono text-zinc-400">leetcode.com/problems/...</span> and{" "}
            <span className="font-mono text-zinc-400">neetcode.io/problems/...</span> links.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-zinc-200">
            Pattern Category
          </label>
          <select
            value={patternSlug}
            onChange={(e) => setPatternSlug(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-emerald-500"
          >
            <option value="auto">Auto-detect best DSA pattern (Recommended)</option>
            {patterns.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* What gets generated automatically */}
      <div className="rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-4">
        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
          <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
          Handled automatically by Invaria
        </div>
        <div className="mt-2.5 grid gap-2 text-xs text-zinc-400 sm:grid-cols-2">
          <div>• Clean problem summary, examples & constraints</div>
          <div>• 3-tier progressive hint ladder</div>
          <div>• Starter templates for Java, TypeScript & Python</div>
          <div>• Visible + hidden executable test suite</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-zinc-500">Try:</span>
          {SAMPLE_LINKS.map((s) => (
            <button
              key={s.url}
              type="button"
              onClick={() => setUrl(s.url)}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200"
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={importing || !url.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
        >
          {importing ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Importing...
            </>
          ) : (
            <>
              Import & Practice
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
