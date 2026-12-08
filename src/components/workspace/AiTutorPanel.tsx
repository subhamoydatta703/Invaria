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
import { MarkdownMessage } from "./MarkdownMessage";

export interface UiAiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider?: string | null;
  model?: string | null;
  mode: string;
  createdAt: string;
}

export interface PendingAiPrompt {
  id: number;
  prompt: string;
  mode: AiMode;
}

interface AiTutorPanelProps {
  problemSlug: string;
  language: Language;
  userCode: string;
  hintsUnlocked: number;
  hasTriedCode: boolean;
  lastErrorOrFailure?: string;
  initialMessages: UiAiMessage[];
  pendingPrompt?: PendingAiPrompt | null;
  onPendingPromptConsumed?: () => void;
  onRunCodeClick?: () => void;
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
  hasTriedCode,
  lastErrorOrFailure,
  initialMessages,
  pendingPrompt,
  onPendingPromptConsumed,
  onRunCodeClick,
  onAiUsed,
}: AiTutorPanelProps) {
  const [messages, setMessages] = useState<UiAiMessage[]>(initialMessages);
  const [mode, setMode] = useState<AiMode>("intuition");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const consumedPromptIdRef = useRef<number | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (
      pendingPrompt &&
      pendingPrompt.id !== consumedPromptIdRef.current &&
      !sending
    ) {
      consumedPromptIdRef.current = pendingPrompt.id;
      setMode(pendingPrompt.mode);
      sendMessage(pendingPrompt.prompt, pendingPrompt.mode);
      onPendingPromptConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const sendMessage = async (text: string, overrideMode?: AiMode) => {
    const trimmed = text.trim();
    if (!trimmed || sending || !hasTriedCode) return;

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
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429 && typeof data.error === "string") {
          setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
          setError(data.error);
          return;
        }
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
      setError(
        "The AI tutor is currently unavailable. Please try again in a moment."
      );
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
        {!hasTriedCode && messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D] p-6 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEB95A]/15 text-[#FEB95A]">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-white">
              Try Coding &amp; Run at Least 1 Test First
            </h3>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#87888C]">
              To protect your 10-step mastery loop, the AI Deep-Dive Tutor
              unlocks right after you write an attempt and run your code at
              least once.
            </p>
            {onRunCodeClick && (
              <button
                type="button"
                onClick={onRunCodeClick}
                className="mt-4 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                Run Tests Now →
              </button>
            )}
          </div>
        ) : messages.length === 0 ? (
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
              </div>
              {msg.role === "assistant" ? (
                <MarkdownMessage content={msg.content} />
              ) : (
                <div className="whitespace-pre-wrap break-words font-sans">
                  {msg.content}
                </div>
              )}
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
            disabled={!hasTriedCode}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder={
              hasTriedCode
                ? "Ask why this works, trace an edge case, or interrogate the invariant..."
                : "Run your code at least once to unlock the AI Deep-Dive Tutor..."
            }
            className="flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-amber-500/60 disabled:cursor-not-allowed disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || !hasTriedCode || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-zinc-950 transition hover:bg-amber-300 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
