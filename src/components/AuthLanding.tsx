"use client";

import { useEffect, useState } from "react";
import { SignIn, SignUp } from "@clerk/nextjs";
import {
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Layers,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
} from "lucide-react";
import { InvariaLogo } from "./InvariaLogo";

const HIGHLIGHTS = [
  {
    icon: Layers,
    accent: "text-[#A9DFD8] bg-[#A9DFD8]/10 border-[#A9DFD8]/20",
    title: "16 Core Patterns · 189 Problems",
    description:
      "Structured progression from Basic to Hard across Sliding Window, Two Pointers, Graphs, DP, Trees, and more.",
  },
  {
    icon: Timer,
    accent: "text-[#FEB95A] bg-[#FEB95A]/10 border-[#FEB95A]/20",
    title: "10-Step Deliberate Practice Loop",
    description:
      "Built-in solo struggle timer, 3-tier progressive hints, and automatic Verification Twins to lock in retention.",
  },
  {
    icon: Code2,
    accent: "text-[#20AEF3] bg-[#20AEF3]/10 border-[#20AEF3]/20",
    title: "Java, TypeScript & Python Runner",
    description:
      "Write, compile, and test solutions against visible and hidden test cases with instant runtime feedback.",
  },
  {
    icon: BrainCircuit,
    accent: "text-[#F2C8ED] bg-[#F2C8ED]/10 border-[#F2C8ED]/20",
    title: "Context-Aware AI Deep-Dive Tutor",
    description:
      "Unlocks after your first test run to walk through intuition, edge cases, and optimal time/space complexity.",
  },
];

const METRICS = [
  { value: "16", label: "Core Patterns" },
  { value: "189", label: "Curated Problems" },
  { value: "3", label: "Languages" },
  { value: "10-Step", label: "Mastery Loop" },
];

