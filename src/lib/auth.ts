import { auth, currentUser } from "@clerk/nextjs/server";

export interface AuthContext {
  userId: string | null;
  email: string | null;
  clerkEnabled: boolean;
}

export function getClerkPublishableKey(): string {
  return process.env.CLERK_PUBLISHABLE_KEY?.trim() || "";
}

export function isClerkConfigured(): boolean {
  return Boolean(
    getClerkPublishableKey() && process.env.CLERK_SECRET_KEY?.trim()
  );
}

/**
 * Zero-latency local JWT session reader.
 * Reads `userId` (JWT `sub`) and `email` directly from Clerk's cryptographically
 * verified session JWT without making an extra network call to Clerk's API.
 */
export async function getAuthContext(): Promise<AuthContext> {
  if (!isClerkConfigured()) {
    return {
      userId: "local-dev-user",
      email: null,
      clerkEnabled: false,
    };
  }

  const session = await auth();
  const claims = (session.sessionClaims ?? {}) as Record<string, unknown>;

  const email =
    typeof claims.email === "string"
      ? claims.email
      : typeof claims.primary_email === "string"
        ? claims.primary_email
        : null;

  return {
    userId: session.userId ?? null,
    email,
    clerkEnabled: true,
  };
}

/**
 * Returns the authenticated Clerk `userId` (immutable DB foreign key)
 * or `null` if unauthenticated when Clerk is active.
 */
export async function getAuthenticatedUserId(): Promise<string | null> {
  const ctx = await getAuthContext();
  return ctx.userId;
}

/**
 * Resolves the signed-in user's full display name and default avatar URL from Clerk
 * without ever exposing their email address.
 */
export async function getAuthenticatedAccountMeta(): Promise<{
  displayName: string;
  imageUrl: string;
}> {
  if (!isClerkConfigured()) {
    return { displayName: "Local Developer", imageUrl: "" };
  }

  try {
    const user = await currentUser();
    if (!user) return { displayName: "", imageUrl: "" };

    const imageUrl =
      typeof user.imageUrl === "string" &&
      user.imageUrl.startsWith("https://") &&
      user.imageUrl.length <= 300
        ? user.imageUrl
        : "";

    const full =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    if (full) {
      return { displayName: full.slice(0, 60), imageUrl };
    }

    const primaryEmail = user.emailAddresses.find(
      (e) => e.id === user.primaryEmailAddressId
    )?.emailAddress;
    if (primaryEmail) {
      const localPart = primaryEmail.split("@")[0] ?? "";
      const derived = localPart
        .replace(/[._-]+/g, " ")
        .replace(/\d+$/g, "")
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .slice(0, 60);
      return { displayName: derived, imageUrl };
    }

    return { displayName: "", imageUrl };
  } catch {
    // Ignore transient Clerk lookup errors
  }

  return { displayName: "", imageUrl: "" };
}

export async function getAuthenticatedDisplayName(): Promise<string> {
  const meta = await getAuthenticatedAccountMeta();
  return meta.displayName;
}
