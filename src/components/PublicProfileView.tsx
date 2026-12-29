import Link from "next/link";
import {
  Blocks,
  Calendar,
  CheckCircle2,
  Code2,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { CopyProfileLinkButton } from "@/components/CopyProfileLinkButton";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import type { PublicProfileInfo, PublicProfileStats } from "@/lib/profile";

function getInitials(name: string, username: string): string {
  const source = name.trim() || username;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

const DIFF_COLORS: Record<"Basic" | "Easy" | "Medium" | "Hard", string> = {
  Basic: "#20AEF3",
  Easy: "#A9DFD8",
  Medium: "#FEB95A",
  Hard: "#F472B6",
};

export function PublicProfileView({
  profile,
  stats,
  isOwner = false,
  embedded = false,
}: {
  profile: PublicProfileInfo | null;
  stats: PublicProfileStats;
  isOwner?: boolean;
  embedded?: boolean;
}) {
  const displayName =
    profile?.displayName || (profile ? `@${profile.username}` : "Your Profile");
  const initials = getInitials(
    profile?.displayName || "",
    profile?.username || "IN"
  );
  const joinedLabel = profile
    ? new Date(profile.joinedAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : null;

  const totalLangSolves = stats.languageBreakdown.reduce(
    (sum, l) => sum + l.count,
    0
  );

  return (
    <div className={embedded ? "space-y-5" : "mx-auto max-w-5xl space-y-5"}>
      {/* Hero Header Card */}
      {!embedded && profile && (
        <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={displayName}
                  className="h-14 w-14 shrink-0 rounded-2xl border border-[#A9DFD8]/35 bg-[#171821] object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#A9DFD8]/35 bg-[#171821] font-mono text-lg font-bold text-[#A9DFD8]">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white">
                    {displayName}
                  </h1>
                  <span className="rounded-md border border-[#2C2D3A] bg-[#171821] px-2 py-0.5 font-mono text-[11px] text-[#A9DFD8]">
                    @{profile.username}
                  </span>
                  {stats.soloRate >= 70 && stats.solvedSolo >= 5 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#A9DFD8]/30 bg-[#A9DFD8]/10 px-2 py-0.5 text-[10px] font-semibold text-[#A9DFD8]">
                      <ShieldCheck className="h-3 w-3" />
                      Solo Verified
                    </span>
                  )}
                </div>

                {profile.bio && (
                  <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#87888C]">
                    {profile.bio}
                  </p>
                )}

                {joinedLabel && (
                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#87888C]">
                    <Calendar className="h-3 w-3" />
                    <span>Joined {joinedLabel}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CopyProfileLinkButton username={profile.username} />
              {isOwner && (
                <Link
                  href="/profile"
                  className="rounded-xl border border-[#2C2D3A] bg-[#171821] px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/40 hover:text-white"
                >
                  Edit Profile
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* DSA Solved Summary Card */}
      <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A9DFD8]/30 bg-[#171821]">
              <Trophy className="h-5 w-5 text-[#A9DFD8]" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#87888C]">DSA Solved</p>
              <p className="mt-0.5 font-mono text-2xl font-bold text-white tabular-nums">
                {stats.totalSolved}
                <span className="text-sm font-normal text-[#87888C]">
                  /{stats.totalProblems}
                </span>
              </p>
            </div>
          </div>

          <p className="rounded-lg border border-[#2C2D3A] bg-[#171821] px-3 py-1.5 font-mono text-xs text-[#A9DFD8] tabular-nums">
            {stats.solvedSolo} solo · {stats.solvedAssisted} assisted
          </p>
        </div>
      </section>

      {/* Difficulty Breakdown + Languages */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 lg:col-span-7">
          <h2 className="text-sm font-semibold text-white">
            Difficulty Breakdown
          </h2>
          <p className="mt-0.5 text-xs text-[#87888C]">
            Progress across Basic, Easy, Medium, and Hard problems
          </p>
          <div className="mt-4 space-y-3">
            {stats.difficultyBreakdown.map((item) => {
              const pct =
                item.total > 0
                  ? Math.round((item.solved / item.total) * 100)
                  : 0;
              return (
                <div key={item.difficulty} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-200">
                      {item.difficulty}
                    </span>
                    <span className="font-mono text-[11px] text-[#87888C] tabular-nums">
                      <span className="font-semibold text-white">
                        {item.solved}
                      </span>
                      /{item.total} ({item.solo} solo)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#171821]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: DIFF_COLORS[item.difficulty],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Languages Used
              </h2>
              <p className="mt-0.5 text-xs text-[#87888C]">
                Accepted solutions by language
              </p>
            </div>
            <Code2 className="h-4 w-4 text-[#A9DFD8]" />
          </div>

          <div className="mt-4 space-y-3">
            {stats.languageBreakdown.map((lang) => {
              const pct =
                totalLangSolves > 0
                  ? Math.round((lang.count / totalLangSolves) * 100)
                  : 0;
              return (
                <div
                  key={lang.language}
                  className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {lang.label}
                    </span>
                    <span className="font-mono text-[11px] text-[#A9DFD8] tabular-nums">
                      {lang.count} solved ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2B2B36]">
                    <div
                      className="h-full rounded-full bg-[#A9DFD8]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Consistency Heatmap */}
      <ActivityHeatmap activities={stats.activities} />

      {/* System Design & Projects Readiness */}
      {stats.systemDesign && (
        <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
          <div className="mb-4 flex items-center gap-2">
            <Blocks className="h-4 w-4 text-[#A9DFD8]" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                System Design &amp; Projects Readiness
              </h2>
              <p className="text-xs text-[#87888C]">
                Fundamentals, Java OOP &amp; LLD, HLD Case Studies, and
                Capstones
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Design Playbooks",
                val: `${stats.systemDesign.playbooksDone}/${stats.systemDesign.playbooksTotal}`,
              },
              {
                label: "LLD Solo Verified",
                val: `${stats.systemDesign.lldSolo}/${stats.systemDesign.lldTotal}`,
              },
              {
                label: "HLD Designs Reviewed",
                val: `${stats.systemDesign.hldReviewed}/${stats.systemDesign.hldTotal}`,
              },
              {
                label: "Projects & Capstones",
                val: `${stats.systemDesign.projectsDone}/${stats.systemDesign.projectsTotal}`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3.5"
              >
                <p className="text-[11px] text-[#87888C]">{item.label}</p>
                <p className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                  {item.val}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 16-Pattern Mastery Grid */}
      <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
        <div className="mb-4 flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#A9DFD8]" />
          <div>
            <h2 className="text-sm font-semibold text-white">
              16-Pattern DSA Mastery
            </h2>
            <p className="text-xs text-[#87888C]">
              Pattern-by-pattern breakdown (solo vs total solved)
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.patternBreakdown.map((pat) => {
            const pct =
              pat.total > 0 ? Math.round((pat.solved / pat.total) * 100) : 0;
            return (
              <div
                key={pat.slug}
                className="rounded-xl border border-[#2C2D3A] bg-[#171821] p-3"
              >
                <p className="truncate text-xs font-semibold text-zinc-100">
                  {pat.name}
                </p>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-[#87888C] tabular-nums">
                  <span>
                    {pat.solved}/{pat.total}
                  </span>
                  <span className="text-[#A9DFD8]">{pat.solo} solo</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2B2B36]">
                  <div
                    className="h-full rounded-full bg-[#A9DFD8]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Verified Solves */}
      <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5">
        <h2 className="text-sm font-semibold text-white">
          Recent Accepted Solves
        </h2>
        <p className="mt-0.5 text-xs text-[#87888C]">
          Latest verified problems (private code &amp; notes are never shown)
        </p>

        {stats.recentSolves.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[#2C2D3A] bg-[#171821] p-4 text-xs text-[#87888C]">
            No solved problems yet. Complete your first DSA problem to populate
            this feed!
          </p>
        ) : (
          <div className="mt-3 divide-y divide-[#2C2D3A] rounded-xl border border-[#2C2D3A] bg-[#171821]">
            {stats.recentSolves.map((item) => (
              <div
                key={item.slug}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {item.solvedSolo ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#A9DFD8]" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FEB95A]" />
                  )}
                  <span className="font-medium text-zinc-100">
                    {item.title}
                  </span>
                  <span className="rounded bg-[#21222D] px-2 py-0.5 text-[10px] text-[#87888C]">
                    {item.patternName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                      item.solvedSolo
                        ? "bg-[#A9DFD8]/15 text-[#A9DFD8]"
                        : "bg-[#FEB95A]/15 text-[#FEB95A]"
                    }`}
                  >
                    {item.solvedSolo ? "Solo" : "Assisted"}
                  </span>
                  <DifficultyBadge difficulty={item.difficulty} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
