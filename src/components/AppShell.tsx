"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import {
  ArrowUpRight,
  Blocks,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  Search,
  SlidersHorizontal,
  Sun,
  UserCircle2,
} from "lucide-react";
import { isSystemDesignEnabled } from "@/lib/feature-flags";
import { InvariaLogo } from "./InvariaLogo";
import { StudyDock } from "./StudyDock";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patterns", label: "Patterns", icon: Layers },
  { href: "/design", label: "System Design", icon: Blocks },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/problems/new", label: "Import", icon: PlusCircle },
  { href: "/settings", label: "Preferences", icon: SlidersHorizontal },
];

export function AppShell({
  clerkEnabled,
  children,
}: {
  clerkEnabled: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthPage =
    pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");
  const isPublicProfilePage = pathname.startsWith("/invaria/profile/");
  const isWorkspacePage =
    (pathname.startsWith("/problems/") && pathname !== "/problems/new") ||
    pathname.startsWith("/design/practice/");

  const [collapsed, setCollapsed] = useState(false);
  const [searchText, setSearchText] = useState("");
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

  useEffect(() => {
    if (isWorkspacePage) {
      setCollapsed(true);
    }
  }, [isWorkspacePage]);

  // Proactively wake up the remote Docker code runner as soon as the user opens
  // Invaria (including /sign-in), immediately upon completing authentication,
  // when returning to the tab, and keep it warm while active (Render sleeps after ~15m).
  // Runs a bounded 2-minute wake loop so cold boots always finish without giving up early.
  const wasAuthPageRef = useRef(isAuthPage);
  const wakeLoopActiveRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let retryTimer: number | null = null;

    const clearRetry = () => {
      if (retryTimer !== null) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const runBoundedWakeLoop = async (deadlineMs: number) => {
      if (cancelled || wakeLoopActiveRef.current) return;
      if (document.visibilityState !== "visible") return;
      wakeLoopActiveRef.current = true;
      let warmed = false;
      try {
        const res = await fetch("/api/runner/warmup", {
          method: "POST",
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { warmed?: boolean };
          warmed = data.warmed === true;
        }
      } catch {
        // Silent background warmup — retry within the 2-minute wake window
      } finally {
        wakeLoopActiveRef.current = false;
      }

      if (!warmed && !cancelled && Date.now() < deadlineMs) {
        clearRetry();
        retryTimer = window.setTimeout(() => {
          void runBoundedWakeLoop(deadlineMs);
        }, 3_000);
      }
    };

    const startWakeWindow = () => {
      clearRetry();
      void runBoundedWakeLoop(Date.now() + 120_000);
    };

    startWakeWindow();

    const intervalId = window.setInterval(() => {
      void runBoundedWakeLoop(Date.now() + 45_000);
    }, 6 * 60_000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        startWakeWindow();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      clearRetry();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Also kick warmup immediately when transitioning out of /sign-in or /sign-up after authentication
  useEffect(() => {
    const wasAuth = wasAuthPageRef.current;
    wasAuthPageRef.current = isAuthPage;
    if (wasAuth && !isAuthPage) {
      fetch("/api/runner/warmup", { method: "POST", cache: "no-store" }).catch(
        () => {}
      );
    }
  }, [isAuthPage]);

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

  if (isAuthPage || isPublicProfilePage) {
    return <div className="min-h-screen bg-[#171821]">{children}</div>;
  }

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) {
      router.push("/patterns");
      return;
    }
    router.push(`/patterns?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="flex min-h-screen bg-[#171821] text-[#F4F5F7]">
      {/* Persistent Collapsible Left Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#2C2D3A]/80 bg-[#171821] transition-all duration-200 md:flex ${
          collapsed ? "w-[74px]" : "w-[228px]"
        }`}
      >
        {/* Top brand */}
        <div
          className={`flex h-16 items-center px-4 ${
            collapsed ? "justify-center" : "justify-start"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
            <InvariaLogo className="h-9 w-9 shrink-0" />
            {!collapsed && (
              <div className="leading-none">
                <span className="block text-[15px] font-bold tracking-tight text-white">
                  Invaria
                </span>
                <span className="mt-1 block text-[10px] font-medium tracking-widest text-[#87888C] uppercase">
                  DSA &amp; System Design
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="mt-4 flex-1 space-y-1.5 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  collapsed ? "justify-center px-0" : ""
                } ${
                  active
                    ? collapsed
                      ? "bg-[#21222D] text-[#A9DFD8]"
                      : "bg-[#A9DFD8] text-[#171821] shadow-sm"
                    : "text-[#87888C] hover:bg-[#21222D] hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && (
                  <span className="flex flex-1 items-center justify-between gap-2">
                    <span>{item.label}</span>
                    {(item.href === "/design" || item.href === "/projects") &&
                      !isSystemDesignEnabled() && (
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                          active
                            ? "bg-[#171821]/20 text-[#171821]"
                            : "border border-[#2C2D3A] bg-[#21222D] text-[#A9DFD8]"
                        }`}
                      >
                        Soon
                      </span>
                    )}
                  </span>
                )}
                {active && collapsed && (
                  <span className="absolute top-2 right-0 bottom-2 w-1 rounded-l-full bg-[#A9DFD8]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Curriculum Info & Attribution */}
        {!collapsed ? (
          <div className="border-t border-[#2C2D3A]/70 p-3">
            <div className="rounded-xl border border-[#2C2D3A]/70 bg-[#21222D] px-3.5 py-2.5 text-[11px] text-[#87888C]">
              <p className="font-semibold text-white">16 Patterns · 189 Reps</p>
              <p className="mt-0.5 font-mono text-[10px] text-[#A9DFD8]">
                Java · TypeScript · Python
              </p>
              <div className="mt-2.5 border-t border-[#2C2D3A]/70 pt-2">
                <a
                  href="https://subhamoydatta.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-1 text-[11px] text-[#87888C] transition hover:text-white"
                >
                  <span className="leading-snug">
                    Engineered by{" "}
                    <span className="block text-xs font-semibold text-[#A9DFD8] group-hover:underline">
                      Subhamoy Datta
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#87888C] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A9DFD8]" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="border-t border-[#2C2D3A]/70 p-2.5">
            <a
              href="https://subhamoydatta.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              title="Engineered by Subhamoy Datta"
              aria-label="Engineered by Subhamoy Datta"
              className="flex h-10 w-full items-center justify-center rounded-xl border border-[#2C2D3A]/70 bg-[#21222D] font-mono text-[11px] font-bold text-[#A9DFD8] transition hover:border-[#A9DFD8]/50"
            >
              SD
            </a>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        {/* Top Bar (Razor-aligned h-9 controls) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#2C2D3A]/60 bg-[#171821]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex flex-1 items-center gap-3">
            {/* Always-accessible desktop sidebar toggle in top header */}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D] text-[#87888C] transition hover:border-[#A9DFD8]/50 hover:text-white md:flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4 text-[#A9DFD8]" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            <Link href="/" className="shrink-0 md:hidden">
              <InvariaLogo className="h-8 w-8" />
            </Link>

            <form
              onSubmit={handleGlobalSearch}
              className="relative w-full max-w-md"
            >
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#87888C]" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search patterns, problems, or LC #..."
                className="h-9 w-full rounded-xl border border-transparent bg-[#21222D] pr-4 pl-10 text-xs text-white placeholder:text-[#87888C] outline-none transition focus:border-[#A9DFD8]/50"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <StudyDock />

            <button
              type="button"
              onClick={toggleTheme}
              title={
                theme === "dark"
                  ? "Switch to Light Mode"
                  : "Switch to Dark Mode"
              }
              aria-label="Toggle dark or light theme"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D] text-[#A9DFD8] transition hover:border-[#A9DFD8]/50"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {clerkEnabled ? (
              <div className="flex h-9 items-center">
                <Show when="signed-in">
                  <UserButton>
                    <UserButton.MenuItems>
                      <UserButton.Link
                        label="Invaria Profile"
                        labelIcon={<UserCircle2 className="h-4 w-4" />}
                        href="/profile"
                      />
                    </UserButton.MenuItems>
                  </UserButton>
                </Show>
                <Show when="signed-out">
                  <Link
                    href="/sign-in"
                    className="inline-flex h-9 items-center rounded-xl bg-[#A9DFD8] px-3.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
                  >
                    Sign In
                  </Link>
                </Show>
              </div>
            ) : (
              <Link
                href="/profile"
                title="Invaria Profile"
                aria-label="Invaria Profile"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2C2D3A] bg-[#21222D] text-[#A9DFD8] transition hover:border-[#A9DFD8]/50"
              >
                <UserCircle2 className="h-4 w-4" />
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div className="min-w-0 flex-1">{children}</div>

        {/* Subtle App Footer (visible on mobile & desktop across non-workspace views) */}
        {!isWorkspacePage && (
          <footer className="border-t border-[#2C2D3A]/60 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-xs text-[#87888C] sm:flex-row">
              <span>Invaria · DSA &amp; System Design Mastery</span>
              <a
                href="https://subhamoydatta.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-lg border border-[#2C2D3A] bg-[#21222D] px-3 py-1.5 text-xs text-[#87888C] transition hover:border-[#A9DFD8]/60 hover:text-white sm:text-[13px]"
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
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 flex h-14 items-center justify-around border-t border-[#2C2D3A] bg-[#21222D]/95 px-2 backdrop-blur-md md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px] font-medium transition ${
                active ? "text-[#A9DFD8]" : "text-[#87888C]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