export function AuthLanding({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("invaria:theme");
      const initial = saved === "light" ? "light" : "dark";
      setTheme(initial);
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(initial);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.classList.add(next);
    try {
      localStorage.setItem("invaria:theme", next);
      window.dispatchEvent(
        new CustomEvent("invaria-theme-change", { detail: next })
      );
    } catch {
      // Ignore storage errors
    }
  };

  const isDark = theme === "dark";

  const clerkAppearance = {
    variables: {
      colorPrimary: isDark ? "#A9DFD8" : "#0D9488",
      colorBackground: isDark ? "#21222D" : "#FFFFFF",
      colorText: isDark ? "#F4F5F7" : "#0F172A",
      colorTextSecondary: isDark ? "#9899A4" : "#475569",
      colorInputBackground: isDark ? "#171821" : "#F8FAFC",
      colorInputText: isDark ? "#F4F5F7" : "#0F172A",
      colorNeutral: isDark ? "#F4F5F7" : "#0F172A",
      borderRadius: "0.75rem",
    },
    elements: {
      rootBox: "w-full",
      cardBox: "w-full shadow-none",
      card: isDark
        ? "w-full bg-[#21222D] border border-[#2C2D3A] shadow-2xl rounded-2xl"
        : "w-full bg-white border border-slate-200 shadow-xl rounded-2xl",
      headerTitle: isDark ? "text-white font-bold" : "text-slate-900 font-bold",
      headerSubtitle: isDark ? "text-[#87888C]" : "text-slate-600",
      socialButtonsBlockButton: isDark
        ? "bg-[#171821] border border-[#2C2D3A] text-white hover:bg-[#2F3142] transition"
        : "bg-slate-50 border border-slate-200 text-slate-900 hover:bg-slate-100 transition",
      socialButtonsBlockButtonText: isDark
        ? "text-white font-semibold"
        : "text-slate-900 font-semibold",
      footerActionText: isDark ? "text-[#87888C]" : "text-slate-600",
      footerActionLink: isDark
        ? "text-[#A9DFD8] hover:text-white font-semibold"
        : "text-teal-700 hover:text-teal-900 font-semibold",
      dividerLine: isDark ? "bg-[#2C2D3A]" : "bg-slate-200",
      dividerText: isDark ? "text-[#87888C]" : "text-slate-500",
    },
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#171821] text-[#F4F5F7]">
      {/* Subtle Ambient Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-[#A9DFD8]/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-[380px] w-[380px] rounded-full bg-[#20AEF3]/[0.06] blur-3xl" />
      </div>

      {/* Minimal Header — Brand + Theme Toggle Only */}
      <header className="relative z-10 shrink-0 border-b border-[#2C2D3A]/60 bg-[#171821]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <InvariaLogo className="h-8 w-8 shrink-0" />
            <div className="leading-none">
              <span className="block text-[15px] font-bold tracking-tight text-white">
                Invaria
              </span>
              <span className="mt-0.5 block text-[10px] font-medium tracking-widest text-[#87888C] uppercase">
                DSA Mastery
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            title={
              isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
            }
            aria-label="Toggle dark or light theme"
            className="inline-flex h-8 items-center gap-2 rounded-xl border border-[#2C2D3A] bg-[#21222D] px-3 text-xs font-semibold text-[#A9DFD8] transition hover:border-[#A9DFD8]/50"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-6 sm:px-6 lg:px-8 lg:py-4">
        <div className="grid w-full grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Product Description */}
          <section className="space-y-4 lg:col-span-7">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A9DFD8]/25 bg-[#A9DFD8]/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#A9DFD8]">
                <Sparkles className="h-3 w-3" />
                Pattern-Wise Deliberate Practice
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[34px] lg:leading-[1.15]">
                Master Data Structures &amp; Algorithms by{" "}
                <span className="text-[#A9DFD8]">pattern</span>, not by
                memorization.
              </h1>

              <p className="max-w-xl text-xs leading-relaxed text-[#87888C] sm:text-[13.5px]">
                Invaria is a focused DSA training workspace built around a
                structured 10-step practice loop. Build genuine intuition across
                core algorithmic patterns, test your code in real time, and
                verify retention with twin problems.
              </p>
            </div>

            {/* 4 Key Capability Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#2C2D3A] bg-[#21222D] p-3 transition hover:border-[#A9DFD8]/35"
                  >
                    <div className="mb-1.5 flex items-center gap-2.5">
                      <div
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${item.accent}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <h2 className="text-xs font-semibold text-white">
                        {item.title}
                      </h2>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#87888C]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Compact Curriculum Stats */}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#2C2D3A] bg-[#21222D] px-4 py-2.5 sm:grid-cols-4">
              {METRICS.map((metric) => (
                <div key={metric.label} className="text-left">
                  <p className="font-mono text-base font-bold text-[#A9DFD8]">
                    {metric.value}
                  </p>
                  <p className="text-[10px] font-medium text-[#87888C]">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Right Column: Focused Authentication */}
          <section className="flex flex-col items-center lg:col-span-5">
            <div className="w-full max-w-[400px] space-y-3">
              <div className="space-y-1 text-center lg:text-left">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  {mode === "sign-in"
                    ? "Sign in to your workspace"
                    : "Create your Invaria account"}
                </h2>
                <p className="text-xs leading-relaxed text-[#87888C]">
                  {mode === "sign-in"
                    ? "Continue with Google to sync your pattern progress, daily activity heatmap, saved code, and study sessions."
                    : "Sign up with Google to start tracking your 10-step DSA mastery loop across devices."}
                </p>
              </div>

              {mode === "sign-in" ? (
                <SignIn
                  routing="path"
                  path="/sign-in"
                  signUpUrl="/sign-up"
                  fallbackRedirectUrl="/"
                  appearance={clerkAppearance}
                />
              ) : (
                <SignUp
                  routing="path"
                  path="/sign-up"
                  signInUrl="/sign-in"
                  fallbackRedirectUrl="/"
                  appearance={clerkAppearance}
                />
              )}

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#87888C] lg:justify-start">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#A9DFD8]" />
                <span>
                  Secured via Google OAuth. Your progress is private to your
                  account.
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Minimal Attribution Footer */}
      <footer className="relative z-10 shrink-0 border-t border-[#2C2D3A]/60 bg-[#171821]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-2.5 text-xs text-[#87888C] sm:flex-row sm:px-6 lg:px-8">
          <span className="text-xs font-medium text-[#87888C]">
            Invaria · Pattern-Wise DSA Mastery
          </span>
          <a
            href="https://subhamoydatta.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3.5 py-1.5 text-xs text-[#87888C] transition hover:border-[#A9DFD8]/60 hover:text-white sm:text-[13px]"
          >
            <span>
              Engineered by{" "}
              <span className="font-semibold text-[#A9DFD8]">
                Subhamoy Datta
              </span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#A9DFD8] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
