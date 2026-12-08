"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import type { AiMode, Language } from "@/types/dsa";

export interface UiAiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  model?: string | null;
  mode: string;
  createdAt: string;
}

interface AiTutorPanelProps {
  problemSlug: string;
  language: Language;
  userCode: string;
  hintsUnlocked: number;
  lastErrorOrFailure?: string;
  initialMessages: UiAiMessage[];
  onAiUsed: () => void;
}

const MODES: Array<{ id: AiMode; label: string }> = [
  { id: "intuition", label: "Intuition" },
  { id: "invariant", label: "Invariant" },
  { id: "dry_run", label: "Dry Run" },
  { id: "debug", label: "Debug" },
  { id: "quiz", label: "Quiz Me" },
  { id: "free", label: "Deep Q&A" },
];

const QUICK_PROMPTS: Array<{ label: string; mode: AiMode; prompt: string }> = [
  {
    label: "Explain the intuition",
    mode: "intuition",
    prompt:
      "Explain the core intuition behind why this pattern solves this problem better than brute force. Don't give me the full code yet.",
  },
  {
    label: "Prove the invariant",
    mode: "invariant",
    prompt:
      "What is the exact invariant here, and why does it guarantee we never skip the optimal solution?",
  },
  {
    label: "Dry-run Example 1",
    mode: "dry_run",
    prompt:
      "Dry-run the optimal approach on Example 1 step by step with a small state table like on pen and paper.",
  },
  {
    label: "Debug my code",
    mode: "debug",
    prompt:
      "Look at my current code and explain where my logic or edge-case handling is going wrong.",
  },
  {
    label: "Quiz my understanding",
    mode: "quiz",
    prompt:
      "Ask me 3 sharp conceptual questions to verify I truly understand this pattern before I try a twin problem solo.",
  },
];

export function AiTutorPanel({
  problemSlug,
  language,
  userCode,
  hintsUnlocked,
  lastErrorOrFailure,
  initialMessages,
  onAiUsed,
}: AiTutorPanelProps) {
  const [messages, setMessages] = useState<UiAiMessage[]>(initialMessages);
  const [mode, setMode] = useState<AiMode>("intuition");
  const [preferredProvider, setPreferredProvider] = useState<
    "auto" | "groq" | "openrouter"
  >("auto");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text: string, overrideMode?: AiMode) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const activeMode = overrideMode ?? mode;
    setError(null);
    setSending(true);
    setInput("");

    const optimisticUser: UiAiMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: trimmed,
      mode: activeMode,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemSlug,
          message: trimmed,
          mode: activeMode,
          language,
          userCode,
          hintsUnlocked,
          lastErrorOrFailure,
          preferredProvider:
            preferredProvider === "auto" ? undefined : preferredProvider,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI tutor request failed.");
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUser.id),
        data.userMessage,
        data.assistantMessage,
      ]);
      onAiUsed();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
      setError(err instanceof Error ? err.message : "AI request failed.");
    } finally {
      setSending(false);
    }
  };

  const handleClear = async () => {
    if (messages.length === 0) return;
    await fetch(`/api/ai/chat?problemSlug=${encodeURIComponent(problemSlug)}`, {
      method: "DELETE",
    });
    setMessages([]);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Mode & Provider Header */}
      <div className="space-y-2 border-b border-zinc-800/80 pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Steps 7–9: AI Deep-Dive Tutor
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={preferredProvider}
              onChange={(e) =>
                setPreferredProvider(
                  e.target.value as "auto" | "groq" | "openrouter"
                )
              }
              title="AI provider preference"
              className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-[10px] text-zinc-300 outline-none focus:border-emerald-500"
            >
              <option value="auto">Provider: Auto Fallback</option>
              <option value="groq">Prefer: Groq</option>
              <option value="openrouter">Prefer: OpenRouter Free</option>
            </select>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                title="Clear conversation"
                className="rounded border border-zinc-800 p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                mode === m.id
                  ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto py-3 pr-1">
        {messages.length === 0 ? (
          <div className="space-y-3 rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-3.5">
            <p className="text-xs leading-relaxed text-zinc-300">
              Stuck after your solo struggle & hints? Ask deep{" "}
              <span className="font-medium text-amber-300">&ldquo;why&rdquo;</span>{" "}
              questions repeatedly until the pattern clicks. The tutor sees your{" "}
              <span className="font-mono text-zinc-200">{language}</span> code
              and latest test failures automatically.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  onClick={() => {
                    setMode(qp.mode);
                    sendMessage(qp.prompt, qp.mode);
                  }}
                  className="rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-left text-[11px] text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-200"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-lg border p-3 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "ml-6 border-zinc-800 bg-zinc-900/80 text-zinc-200"
                  : "mr-2 border-zinc-800/80 bg-zinc-950/90 text-zinc-200"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] text-zinc-500">
                <span className="inline-flex items-center gap-1 font-medium uppercase">
                  {msg.role === "user" ? (
                    <>
                      <User className="h-3 w-3 text-emerald-400" />
                      You · {msg.mode}
                    </>
                  ) : (
                    <>
                      <Bot className="h-3 w-3 text-amber-400" />
                      Invaria Tutor
                    </>
                  )}
                </span>
                {msg.provider && (
                  <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    {msg.provider} · {msg.model}
                  </span>
                )}
              </div>
              <div className="whitespace-pre-wrap break-words font-sans">
                {msg.content}
              </div>
            </div>
          ))
        )}

        {sending && (
          <div className="flex items-center gap-2 rounded-lg border border-zinc-800/80 bg-zinc-950 px-3 py-2.5 text-xs text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
            Thinking through the pattern...
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="border-t border-zinc-800/80 pt-3"
      >
        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder="Ask why this works, trace an edge case, or interrogate the invariant..."
            className="flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-500/60"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-zinc-950 transition hover:bg-amber-300 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
