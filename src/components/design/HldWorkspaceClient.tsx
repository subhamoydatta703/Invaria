"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Loader2,
  Lock,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Unlock,
} from "lucide-react";
import { buildLectureYouTubeSearchUrl } from "@/lib/design-resources";
import { buildYouTubeEmbedUrl, buildYouTubeWatchUrl } from "@/lib/youtube";
import type {
  DesignLessonResources,
  HldExercisePayload,
  HldInterviewerMode,
  HldRubricFeedback,
  HldSectionKey,
  HldTemplateDraft,
} from "@/types/design";
import { MermaidDiagram } from "./MermaidDiagram";
import { RichMarkdown } from "./RichMarkdown";

interface HldWorkspaceClientProps {
  exerciseSlug: string;
  moduleCode: string;
  moduleName: string;
  coreTradeoff: string;
  title: string;
  promptMd: string;
  payload: HldExercisePayload;
  resources: DesignLessonResources;
  twinExercise: { slug: string; title: string } | null;
  initialDraft: Partial<HldTemplateDraft> | null;
  initialHasSubmitted: boolean;
  initialReferenceMd: string | null;
  initialRubric: HldRubricFeedback | null;
  initialDurationSeconds: number;
}

const SECTIONS: Array<{
  key: HldSectionKey;
  num: string;
  label: string;
  placeholder: string;
  pacing: string;
}> = [
  {
    key: "functionalReqs",
    num: "01",
    label: "Functional Requirements",
    placeholder: "Core user-facing APIs & features in scope (and explicitly out of scope)...",
    pacing: "0–5m",
  },
  {
    key: "nonFunctionalReqs",
    num: "02",
    label: "Non-Functional Requirements",
    placeholder: "Availability (99.99%), p99 latency targets, consistency (CP vs AP), durability...",
    pacing: "0–5m",
  },
  {
    key: "estimation",
    num: "03",
    label: "Back-of-Envelope Estimation",
    placeholder: "Read/Write QPS (avg & peak), 5-year storage size, cache memory, bandwidth...",
    pacing: "5–10m",
  },
  {
    key: "apiDesign",
    num: "04",
    label: "API Design",
    placeholder: "REST/gRPC/WebSocket endpoints, request/response payloads, status codes, idempotency...",
    pacing: "10–15m",
  },
  {
    key: "dataModel",
    num: "05",
    label: "Data Model & Storage Choice",
    placeholder: "SQL vs NoSQL justification, tables/schemas, primary/composite indexes, shard key...",
    pacing: "15–20m",
  },
  {
    key: "architectureDiagram",
    num: "06",
    label: "High-Level Architecture Diagram (Mermaid)",
    placeholder: "flowchart LR\n  Client --> LB --> API --> Cache & DB",
    pacing: "20–25m",
  },
  {
    key: "deepDive",
    num: "07",
    label: "Deep Dive on Two Critical Components",
    placeholder: "Explain the two hardest parts in detail (e.g. key generation, atomic locking, fan-out, sandboxing)...",
    pacing: "25–40m",
  },
  {
    key: "bottlenecks",
    num: "08",
    label: "Bottlenecks, Failure Modes & Mitigations",
    placeholder: "Single points of failure, hot keys, cache stampedes, DB failover, queue backlogs, rate limiting...",
    pacing: "40–45m",
  },
  {
    key: "tradeoffs",
    num: "09",
    label: "Trade-Offs & Rejected Alternatives",
    placeholder: "What alternatives did you reject and why? What breaks at 10x traffic?",
    pacing: "40–45m",
  },
];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function getPacingCheckpoint(seconds: number): string {
  const m = seconds / 60;
  if (m < 5) return "0–5m · Requirements";
  if (m < 10) return "5–10m · Estimation";
  if (m < 25) return "10–25m · High-Level Design";
  if (m < 40) return "25–40m · Deep Dives";
  return "40–45m · Bottlenecks & Trade-offs";
}

