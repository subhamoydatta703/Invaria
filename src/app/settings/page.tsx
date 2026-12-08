import { CheckCircle2, Cpu, KeyRound, Server, XCircle } from "lucide-react";
import { getAiProviderStatus } from "@/lib/ai/provider";
import { detectLocalRuntimes } from "@/lib/runner";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [runtimes] = await Promise.all([detectLocalRuntimes()]);
  const ai = getAiProviderStatus();
  const runnerProvider = (
    process.env.CODE_RUNNER_PROVIDER || "local"
  ).toLowerCase();
  const judge0Configured = Boolean(process.env.JUDGE0_API_URL?.trim());

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-50">
          Code Engine & AI Diagnostics
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Inspect your local Java / TypeScript / Python runtimes, Judge0
          deployment readiness, and Groq + OpenRouter AI fallback configuration.
        </p>
      </div>

      {/* Code Execution Engine */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Hybrid Code Execution Engine
            </h2>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300 uppercase">
            Active: {runnerProvider}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {runtimes.map((rt) => (
            <div
              key={rt.name}
              className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5"
            >
              <div>
                <p className="text-xs font-medium text-zinc-200">{rt.name}</p>
                <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                  {rt.version}
                </p>
              </div>
              {rt.available ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-400" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-lg border border-zinc-800/80 bg-zinc-950/60 p-3 text-xs text-zinc-400">
          <div className="flex items-center gap-2 font-medium text-zinc-300">
            <Server className="h-3.5 w-3.5 text-sky-400" />
            Judge0 Public Deployment Adapter:{" "}
            <span
              className={
                judge0Configured ? "text-emerald-400" : "text-zinc-500"
              }
            >
              {judge0Configured ? "Configured" : "Ready (not configured yet)"}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">
            When you publish Invaria later, set{" "}
            <code className="text-zinc-300">CODE_RUNNER_PROVIDER=judge0</code>{" "}
            and <code className="text-zinc-300">JUDGE0_API_URL</code> in your
            environment variables — no code changes required.
          </p>
        </div>
      </section>

      {/* AI Tutor Providers */}
      <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              AI Deep-Dive Tutor (Groq + OpenRouter Fallback)
            </h2>
          </div>
          <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-300 uppercase">
            Primary: {ai.primary}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">Groq</span>
              {ai.groq.configured ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Key detected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                  <XCircle className="h-3.5 w-3.5" /> Missing key
                </span>
              )}
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-zinc-400">
              Model: {ai.groq.model}
            </p>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200">
                OpenRouter (Free Tier)
              </span>
              {ai.openrouter.configured ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Key detected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                  <XCircle className="h-3.5 w-3.5" /> Missing key
                </span>
              )}
            </div>
            <p className="mt-1.5 font-mono text-[11px] text-zinc-400">
              Primary: {ai.openrouter.model}
            </p>
            <p className="mt-1 font-mono text-[10px] text-zinc-500">
              Fallbacks: {ai.openrouter.fallbackModels.join(", ")}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-zinc-800/80 bg-zinc-950 p-3.5">
          <p className="text-xs font-medium text-zinc-300">
            Configure in <code className="text-emerald-400">.env.local</code>{" "}
            (gitignored):
          </p>
          <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-zinc-400">
{`AI_PRIMARY_PROVIDER=groq   # or "openrouter"
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.3-70b-versatile

OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=openrouter/free`}
          </pre>
        </div>
      </section>
    </main>
  );
}
