import { redirect } from "next/navigation";
import { PreferencesClient } from "@/components/PreferencesClient";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { getAuthContext } from "@/lib/auth";
import { detectLocalRuntimes } from "@/lib/runner";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && !userId) {
    redirect("/sign-in");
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

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Preferences
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Customize your default coding language, struggle timer target, and
          early-hint safeguard.
        </p>
      </div>

      <PreferencesClient
        codeExecutionReady={codeExecutionReady}
        aiTutorReady={aiTutorReady}
      />
    </main>
  );
}