export function HldWorkspaceClient({
  exerciseSlug,
  moduleCode,
  moduleName,
  coreTradeoff,
  title,
  promptMd,
  payload,
  resources,
  twinExercise,
  initialDraft,
  initialHasSubmitted,
  initialReferenceMd,
  initialRubric,
  initialDurationSeconds,
}: HldWorkspaceClientProps) {
  const router = useRouter();
  const [workspaceMode, setWorkspaceMode] = useState<"learn" | "practice">(
    "learn"
  );
  const [leftTab, setLeftTab] = useState<"prompt" | "ai" | "lectures">(
    "prompt"
  );
  const [activeLectureIdx, setActiveLectureIdx] = useState(0);

  // 45-Minute Interview Pacing Timer
  const [elapsedSeconds, setElapsedSeconds] = useState(initialDurationSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // 9-Section Structured Draft
  const [draft, setDraft] = useState<HldTemplateDraft>({
    functionalReqs: initialDraft?.functionalReqs ?? "",
    nonFunctionalReqs: initialDraft?.nonFunctionalReqs ?? "",
    estimation: initialDraft?.estimation ?? "",
    apiDesign: initialDraft?.apiDesign ?? "",
    dataModel: initialDraft?.dataModel ?? "",
    architectureDiagram:
      initialDraft?.architectureDiagram || payload.starterMermaid,
    deepDive: initialDraft?.deepDive ?? "",
    bottlenecks: initialDraft?.bottlenecks ?? "",
    tradeoffs: initialDraft?.tradeoffs ?? "",
  });
  const [previewDiagram, setPreviewDiagram] = useState(true);

  const [hasSubmitted, setHasSubmitted] = useState(initialHasSubmitted);
  const [referenceMd, setReferenceMd] = useState<string | null>(
    initialReferenceMd
  );
  const [saving, setSaving] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // AI Interviewer State
  const [rubric, setRubric] = useState<HldRubricFeedback | null>(initialRubric);
  const [chat, setChat] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const readyCount = useMemo(
    () =>
      SECTIONS.filter((s) => (draft[s.key] ?? "").trim().length >= 15).length,
    [draft]
  );

  const handleSaveOrSubmit = async (isDraftOnly: boolean) => {
    setSaving(true);
    setSubmitError(null);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/design/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseSlug,
          hldDraft: draft,
          isDraftOnly,
          durationSeconds: elapsedSeconds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not save design.");
      }

      if (isDraftOnly) {
        setStatusNotice("Draft saved.");
      } else {
        setHasSubmitted(true);
        setReferenceMd(data.referenceMd ?? null);
        setStatusNotice(
          "Design submitted! Reference Architecture & AI Interviewer unlocked."
        );
        setLeftTab("ai");
      }
      router.refresh();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setSaving(false);
    }
  };

  const callAiInterviewer = async (
    mode: HldInterviewerMode,
    customMessage?: string
  ) => {
    if (!hasSubmitted || aiLoading) return;
    setAiLoading(true);
    setAiError(null);

    const userText = customMessage?.trim() || "";
    const nextHistory =
      mode !== "rubric" && userText
        ? [...chat, { role: "user" as const, content: userText }]
        : chat;

    if (mode !== "rubric" && userText) {
      setChat(nextHistory);
      setChatInput("");
    }

    try {
      const res = await fetch("/api/design/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseSlug,
          mode,
          userMessage: userText,
          history: nextHistory.slice(-6),
          hldDraft: draft,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "AI Interviewer failed.");
      }

      if (mode === "rubric" && data.rubric) {
        setRubric(data.rubric as HldRubricFeedback);
        if (data.rubric.followUpQuestion) {
          setChat((prev) => [
            ...prev,
            {
              role: "assistant",
              content: `**Follow-up Question:** ${data.rubric.followUpQuestion}`,
            },
          ]);
        }
        router.refresh();
      } else if (data.reply) {
        setChat((prev) => [
          ...prev,
          { role: "assistant", content: data.reply as string },
        ]);
      }
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "AI Interviewer error."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const activeVideo =
    resources.videos[activeLectureIdx] ?? resources.videos[0] ?? null;

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#171821]">
      {/* Top Strip (matches ProblemWorkspace) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2C2D3A] bg-[#21222D]/70 px-4 py-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/design"
            className="inline-flex items-center gap-1 rounded-lg border border-[#2C2D3A] bg-[#171821] px-2.5 py-1 text-xs text-[#87888C] transition hover:border-[#A9DFD8]/40 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            System Design
          </Link>

          <span className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#A9DFD8]">
            {moduleCode} · HLD
          </span>

          <h1 className="text-sm font-semibold text-zinc-100">{title}</h1>

          {rubric ? (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              Score: {rubric.overallScore}/100
            </span>
          ) : hasSubmitted ? (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
              Submitted
            </span>
          ) : null}
        </div>

        {/* Mode Switcher + 45-Minute Interview Pacing Timer */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-lg border border-[#2C2D3A] bg-[#171821] p-0.5">
            <button
              type="button"
              onClick={() => setWorkspaceMode("learn")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                workspaceMode === "learn"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              1. Study Playbook &amp; Videos
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode("practice")}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                workspaceMode === "practice"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              2. Design &amp; AI Interview
            </button>
          </div>

          {workspaceMode === "practice" && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1">
              <Clock
                className={`h-3.5 w-3.5 ${
                  timerRunning ? "text-emerald-400" : "text-zinc-500"
                }`}
              />
              <span className="font-mono text-xs font-semibold text-zinc-100 tabular-nums">
                {formatClock(elapsedSeconds)}
              </span>
              <span className="font-mono text-[10px] text-zinc-500">/ 45m</span>
              <span className="hidden rounded bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-[#A9DFD8] sm:inline">
                {getPacingCheckpoint(elapsedSeconds)}
              </span>

              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
              >
                {timerRunning ? (
                  <span className="inline-flex items-center gap-1">
                    <Pause className="h-3 w-3" /> Pause
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Play className="h-3 w-3" /> Start
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSeconds(0);
                }}
                title="Reset 45m interview timer"
                className="rounded border border-zinc-800 p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODE 1: LEARN & STUDY PLAYBOOK (Videos -> Prerequisites -> Diagram -> Deep Playbook & Code) */}
      {workspaceMode === "learn" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
            {/* Overview & Core Trade-Off */}
            <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] text-[#A9DFD8]">
                    {moduleCode} · HIGH-LEVEL DESIGN PLAYBOOK
                  </span>
                  <h2 className="mt-1 text-xl font-bold text-white">
                    {moduleName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode("practice")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3.5 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90"
                >
                  Start 45m Design Practice
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <RichMarkdown content={promptMd} />

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs">
                <p className="font-semibold text-emerald-300">
                  Core Architectural Trade-Off
                </p>
                <p className="mt-1 leading-relaxed text-zinc-300">
                  {coreTradeoff}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5 text-xs">
                  <p className="font-semibold text-white">Scale Targets</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-zinc-300">
                    {payload.scaleTargets.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5 text-xs">
                  <p className="font-semibold text-white">Key Requirements</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-zinc-300">
                    {payload.keyRequirements.map((r) => (
                      <li key={r}>{r.replace(/`/g, "")}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Step 1: Verified Video Lectures */}
            {resources.videos.length > 0 && (
              <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] text-emerald-400">
                      STEP 1 · WATCH
                    </span>
                    <h3 className="text-base font-semibold text-white">
                      Verified Architecture Walkthroughs
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {resources.videos.map((v, idx) => (
                      <button
                        key={v.title}
                        type="button"
                        onClick={() => setActiveLectureIdx(idx)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          idx === activeLectureIdx
                            ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                            : "bg-zinc-950 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                        }`}
                      >
                        {v.channel}
                      </button>
                    ))}
                  </div>
                </div>

                {activeVideo && activeVideo.videoId && (
                  <div className="space-y-2">
                    <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#2C2D3A] bg-black [transform:translateZ(0)]">
                      <iframe
                        key={activeVideo.videoId}
                        src={buildYouTubeEmbedUrl(activeVideo.videoId)}
                        title={activeVideo.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                      <span className="truncate font-medium text-zinc-200">
                        {activeVideo.title} · {activeVideo.channel}
                      </span>
                      <a
                        href={buildYouTubeWatchUrl(activeVideo.videoId)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 text-[#A9DFD8] hover:underline"
                      >
                        YouTube <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Step 2: Prerequisite Building Blocks (A1-A12) */}
            {payload.prerequisites && payload.prerequisites.length > 0 && (
              <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-3">
                <div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    STEP 2 · BUILDING BLOCKS USED HERE
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    Prerequisite Fundamentals Modules
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Review any of these core playbooks if you want to strengthen
                    the underlying mechanics before designing.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {payload.prerequisites.map((pre) => (
                    <Link
                      key={pre.slug}
                      href={`/design/${pre.slug}`}
                      className="flex flex-col justify-between rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5 text-xs transition hover:border-[#A9DFD8]/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#A9DFD8]">
                            {pre.code} · {pre.title}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                        </div>
                        <p className="mt-1.5 leading-relaxed text-zinc-400">
                          {pre.why}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Step 3: Production Architecture Diagram */}
            {payload.referenceMermaid && (
              <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-3">
                <div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    STEP 3 · VISUALIZE THE ARCHITECTURE
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    End-to-End Production Architecture
                  </h3>
                </div>
                <MermaidDiagram
                  chart={payload.referenceMermaid}
                  caption={`Reference architecture for ${moduleName}`}
                />
              </section>
            )}

            {/* Step 4: Deep Playbook (Math, API, DB Schema, Deep Dives, Failures, Project Code) */}
            {payload.studyGuideMd && (
              <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-4">
                <div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    STEP 4 · ARCHITECTURE PLAYBOOK &amp; PROJECT IMPLEMENTATION
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    Scale Math, API/DB Schema, Failure Modes &amp; Real Code
                  </h3>
                </div>
                <RichMarkdown content={payload.studyGuideMd} />
              </section>
            )}

            {/* Step 5: Curated Free Docs */}
            {resources.reading.length > 0 && (
              <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 space-y-3">
                <div>
                  <span className="font-mono text-[11px] text-emerald-400">
                    STEP 5 · FURTHER READING
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    Curated Free Engineering Docs
                  </h3>
                </div>
                <div className="space-y-2">
                  {resources.reading.map((doc) => (
                    <a
                      key={doc.url}
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#2C2D3A] bg-[#171821] px-4 py-3 text-xs text-zinc-200 transition hover:border-[#A9DFD8]/40"
                    >
                      <span>
                        {doc.title}{" "}
                        <span className="text-zinc-500">· {doc.source}</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {/* Bottom CTA to switch into 45m Design & AI Interview Mode */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#A9DFD8]/30 bg-[#21222D] p-5">
              <div>
                <p className="text-sm font-semibold text-white">
                  Ready to design this yourself from scratch?
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Switch to the 9-section Architecture Workspace with a 45-minute
                  pacing timer, live Mermaid preview, and Staff-Engineer AI
                  Interviewer rubric grading.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWorkspaceMode("practice")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-4 py-2.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
              >
                Open Design &amp; AI Interview Mode
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* MODE 2: MAIN SPLIT WORKSPACE (9-Section Design & Gated AI Interviewer) */
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* LEFT PANE: Prompt / AI Interviewer / Lectures */}
        <div className="flex min-h-0 flex-col border-b border-[#2C2D3A] lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex items-center gap-1 border-b border-[#2C2D3A] bg-[#21222D]/40 px-2 py-1.5">
            {(
              [
                { id: "prompt", label: "Prompt & Reference", icon: BookOpen },
                { id: "ai", label: "AI Interviewer", icon: Sparkles },
                { id: "lectures", label: "Lectures & Docs", icon: PlayCircle },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setLeftTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    leftTab === t.id
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {/* PROMPT TAB */}
            {leftTab === "prompt" && (
              <div className="space-y-5">
                <RichMarkdown content={promptMd} />

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs">
                  <p className="font-semibold text-emerald-300">
                    Core Trade-Off ({moduleName})
                  </p>
                  <p className="mt-1 leading-relaxed text-zinc-300">
                    {coreTradeoff}
                  </p>
                </div>

                <div className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-3.5 text-xs">
                  <p className="font-semibold text-white">Scale Targets</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-zinc-300">
                    {payload.scaleTargets.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-3.5 text-xs">
                  <p className="font-semibold text-white">Key Requirements</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-zinc-300">
                    {payload.keyRequirements.map((r) => (
                      <li key={r}>{r.replace(/`/g, "")}</li>
                    ))}
                  </ul>
                </div>

                {/* Struggle-First Reference Architecture */}
                <div className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    {hasSubmitted && referenceMd ? (
                      <>
                        <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                        Reference Architecture (Unlocked)
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-zinc-500" />
                        Reference Architecture (Locked)
                      </>
                    )}
                  </div>
                  {hasSubmitted && referenceMd ? (
                    <div className="mt-3 space-y-3">
                      <RichMarkdown
                        content={referenceMd}
                        className="text-xs leading-6"
                      />
                      {twinExercise && (
                        <div className="border-t border-[#2C2D3A] pt-3">
                          <Link
                            href={`/design/practice/${twinExercise.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#A9DFD8] px-3 py-1.5 text-xs font-semibold text-[#171821] hover:opacity-90"
                          >
                            Try Solo Design Twin: {twinExercise.title}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Complete and submit all 9 sections on the right first to
                      unlock the reference architecture and AI Interviewer.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* AI INTERVIEWER TAB */}
            {leftTab === "ai" && (
              <div className="flex h-full flex-col space-y-4">
                {!hasSubmitted ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D]/60 p-6 text-center">
                    <Lock className="h-7 w-7 text-zinc-500" />
                    <h3 className="mt-3 text-sm font-semibold text-white">
                      AI Interviewer Locked (Struggle First)
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400">
                      Complete all 9 sections of your design template and click{" "}
                      <strong className="text-zinc-200">Submit Design</strong>{" "}
                      to unlock Staff-Engineer rubric scoring and live follow-up
                      questions.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mode Buttons */}
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: "rubric", label: "Run Rubric Review" },
                          { id: "interviewer", label: "Ask Follow-Up" },
                          { id: "tradeoff", label: "Challenge Trade-Off" },
                          { id: "concept", label: "Explain Concept" },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.id}
                          type="button"
                          disabled={aiLoading}
                          onClick={() => callAiInterviewer(btn.id)}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                            btn.id === "rubric"
                              ? "bg-[#A9DFD8] font-semibold text-[#171821] hover:opacity-90"
                              : "border border-[#2C2D3A] bg-[#21222D] text-zinc-200 hover:border-[#A9DFD8]/50"
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>

                    {aiError && (
                      <p className="rounded-lg border border-rose-500/30 bg-rose-950/30 p-2.5 text-xs text-rose-300">
                        {aiError}
                      </p>
                    )}

                    {/* Stored Rubric Scorecard */}
                    {rubric && (
                      <div className="space-y-3 rounded-xl border border-[#2C2D3A] bg-[#21222D] p-4 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">
                            AI Rubric Review (Guidance)
                          </span>
                          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono font-bold text-emerald-300">
                            {rubric.overallScore}/100
                          </span>
                        </div>
                        <p className="leading-relaxed text-zinc-300">
                          {rubric.summary}
                        </p>

                        {rubric.strengths?.length > 0 && (
                          <div>
                            <p className="font-semibold text-emerald-300">
                              Strengths
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-zinc-300">
                              {rubric.strengths.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {rubric.gaps?.length > 0 && (
                          <div>
                            <p className="font-semibold text-amber-300">
                              Key Gaps to Address
                            </p>
                            <ul className="mt-1 list-disc space-y-1 pl-4 text-zinc-300">
                              {rubric.gaps.map((g, i) => (
                                <li key={i}>{g}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {rubric.sections?.length > 0 && (
                          <div className="divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-zinc-950/60">
                            {rubric.sections.map((sec) => (
                              <div
                                key={sec.section}
                                className="flex items-start justify-between gap-2 px-3 py-2"
                              >
                                <div className="min-w-0">
                                  <p className="font-medium text-zinc-200">
                                    {sec.label}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-zinc-400">
                                    {sec.feedback}
                                  </p>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] font-semibold text-[#A9DFD8]">
                                  {sec.score}/10
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Follow-Up Interview Chat */}
                    <div className="flex-1 space-y-2.5 overflow-y-auto">
                      {chat.map((m, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl p-3 text-xs leading-relaxed ${
                            m.role === "user"
                              ? "ml-6 bg-[#21222D] text-zinc-100"
                              : "mr-4 border border-[#2C2D3A] bg-zinc-950/80 text-zinc-300"
                          }`}
                        >
                          <RichMarkdown
                            content={m.content}
                            className="text-xs leading-6"
                          />
                        </div>
                      ))}
                      {aiLoading && (
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A9DFD8]" />
                          Interviewer is reviewing your architecture...
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatInput.trim()) return;
                        callAiInterviewer("interviewer", chatInput);
                      }}
                      className="flex items-center gap-2 border-t border-[#2C2D3A] pt-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Answer the interviewer or ask a trade-off question..."
                        className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={aiLoading || !chatInput.trim()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#A9DFD8] px-3 py-2 text-xs font-semibold text-[#171821] disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </>
                )}
              </div>
            )}

            {/* LECTURES & DOCS TAB */}
            {leftTab === "lectures" && (
              <div className="space-y-4">
                {resources.videos.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {resources.videos.map((v, idx) => (
                      <button
                        key={v.videoId || v.title}
                        type="button"
                        onClick={() => setActiveLectureIdx(idx)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                          activeLectureIdx === idx
                            ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
                            : "bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        Lecture {idx + 1}: {v.channel}
                      </button>
                    ))}
                  </div>
                )}

                {activeVideo?.videoId && (
                  <div className="space-y-2">
                    <div className="rounded-xl border border-[#2C2D3A] bg-black [transform:translateZ(0)]">
                      <div className="relative aspect-video w-full">
                        <iframe
                          key={activeVideo.videoId}
                          src={buildYouTubeEmbedUrl(activeVideo.videoId)}
                          title={activeVideo.title}
                          className="absolute inset-0 h-full w-full rounded-[11px] border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          referrerPolicy="strict-origin-when-cross-origin"
                          allowFullScreen
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate text-zinc-400">
                        {activeVideo.channel} · {activeVideo.title}
                      </span>
                      <a
                        href={
                          activeVideo.videoId
                            ? buildYouTubeWatchUrl(activeVideo.videoId)
                            : buildLectureYouTubeSearchUrl(
                                activeVideo.searchQuery
                              )
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-medium text-[#A9DFD8] hover:underline"
                      >
                        YouTube
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                )}

                {resources.reading.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-semibold text-zinc-200">
                      Free Case-Study Breakdowns
                    </p>
                    <div className="divide-y divide-zinc-800/70 rounded-lg border border-zinc-800 bg-zinc-950/60">
                      {resources.reading.map((r) => (
                        <a
                          key={r.url}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs text-zinc-300 hover:bg-zinc-900 hover:text-white"
                        >
                          <span className="truncate">{r.title}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: 9-Section Structured HLD Template + Live Mermaid Diagram */}
        <div className="flex min-h-0 flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C2D3A] bg-[#21222D]/40 px-4 py-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-white">
                9-Section Design Template
              </span>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                  readyCount === 9
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {readyCount}/9 ready
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveOrSubmit(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveOrSubmit(false)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Submit Design
              </button>
            </div>
          </div>

          {(submitError || statusNotice) && (
            <div
              className={`border-b px-4 py-2 text-xs ${
                submitError
                  ? "border-rose-500/30 bg-rose-950/30 text-rose-300"
                  : "border-emerald-500/30 bg-emerald-950/30 text-emerald-300"
              }`}
            >
              {submitError || statusNotice}
            </div>
          )}

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            {SECTIONS.map((sec) => {
              const val = draft[sec.key];
              const isReady = val.trim().length >= 15;
              const isDiagram = sec.key === "architectureDiagram";

              return (
                <div
                  key={sec.key}
                  className="rounded-xl border border-[#2C2D3A] bg-[#21222D]/60 p-3.5"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-emerald-400">
                        {sec.num}
                      </span>
                      <label className="text-xs font-semibold text-zinc-100">
                        {sec.label}
                      </label>
                      <span className="font-mono text-[10px] text-zinc-500">
                        ({sec.pacing})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isDiagram && (
                        <button
                          type="button"
                          onClick={() => setPreviewDiagram((p) => !p)}
                          className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-300 hover:text-white"
                        >
                          <Eye className="h-3 w-3" />
                          {previewDiagram ? "Hide Preview" : "Preview Diagram"}
                        </button>
                      )}
                      <span
                        className={`font-mono text-[10px] ${
                          isReady ? "text-emerald-400" : "text-zinc-500"
                        }`}
                      >
                        {isReady ? "✓ ready" : "min 15 chars"}
                      </span>
                    </div>
                  </div>

                  <textarea
                    rows={isDiagram ? 5 : 3}
                    value={val}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        [sec.key]: e.target.value,
                      }))
                    }
                    placeholder={sec.placeholder}
                    className={`w-full rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 outline-none focus:border-emerald-500/70 ${
                      isDiagram ? "font-mono" : ""
                    }`}
                  />

                  {isDiagram && previewDiagram && val.trim().length > 0 && (
                    <div className="mt-3">
                      <MermaidDiagram
                        chart={val}
                        caption="Live Architecture Preview"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
