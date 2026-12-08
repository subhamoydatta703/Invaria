"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  BellOff,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Timer,
  Watch,
  X,
} from "lucide-react";
import { playBeep } from "@/lib/sound";

type DockMode = "stopwatch" | "countdown" | "break";

interface PersistedDockState {
  mode: DockMode;
  stopwatchSeconds: number;
  countdownTargetSeconds: number;
  countdownRemaining: number;
  breakTargetSeconds: number;
  breakRemaining: number;
  soundEnabled: boolean;
  sessionVisits: number;
  todayStudySeconds: number;
  lastVisitDate: string;
}

const STORAGE_KEY = "invaria:study-dock:v1";

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function formatHMS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StudyDock() {
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<DockMode>("stopwatch");
  const [running, setRunning] = useState(false);

  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [countdownTargetSeconds, setCountdownTargetSeconds] = useState(30 * 60);
  const [countdownRemaining, setCountdownRemaining] = useState(30 * 60);

  const [breakTargetSeconds, setBreakTargetSeconds] = useState(5 * 60);
  const [breakRemaining, setBreakRemaining] = useState(5 * 60);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionVisits, setSessionVisits] = useState(1);
  const [todayStudySeconds, setTodayStudySeconds] = useState(0);

  const [panelOpen, setPanelOpen] = useState(false);
  const [alertBanner, setAlertBanner] = useState<null | "timer_done" | "break_done">(null);

  // Custom input fields inside settings popover
  const [customTimerMin, setCustomTimerMin] = useState("30");
  const [customTimerSec, setCustomTimerSec] = useState("0");
  const [customBreakMin, setCustomBreakMin] = useState("5");
  const [customBreakSec, setCustomBreakSec] = useState("0");

  const unsyncedStudyRef = useRef(0);

  // Load persisted dock state & increment visit counter once per browser session
  useEffect(() => {
    const today = getTodayKey();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const alreadyCountedThisSession = sessionStorage.getItem(
        "invaria:visit-counted"
      );

      if (raw) {
        const saved = JSON.parse(raw) as Partial<PersistedDockState>;
        if (saved.mode) setMode(saved.mode);
        if (typeof saved.stopwatchSeconds === "number") {
          setStopwatchSeconds(saved.stopwatchSeconds);
        }
        if (typeof saved.countdownTargetSeconds === "number") {
          setCountdownTargetSeconds(saved.countdownTargetSeconds);
          setCustomTimerMin(String(Math.floor(saved.countdownTargetSeconds / 60)));
          setCustomTimerSec(String(saved.countdownTargetSeconds % 60));
        }
        if (typeof saved.countdownRemaining === "number") {
          setCountdownRemaining(saved.countdownRemaining);
        }
        if (typeof saved.breakTargetSeconds === "number") {
          setBreakTargetSeconds(saved.breakTargetSeconds);
          setCustomBreakMin(String(Math.floor(saved.breakTargetSeconds / 60)));
          setCustomBreakSec(String(saved.breakTargetSeconds % 60));
        }
        if (typeof saved.breakRemaining === "number") {
          setBreakRemaining(saved.breakRemaining);
        }
        if (typeof saved.soundEnabled === "boolean") {
          setSoundEnabled(saved.soundEnabled);
        }

        const nextVisits = alreadyCountedThisSession
          ? saved.sessionVisits || 1
          : (saved.sessionVisits || 0) + 1;
        setSessionVisits(nextVisits);
        setTodayStudySeconds(
          saved.lastVisitDate === today ? saved.todayStudySeconds || 0 : 0
        );
      } else {
        setSessionVisits(1);
      }

      if (!alreadyCountedThisSession) {
        sessionStorage.setItem("invaria:visit-counted", "1");
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist dock state to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedDockState = {
        mode,
        stopwatchSeconds,
        countdownTargetSeconds,
        countdownRemaining,
        breakTargetSeconds,
        breakRemaining,
        soundEnabled,
        sessionVisits,
        todayStudySeconds,
        lastVisitDate: getTodayKey(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    hydrated,
    mode,
    stopwatchSeconds,
    countdownTargetSeconds,
    countdownRemaining,
    breakTargetSeconds,
    breakRemaining,
    soundEnabled,
    sessionVisits,
    todayStudySeconds,
  ]);

  // Flush study time to SQLite DailyActivity periodically
  const flushStudySeconds = (delta: number) => {
    if (delta <= 0) return;
    fetch("/api/activity/ping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studySecondsDelta: delta }),
      keepalive: true,
    }).catch(() => {});
  };

  // Main ticking loop
  useEffect(() => {
    if (!running) return;

    const id = setInterval(() => {
      if (mode === "stopwatch") {
        setStopwatchSeconds((s) => s + 1);
        setTodayStudySeconds((s) => s + 1);
        unsyncedStudyRef.current += 1;
      } else if (mode === "countdown") {
        setTodayStudySeconds((s) => s + 1);
        unsyncedStudyRef.current += 1;
        setCountdownRemaining((prev) => {
          if (prev <= 1) {
            setRunning(false);
            setAlertBanner("timer_done");
            if (soundEnabled) playBeep("timer_done");
            return 0;
          }
          return prev - 1;
        });
      } else if (mode === "break") {
        setBreakRemaining((prev) => {
          if (prev <= 1) {
            setRunning(false);
            setAlertBanner("break_done");
            if (soundEnabled) playBeep("break_done");
            return 0;
          }
          return prev - 1;
        });
      }

      if (unsyncedStudyRef.current >= 30) {
        const delta = unsyncedStudyRef.current;
        unsyncedStudyRef.current = 0;
        flushStudySeconds(delta);
      }
    }, 1000);

    return () => clearInterval(id);
  }, [running, mode, soundEnabled]);

  useEffect(() => {
    return () => {
      if (unsyncedStudyRef.current > 0) {
        const delta = unsyncedStudyRef.current;
        unsyncedStudyRef.current = 0;
        flushStudySeconds(delta);
      }
    };
  }, []);

  const displayedSeconds =
    mode === "stopwatch"
      ? stopwatchSeconds
      : mode === "countdown"
        ? countdownRemaining
        : breakRemaining;

  const handleToggleRun = () => {
    setAlertBanner(null);
    if (!running) {
      if (mode === "countdown" && countdownRemaining === 0) {
        setCountdownRemaining(countdownTargetSeconds);
      }
      if (mode === "break" && breakRemaining === 0) {
        setBreakRemaining(breakTargetSeconds);
      }
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    setAlertBanner(null);
    if (mode === "stopwatch") setStopwatchSeconds(0);
    else if (mode === "countdown") setCountdownRemaining(countdownTargetSeconds);
    else setBreakRemaining(breakTargetSeconds);
  };

  const handleStartBreak = () => {
    setAlertBanner(null);
    setMode("break");
    setBreakRemaining(breakTargetSeconds);
    setRunning(true);
  };

  const handleSwitchMode = (next: DockMode) => {
    setRunning(false);
    setAlertBanner(null);
    setMode(next);
  };

  const applyCustomCountdown = (mins: number, secs: number) => {
    const total = Math.max(5, Math.floor(mins) * 60 + Math.floor(secs));
    setCountdownTargetSeconds(total);
    setCountdownRemaining(total);
    setCustomTimerMin(String(Math.floor(total / 60)));
    setCustomTimerSec(String(total % 60));
    setMode("countdown");
    setRunning(false);
    setAlertBanner(null);
  };

  const applyCustomBreak = (mins: number, secs: number) => {
    const total = Math.max(5, Math.floor(mins) * 60 + Math.floor(secs));
    setBreakTargetSeconds(total);
    setBreakRemaining(total);
    setCustomBreakMin(String(Math.floor(total / 60)));
    setCustomBreakSec(String(total % 60));
    setMode("break");
    setRunning(false);
    setAlertBanner(null);
  };

  const modeTone =
    mode === "break"
      ? "border-[#20AEF3]/40 bg-[#20AEF3]/10 text-[#20AEF3]"
      : running
        ? "border-[#A9DFD8]/40 bg-[#A9DFD8]/15 text-[#A9DFD8]"
        : "border-[#2C2D3A] bg-[#21222D] text-white";

  return (
    <div className="relative">
      {/* Compact Universal Study Dock in Navbar (h-9 aligned) */}
      <div
        className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 transition ${modeTone}`}
      >
        {mode === "break" ? (
          <Coffee className="h-3.5 w-3.5 text-sky-400" />
        ) : mode === "countdown" ? (
          <Timer className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Watch className="h-3.5 w-3.5 text-emerald-400" />
        )}

        <span className="font-mono text-xs font-semibold tabular-nums">
          {formatHMS(displayedSeconds)}
        </span>

        <button
          type="button"
          onClick={handleToggleRun}
          title={running ? "Pause" : "Start"}
          className="flex h-6 w-6 items-center justify-center rounded-md bg-[#A9DFD8]/20 text-[#A9DFD8] transition hover:bg-[#A9DFD8]/35"
        >
          {running ? (
            <Pause className="h-3 w-3" />
          ) : (
            <Play className="h-3 w-3" />
          )}
        </button>

        {mode !== "break" && (
          <button
            type="button"
            onClick={handleStartBreak}
            title="Start Break Timer"
            className="hidden items-center gap-1 rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-300 transition hover:bg-sky-500/25 md:inline-flex"
          >
            <Coffee className="h-3 w-3" />
            Break
          </button>
        )}

        <button
          type="button"
          onClick={() => setPanelOpen((o) => !o)}
          title="Study Dock settings & modes"
          className="rounded p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
        >
          <SlidersHorizontal className="h-3 w-3" />
        </button>
      </div>

      {/* Completion Alert Toast */}
      {alertBanner && (
        <div className="absolute top-11 right-0 z-50 w-72 rounded-2xl border border-[#FEB95A]/40 bg-[#21222D] p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-amber-300">
                {alertBanner === "timer_done"
                  ? "Study Timer Complete!"
                  : "Break Over — Time to Focus!"}
              </p>
              <p className="mt-1 text-[11px] text-zinc-400">
                {alertBanner === "timer_done"
                  ? "Great session. Take a short break or start another round."
                  : "Hope you recharged. Jump back into your next pattern."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAlertBanner(null)}
              className="text-zinc-500 hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {alertBanner === "timer_done" ? (
              <button
                type="button"
                onClick={handleStartBreak}
                className="flex-1 rounded-md bg-sky-400 px-2.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-sky-300"
              >
                Start Break ({formatHMS(breakTargetSeconds)})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAlertBanner(null);
                  setMode("stopwatch");
                  setRunning(true);
                }}
                className="flex-1 rounded-md bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                Resume Study
              </button>
            )}
          </div>
        </div>
      )}

      {/* Expandable Universal Study Dock Popover */}
      {panelOpen && (
        <div className="absolute top-11 right-0 z-50 w-80 space-y-4 rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-4 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-zinc-100">
                Universal Study Dock
              </h3>
              <p className="text-[11px] text-zinc-500">
                Session #{sessionVisits} · Today:{" "}
                {Math.round(todayStudySeconds / 60)}m logged
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="text-zinc-500 hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-zinc-900 p-1 text-[11px] font-medium">
            {(
              [
                { id: "stopwatch", label: "Stopwatch" },
                { id: "countdown", label: "Reverse" },
                { id: "break", label: "Break" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSwitchMode(t.id)}
                className={`rounded-md py-1 transition ${
                  mode === t.id
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Big Clock Display + Controls */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-center">
            <div className="font-mono text-2xl font-bold tracking-tight text-zinc-50 tabular-nums">
              {formatHMS(displayedSeconds)}
            </div>
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleToggleRun}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Start
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300 hover:bg-zinc-800"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
          </div>

          {/* Reverse Timer Customization */}
          {mode === "countdown" && (
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-zinc-400">
                Reverse Timer Presets & Custom Time
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "30s", m: 0, s: 30 },
                  { label: "25m", m: 25, s: 0 },
                  { label: "30m", m: 30, s: 0 },
                  { label: "45m", m: 45, s: 0 },
                  { label: "60m", m: 60, s: 0 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyCustomCountdown(p.m, p.s)}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-[11px] text-zinc-300 hover:border-amber-500/40 hover:text-amber-300"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="number"
                  min={0}
                  max={300}
                  value={customTimerMin}
                  onChange={(e) => setCustomTimerMin(e.target.value)}
                  className="w-16 rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-zinc-500">m</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={customTimerSec}
                  onChange={(e) => setCustomTimerSec(e.target.value)}
                  className="w-16 rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100 outline-none focus:border-emerald-500"
                />
                <span className="text-[11px] text-zinc-500">s</span>
                <button
                  type="button"
                  onClick={() =>
                    applyCustomCountdown(
                      Number(customTimerMin) || 0,
                      Number(customTimerSec) || 0
                    )
                  }
                  className="ml-auto rounded bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  Set
                </button>
              </div>
            </div>
          )}

          {/* Break Timer Customization */}
          {mode === "break" && (
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-zinc-400">
                Break Presets & Custom Duration
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "30s", m: 0, s: 30 },
                  { label: "5m", m: 5, s: 0 },
                  { label: "10m", m: 10, s: 0 },
                  { label: "15m", m: 15, s: 0 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyCustomBreak(p.m, p.s)}
                    className="rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-[11px] text-zinc-300 hover:border-sky-500/40 hover:text-sky-300"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={customBreakMin}
                  onChange={(e) => setCustomBreakMin(e.target.value)}
                  className="w-16 rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100 outline-none focus:border-sky-500"
                />
                <span className="text-[11px] text-zinc-500">m</span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={customBreakSec}
                  onChange={(e) => setCustomBreakSec(e.target.value)}
                  className="w-16 rounded border border-zinc-800 bg-zinc-900 px-2 py-1 font-mono text-xs text-zinc-100 outline-none focus:border-sky-500"
                />
                <span className="text-[11px] text-zinc-500">s</span>
                <button
                  type="button"
                  onClick={() =>
                    applyCustomBreak(
                      Number(customBreakMin) || 0,
                      Number(customBreakSec) || 0
                    )
                  }
                  className="ml-auto rounded bg-zinc-800 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  Set
                </button>
              </div>
            </div>
          )}

          {/* Sound Toggle & Test Beep */}
          <div className="flex items-center justify-between border-t border-zinc-800 pt-3 text-[11px]">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-zinc-100"
            >
              {soundEnabled ? (
                <>
                  <Bell className="h-3.5 w-3.5 text-emerald-400" />
                  Beep Sound On
                </>
              ) : (
                <>
                  <BellOff className="h-3.5 w-3.5 text-zinc-500" />
                  Beep Muted
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                playBeep(mode === "break" ? "break_done" : "timer_done")
              }
              className="rounded border border-zinc-800 px-2 py-0.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            >
              Test Beep
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
