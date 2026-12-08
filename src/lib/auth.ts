import { auth } from "@clerk/nextjs/server";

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
