"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Language } from "@/types/dsa";

interface PatternTemplateTabsProps {
  templateJava: string;
  templateCpp?: string;
  templateTs: string;
  templatePython: string;
}

const LANG_LABELS: Record<Language, string> = {
  java: "Java",
  cpp: "C++",
  typescript: "TypeScript",
  python: "Python",
};

export function PatternTemplateTabs({
  templateJava,
  templateCpp,
  templateTs,
  templatePython,
}: PatternTemplateTabsProps) {
  const [lang, setLang] = useState<Language>("java");
  const [copied, setCopied] = useState(false);

  const availableLangs: Language[] = templateCpp
    ? ["java", "cpp", "typescript", "python"]
    : ["java", "typescript", "python"];

  const code =
    lang === "java"
      ? templateJava
      : lang === "cpp"
        ? templateCpp ?? templateJava
        : lang === "typescript"
          ? templateTs
          : templatePython;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2C2D3A] bg-[#21222D]">
      <div className="flex items-center justify-between border-b border-[#2C2D3A] px-4 py-2.5">
        <div className="flex items-center gap-1">
          {availableLangs.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                lang === l
                  ? "bg-[#A9DFD8]/15 text-[#A9DFD8] ring-1 ring-[#A9DFD8]/35"
                  : "text-[#87888C] hover:bg-zinc-800 hover:text-white"
              }`}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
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
