import { AuthLanding } from "@/components/AuthLanding";
import { scheduleServerRunnerWarmup } from "@/lib/runner/warmup-worker";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  scheduleServerRunnerWarmup();
  return <AuthLanding mode="sign-up" />;
}
