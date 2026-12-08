"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";
import {
  Flame,
  Layers,
  LayoutDashboard,
  PlusCircle,
  SlidersHorizontal,
} from "lucide-react";
import { StudyDock } from "./StudyDock";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patterns", label: "Patterns", icon: Layers },
  { href: "/problems/new", label: "Import Problem", icon: PlusCircle },
  { href: "/settings", label: "Preferences", icon: SlidersHorizontal },
];

export function Navbar({ clerkEnabled }: { clerkEnabled: boolean }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 transition group-hover:border-emerald-400/60 group-hover:bg-emerald-500/20">
              <Flame className="h-4 w-4" />
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-zinc-100">
                Invaria
              </span>
              <span className="text-[10px] font-medium tracking-wider text-zinc-500 uppercase">
                DSA Mastery
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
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
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-zinc-800/90 text-zinc-100"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <StudyDock />
          {clerkEnabled && (
            <>
              <Show when="signed-in">
                <UserButton />
              </Show>
              <Show when="signed-out">
                <Link
                  href="/sign-in"
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
                >
                  Sign In
                </Link>
              </Show>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
