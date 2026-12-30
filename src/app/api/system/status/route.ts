import { NextResponse } from "next/server";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { detectLocalRuntimes } from "@/lib/runner";

/**
 * Public-safe health status endpoint.
 * Never exposes API keys, environment variable names, internal model strings,
 * or host binary versions.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("ping") === "1") {
    return NextResponse.json({ ok: true });
  }

  const runnerProvider = (
    process.env.CODE_RUNNER_PROVIDER || "local"
  ).toLowerCase();

  let codeExecutionReady = false;
  if (runnerProvider === "judge0") {
    codeExecutionReady = Boolean(process.env.JUDGE0_API_URL?.trim());
  } else if (runnerProvider === "remote") {
    codeExecutionReady = Boolean(
      process.env.REMOTE_RUNNER_URL?.trim() &&
        process.env.REMOTE_RUNNER_SECRET?.trim()
    );
  } else {
    const runtimes = await detectLocalRuntimes();
    codeExecutionReady = runtimes.some((r) => r.available);
  }

  const ai = getAiProviderStatus();
  const aiTutorReady = ai.groq.configured || ai.openrouter.configured;

  return NextResponse.json({
    codeExecutionReady,
    aiTutorReady,
    supportedLanguages: ["java", "cpp", "typescript", "python"],
  });
}
