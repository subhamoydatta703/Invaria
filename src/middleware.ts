import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

function isAuthPath(pathname: string): boolean {
  return pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");
}

function isPublicPath(pathname: string): boolean {
  return (
    isAuthPath(pathname) ||
    pathname.startsWith("/invaria/profile/") ||
    pathname === "/api/system/status" ||
    pathname === "/api/runner/execute" ||
    pathname === "/api/runner/warmup"
  );
}

export default clerkMiddleware(
  async (auth, req) => {
    // General website-wide rate limit
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("x-real-ip") ||
      "local";
    const rl = checkRateLimit(`mw:${ip}`, "web");
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rl.resetSeconds) } }
      );
    }

    // Skip auth enforcement if Clerk keys aren't configured yet in local dev
    if (
      !process.env.CLERK_PUBLISHABLE_KEY?.trim() ||
      !process.env.CLERK_SECRET_KEY?.trim()
    ) {
      return;
    }

    const { pathname } = req.nextUrl;
    const { userId } = await auth();

    // If already signed in and visiting /sign-in or /sign-up, go straight to Dashboard
    if (userId && isAuthPath(pathname)) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Protect all non-public routes via Clerk's official auth.protect()
    if (!isPublicPath(pathname)) {
      await auth.protect();
    }
  },
  {
    publishableKey: process.env.CLERK_PUBLISHABLE_KEY?.trim() || undefined,
    signInUrl: process.env.CLERK_SIGN_IN_URL || "/sign-in",
    signUpUrl: process.env.CLERK_SIGN_UP_URL || "/sign-up",
    // Tolerate up to 90s local clock drift in dev; standard 5s in production
    clockSkewInMs: process.env.NODE_ENV === "development" ? 90_000 : 5_000,
  }
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
