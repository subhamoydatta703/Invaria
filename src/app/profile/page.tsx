import { redirect } from "next/navigation";
import { ProfileSettingsClient } from "@/components/ProfileSettingsClient";
import { PublicProfileView } from "@/components/PublicProfileView";
import { getAuthContext, getAuthenticatedAccountMeta } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getPublicProfileStats,
  MAX_USERNAME_CHANGES,
  type PublicProfileInfo,
} from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && !userId) {
    redirect("/sign-in");
  }
  const activeUserId = userId ?? "local-dev-user";

  const [record, stats, accountMeta] = await Promise.all([
    prisma.userProfile.findUnique({
      where: { userId: activeUserId },
      select: {
        username: true,
        usernameChanges: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
      },
    }),
    getPublicProfileStats(activeUserId),
    getAuthenticatedAccountMeta(),
  ]);

  const profileInfo: PublicProfileInfo | null = record
    ? {
        username: record.username,
        displayName: record.displayName || accountMeta.displayName,
        avatarUrl: record.avatarUrl,
        bio: record.bio,
        joinedAt: record.createdAt.toISOString(),
      }
    : null;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Your Profile
        </h1>
        <p className="mt-1 text-sm text-[#87888C]">
          Claim your shareable{" "}
          <span className="font-mono text-[#A9DFD8]">
            /invaria/profile/username
          </span>{" "}
          link and inspect your verified mastery stats.
        </p>
      </div>

      <ProfileSettingsClient
        initialProfile={profileInfo}
        initialUsernameChanges={record?.usernameChanges ?? 0}
        maxUsernameChanges={MAX_USERNAME_CHANGES}
        accountDisplayName={accountMeta.displayName}
        accountImageUrl={accountMeta.imageUrl}
      />

      <div className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#87888C]">
          Live Stats Preview
        </h2>
        <PublicProfileView profile={profileInfo} stats={stats} isOwner embedded />
      </div>
    </main>
  );
}
