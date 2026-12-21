import { AuthLanding } from "@/components/AuthLanding";
import { scheduleServerRunnerWarmup } from "@/lib/runner/warmup-worker";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  scheduleServerRunnerWarmup();
  return <AuthLanding mode="sign-in" />;
}
