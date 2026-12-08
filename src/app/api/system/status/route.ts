import { NextResponse } from "next/server";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { detectLocalRuntimes } from "@/lib/runner";

export async function GET() {
  const [runtimes] = await Promise.all([detectLocalRuntimes()]);
  const ai = getAiProviderStatus();
  const codeRunnerProvider = (
    process.env.CODE_RUNNER_PROVIDER || "local"
  ).toLowerCase();

  return NextResponse.json({
    codeRunner: {
      provider: codeRunnerProvider,
      judge0Configured: Boolean(process.env.JUDGE0_API_URL?.trim()),
      runtimes,
    },
    ai,
  });
}
