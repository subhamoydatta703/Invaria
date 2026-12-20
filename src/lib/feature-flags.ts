export function isSystemDesignEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_SYSTEM_DESIGN_ENABLED === "true") {
    return true;
  }
  if (process.env.NEXT_PUBLIC_SYSTEM_DESIGN_ENABLED === "false") {
    return false;
  }
  // Automatically visible in local dev (`bun run dev`), gated ("Coming Soon") in production builds
  return process.env.NODE_ENV === "development";
}
