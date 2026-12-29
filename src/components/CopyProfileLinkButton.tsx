"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function CopyProfileLinkButton({
  username,
  compact = false,
}: {
  username: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const path = `/invaria/profile/${username}`;
    const url =
      typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-[#A9DFD8]/35 bg-[#A9DFD8]/12 font-semibold text-[#A9DFD8] transition hover:bg-[#A9DFD8]/20 ${
        compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs"
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Link Copied
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5" />
          Share Profile
        </>
      )}
    </button>
  );
}
