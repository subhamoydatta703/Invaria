import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { InvariaLogo } from "@/components/InvariaLogo";
import { PublicProfileView } from "@/components/PublicProfileView";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getPublicProfileStats,
  normalizeUsername,
  type PublicProfileInfo,
} from "@/lib/profile";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const normalized = normalizeUsername(username);
  const record = await prisma.userProfile.findUnique({
    where: { username: normalized },
    select: { username: true, displayName: true, bio: true },
  });

  if (!record) {
    return {
      title: "Profile Not Found — Invaria",
      robots: { index: false, follow: false },
    };
  }

  const label = record.displayName
    ? `${record.displayName} (@${record.username})`
    : `@${record.username}`;

  return {
    title: `${label} · Invaria Profile`,
    description:
      record.bio ||
      `Verified solo DSA pattern mastery, consistency heatmap, and System Design readiness on Invaria.`,
  };
}

export default async function PublicUserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const [{ username }, { userId }] = await Promise.all([
    params,
    getAuthContext(),
  ]);
  const normalized = normalizeUsername(username);

  const record = await prisma.userProfile.findUnique({
    where: { username: normalized },
    select: {
      userId: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      bio: true,
      createdAt: true,
    },
  });

  if (!record) {
    notFound();
  }

  const isOwner = Boolean(userId && userId === record.userId);
  const stats = await getPublicProfileStats(record.userId);

  const profileInfo: PublicProfileInfo = {
    username: record.username,
    displayName: record.displayName,
    avatarUrl: record.avatarUrl,
    bio: record.bio,
    joinedAt: record.createdAt.toISOString(),
  };

  return (
    <div className="min-h-screen bg-[#171821] text-[#F4F5F7]">
      {/* Clean standalone public header — visitors only see this public profile */}
      <header className="sticky top-0 z-20 border-b border-[#2C2D3A]/80 bg-[#171821]/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <InvariaLogo className="h-8 w-8 shrink-0" />
            <div className="leading-none">
              <span className="block text-sm font-bold tracking-tight text-white">
                Invaria
              </span>
              <span className="text-[10px] text-[#87888C]">
                Verified Engineering Profile
              </span>
            </div>
          </Link>

          <Link
            href={userId ? "/" : "/sign-in"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-3.5 py-1.5 text-xs font-semibold text-[#171821] transition hover:opacity-90"
          >
            {userId ? "Open Dashboard" : "Practice on Invaria"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="px-4 py-6 sm:px-6 sm:py-8">
        <PublicProfileView
          profile={profileInfo}
          stats={stats}
          isOwner={isOwner}
        />
      </main>
    </div>
  );
}
