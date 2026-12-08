"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Language } from "@/types/dsa";

interface PatternTemplateTabsProps {
  templateJava: string;
  templateTs: string;
  templatePython: string;
}

const LANG_LABELS: Record<Language, string> = {
  java: "Java",
  typescript: "TypeScript",
  python: "Python",
};

export function PatternTemplateTabs({
  templateJava,
  templateTs,
  templatePython,
}: PatternTemplateTabsProps) {
  const [lang, setLang] = useState<Language>("java");
  const [copied, setCopied] = useState(false);

  const code =
    lang === "java"
      ? templateJava
      : lang === "typescript"
        ? templateTs
        : templatePython;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/60">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
        <div className="flex items-center gap-1">
          {(["java", "typescript", "python"] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                lang === l
                  ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md border border-zinc-700/80 bg-zinc-800/70 px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Template
            </>
          )}
        </button>
      </div>

      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-zinc-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}
