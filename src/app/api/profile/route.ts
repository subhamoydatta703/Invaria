import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  getAuthenticatedAccountMeta,
  getAuthenticatedUserId,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  MAX_USERNAME_CHANGES,
  sanitizeAvatarUrl,
  validateUsername,
} from "@/lib/profile";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function GET() {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.userProfile.findUnique({
    where: { userId },
    select: {
      username: true,
      usernameChanges: true,
      displayName: true,
      avatarUrl: true,
      bio: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    profile: profile
      ? {
          username: profile.username,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
          joinedAt: profile.createdAt.toISOString(),
        }
      : null,
    usernameChanges: profile?.usernameChanges ?? 0,
    maxUsernameChanges: MAX_USERNAME_CHANGES,
  });
}

export async function PUT(req: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = enforceRateLimit(req, "web", userId);
  if (limited) return limited;

  try {
    const body = (await req.json()) as {
      username?: unknown;
      displayName?: unknown;
      bio?: unknown;
      avatarUrl?: unknown;
    };

    const userCheck = validateUsername(
      typeof body.username === "string" ? body.username : ""
    );
    if (!userCheck.ok || !userCheck.username) {
      return NextResponse.json(
        { error: userCheck.error || "Invalid username." },
        { status: 400 }
      );
    }

    const avatarCheck = sanitizeAvatarUrl(body.avatarUrl);
    if (!avatarCheck.ok) {
      return NextResponse.json({ error: avatarCheck.error }, { status: 400 });
    }

    const rawDisplayName =
      typeof body.displayName === "string"
        ? body.displayName.trim().slice(0, 60)
        : "";
    const bio =
      typeof body.bio === "string" ? body.bio.trim().slice(0, 280) : "";

    const [previous, taken, accountMeta] = await Promise.all([
      prisma.userProfile.findUnique({
        where: { userId },
        select: { username: true, usernameChanges: true },
      }),
      prisma.userProfile.findUnique({
        where: { username: userCheck.username },
        select: { userId: true },
      }),
      rawDisplayName ? Promise.resolve(null) : getAuthenticatedAccountMeta(),
    ]);

    const isChangingUsername = Boolean(
      previous && previous.username !== userCheck.username
    );

    if (
      isChangingUsername &&
      (previous?.usernameChanges ?? 0) >= MAX_USERNAME_CHANGES
    ) {
      return NextResponse.json(
        {
          error: `You have already used all ${MAX_USERNAME_CHANGES} allowed username changes.`,
        },
        { status: 403 }
      );
    }

    // Check username availability (excluding the current user's own profile)
    if (taken && taken.userId !== userId) {
      return NextResponse.json(
        { error: "That username is already taken. Please pick another." },
        { status: 409 }
      );
    }

    const nextUsernameChanges = isChangingUsername
      ? (previous?.usernameChanges ?? 0) + 1
      : previous?.usernameChanges ?? 0;

    const displayName = rawDisplayName || accountMeta?.displayName || "";

    // Overwriting `username` on the user's unique UserProfile row removes the old
    // username from Turso immediately and frees it for other users.
    const saved = await prisma.userProfile.upsert({
      where: { userId },
      update: {
        username: userCheck.username,
        usernameChanges: nextUsernameChanges,
        displayName,
        avatarUrl: avatarCheck.value,
        headline: "",
        bio,
        githubUrl: "",
        linkedinUrl: "",
        websiteUrl: "",
        isPublic: true,
      },
      create: {
        userId,
        username: userCheck.username,
        usernameChanges: 0,
        displayName,
        avatarUrl: avatarCheck.value,
        headline: "",
        bio,
        githubUrl: "",
        linkedinUrl: "",
        websiteUrl: "",
        isPublic: true,
      },
      select: {
        username: true,
        usernameChanges: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
      },
    });

    if (previous?.username && previous.username !== saved.username) {
      revalidatePath(`/invaria/profile/${previous.username}`);
    }
    revalidatePath(`/invaria/profile/${saved.username}`);
    revalidatePath("/profile");

    return NextResponse.json({
      profile: {
        username: saved.username,
        displayName: saved.displayName,
        avatarUrl: saved.avatarUrl,
        bio: saved.bio,
        joinedAt: saved.createdAt.toISOString(),
      },
      usernameChanges: saved.usernameChanges,
      maxUsernameChanges: MAX_USERNAME_CHANGES,
    });
  } catch (err) {
    // Handle atomic DB unique-constraint race condition cleanly
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "That username is already taken. Please pick another." },
        { status: 409 }
      );
    }
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Failed to save profile." },
      { status: 500 }
    );
  }
}
