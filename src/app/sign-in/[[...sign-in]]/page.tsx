import { redirect } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { InvariaLogo } from "@/components/InvariaLogo";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignInPage() {
  const { userId, clerkEnabled } = await getAuthContext();
  if (clerkEnabled && userId) {
    redirect("/");
  }

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <InvariaLogo className="h-11 w-11" />
        <h1 className="mt-3 text-xl font-bold tracking-tight text-zinc-100">
          Sign in to Invaria
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Continue with Google to sync your DSA pattern mastery, heatmap, and
          study sessions.
        </p>
      </div>
      <SignIn
        routing="path"
        path="/sign-in"
        signUpUrl="/sign-up"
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
