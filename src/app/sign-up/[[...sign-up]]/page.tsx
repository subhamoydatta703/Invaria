import { redirect } from "next/navigation";
import { AuthLanding } from "@/components/AuthLanding";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && userId) {
    redirect("/");
  }

  return <AuthLanding mode="sign-up" />;
}
