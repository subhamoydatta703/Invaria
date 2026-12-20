export function isSystemDesignEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_SYSTEM_DESIGN_ENABLED === "false") {
    return false;
  }
  return true;
}
