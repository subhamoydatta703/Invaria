"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, Clock, Code2, Shield, Sparkles } from "lucide-react";
import type { Language } from "@/types/dsa";

export type EditorAssistMode = "practice" | "interview";

export interface StudyPreferences {
  defaultLanguage: Language;
  defaultTimerMinutes: 30 | 45;
  hintGuardMinutes: number;
  editorMode: EditorAssistMode;
}

const STORAGE_KEY = "invaria:study-preferences";

const DEFAULT_PREFS: StudyPreferences = {
  defaultLanguage: "java",
  defaultTimerMinutes: 30,
  hintGuardMinutes: 15,
  editorMode: "practice",
};

export function PreferencesClient({
  codeExecutionReady,
  aiTutorReady,
}: {
  codeExecutionReady: boolean;
  aiTutorReady: boolean;
}) {
  const [prefs, setPrefs] = useState<StudyPreferences>(DEFAULT_PREFS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(raw) });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Study Preferences */}
      <section className="space-y-5 rounded-2xl bg-[#21222D] p-6">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Workspace Defaults
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Primary Language
            </label>
            <select
              value={prefs.defaultLanguage}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  defaultLanguage: e.target.value as Language,
                }))
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
            >
              <option value="java">Java</option>
              <option value="cpp">C++ (C++20)</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Editor Assist Mode
            </label>
            <select
              value={prefs.editorMode}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  editorMode: e.target.value as EditorAssistMode,
                }))
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
            >
              <option value="practice">Practice (Syntax &amp; Stdlib Snippets)</option>
              <option value="interview">Interview (Strict — No Suggestions)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Solo Struggle Timer Goal
            </label>
            <select
              value={prefs.defaultTimerMinutes}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  defaultTimerMinutes: Number(e.target.value) as 30 | 45,
                }))
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
            >
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Early Hint Safeguard
            </label>
            <select
              value={prefs.hintGuardMinutes}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  hintGuardMinutes: Number(e.target.value),
                }))
              }
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-emerald-500"
            >
              <option value={0}>Off (unlock anytime)</option>
              <option value={10}>Warn under 10 mins</option>
              <option value={15}>Warn under 15 mins</option>
              <option value={25}>Warn under 25 mins</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
          <p className="flex items-center gap-1.5 text-xs text-zinc-500">
            <Clock className="h-3.5 w-3.5" />
            Stored locally in your browser.
          </p>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Saved
              </>
            ) : (
              "Save Preferences"
            )}
          </button>
        </div>
      </section>

      {/* High-level Platform Health (no secrets, no internal env/versions) */}
      <section className="rounded-2xl bg-[#21222D] p-6">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Platform Status
          </h2>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-zinc-200">
                Code Execution Engine
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Java · TypeScript · Python
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                codeExecutionReady
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {codeExecutionReady ? "Operational" : "Unavailable"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-zinc-200">
                AI Deep-Dive Tutor
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                Socratic hints, dry-runs & URL import
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                aiTutorReady
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-amber-500/10 text-amber-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiTutorReady ? "Operational" : "Setup Pending"}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
