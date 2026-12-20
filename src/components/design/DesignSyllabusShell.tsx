"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Check, ChevronDown, Menu, X } from "lucide-react";
import type { SyllabusData } from "@/lib/design-syllabus";

interface DesignSyllabusShellProps {
  syllabus: SyllabusData;
  children: React.ReactNode;
}

function SyllabusNavContent({
  syllabus,
  activeModuleSlug,
  onNavigate,
}: {
  syllabus: SyllabusData;
  activeModuleSlug?: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-6 py-5 pr-3 pl-4 text-xs">
      {/* Header summary */}
      <div className="border-b border-[#2C2D3A]/80 pb-4">
        <p className="text-[13px] font-semibold tracking-tight text-white">
          System Design
        </p>
        <p className="mt-1 font-mono text-[11px] text-[#87888C]">
          {syllabus.completedFundamentalsCount}/{syllabus.fundamentals.length}{" "}
          fundamentals · {syllabus.solvedLldCount}/{syllabus.totalLldCount} LLD
        </p>
      </div>

      {/* Unit 1: Fundamentals */}
      <div>
        <p className="mb-2 px-2 font-mono text-[10px] font-medium tracking-wider text-[#87888C] uppercase">
          01 · Fundamentals
        </p>
        <ul className="space-y-0.5">
          {syllabus.fundamentals.map((mod) => {
            const active = activeModuleSlug === mod.slug;
            return (
              <li key={mod.id}>
                <Link
                  href={`/design/${mod.slug}`}
                  onClick={onNavigate}
                  className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition ${
                    active
                      ? "bg-[#21222D] font-medium text-white"
                      : "text-[#87888C] hover:bg-[#21222D]/60 hover:text-zinc-200"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`w-6 shrink-0 font-mono text-[10px] ${
                        active ? "text-[#A9DFD8]" : "text-zinc-500"
                      }`}
                    >
                      {mod.code}
                    </span>
                    <span className="truncate">{mod.name}</span>
                  </span>
                  {mod.completed ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#A9DFD8]" />
                  ) : mod.started ? (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A9DFD8]/60" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Unit 2: Low-Level Design */}
      <div>
        <p className="mb-2 px-2 font-mono text-[10px] font-medium tracking-wider text-[#87888C] uppercase">
          02 · Low-Level Design
        </p>
        <div className="space-y-3">
          {syllabus.lldModules.map((mod) => (
            <div key={mod.id}>
              <Link
                href={`/patterns/${mod.slug}`}
                onClick={onNavigate}
                className="mb-1 block px-2.5 text-[11px] font-medium text-zinc-400 hover:text-white"
              >
                {mod.name}
              </Link>
              <ul className="space-y-0.5">
                {mod.problems.map((prob) => (
                  <li key={prob.id}>
                    <Link
                      href={`/problems/${prob.slug}`}
                      onClick={onNavigate}
                      className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[#87888C] transition hover:bg-[#21222D]/60 hover:text-zinc-200"
                    >
                      <span className="truncate">{prob.title}</span>
                      {prob.solved && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#A9DFD8]" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Unit 3: Pattern Mini-Builds */}
      <div>
        <div className="mb-2 flex items-center justify-between px-2">
          <p className="font-mono text-[10px] font-medium tracking-wider text-[#87888C] uppercase">
            03 · Mini-Builds
          </p>
          <Link
            href="/projects"
            onClick={onNavigate}
            className="text-[10px] text-[#A9DFD8] hover:underline"
          >
            All
          </Link>
        </div>
        <ul className="space-y-0.5">
          {syllabus.projects.map((proj) => (
            <li key={proj.id}>
              <Link
                href={`/projects/${proj.slug}`}
                onClick={onNavigate}
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[#87888C] transition hover:bg-[#21222D]/60 hover:text-zinc-200"
              >
                <span className="truncate">{proj.title}</span>
                {proj.solved && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#A9DFD8]" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Unit 4: HLD */}
      <div className="border-t border-[#2C2D3A]/80 pt-4">
        <p className="px-2 font-mono text-[10px] font-medium tracking-wider text-zinc-600 uppercase">
          04 · High-Level Design
        </p>
        <p className="mt-1 px-2 text-[11px] text-zinc-500">
          Case studies &amp; AI Interviewer — Phase 3
        </p>
      </div>
    </div>
  );
}

export function DesignSyllabusShell({
  syllabus,
  children,
}: DesignSyllabusShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Derive active module directly from pathname so layout persists across module switches
  const pathParts = pathname.split("/").filter(Boolean);
  const activeModuleSlug =
    pathParts[0] === "design" && pathParts.length === 2
      ? pathParts[1]
      : pathname === "/design"
        ? syllabus.firstIncompleteSlug ?? undefined
        : undefined;

  const activeItem = syllabus.fundamentals.find(
    (f) => f.slug === activeModuleSlug
  );

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col lg:flex-row">
      {/* Mobile Syllabus Switcher */}
      <div className="border-b border-[#2C2D3A] bg-[#171821] px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3 py-2 text-xs font-medium text-zinc-200"
        >
          <span className="flex items-center gap-2 truncate">
            {mobileOpen ? (
              <X className="h-3.5 w-3.5 text-[#A9DFD8]" />
            ) : (
              <Menu className="h-3.5 w-3.5 text-[#A9DFD8]" />
            )}
            <span className="truncate">
              {activeItem
                ? `${activeItem.code} · ${activeItem.name}`
                : "Course Syllabus"}
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#87888C] transition ${
              mobileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {mobileOpen && (
          <div className="mt-2 max-h-[60vh] overflow-y-auto rounded-xl border border-[#2C2D3A] bg-[#171821]">
            <SyllabusNavContent
              syllabus={syllabus}
              activeModuleSlug={activeModuleSlug}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Desktop Left Syllabus Rail */}
      <aside className="hidden w-[272px] shrink-0 border-r border-[#2C2D3A]/80 lg:block">
        <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <SyllabusNavContent
            syllabus={syllabus}
            activeModuleSlug={activeModuleSlug}
          />
        </div>
      </aside>

      {/* Main Focused Study Area */}
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10 lg:px-12">
        <div className="mx-auto max-w-3xl">{children}</div>
      </main>
    </div>
  );
}
