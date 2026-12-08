import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { Flame } from "lucide-react";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignUpPage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && userId) {
    redirect("/");
  }

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <Flame className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-zinc-100">
          Create your Invaria account
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Sign up with Google to track your 10-step DSA mastery loop across
          devices.
        </p>
      </div>
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        fallbackRedirectUrl="/"
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-zinc-900 border border-zinc-800 shadow-2xl",
          },
        }}
      />
    </main>
  );
}
