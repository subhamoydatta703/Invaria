export function formatRuntimeMs(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "< 1 ms";
  if (ms < 0.01) return "< 0.01 ms";
  if (ms < 1) return `${Number(ms.toFixed(2))} ms`;
  if (ms < 10) return `${Number(ms.toFixed(1))} ms`;
  return `${Math.round(ms)} ms`;
}
