import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Navbar } from "@/components/Navbar";
import { isClerkConfigured } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Invaria — Pattern-Wise DSA Mastery",
  description:
    "Pattern-wise DSA mastery workspace built around deep struggle, progressive hints, Socratic AI deep-dives, multi-language execution (Java, TypeScript, Python), and transfer verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkEnabled = isClerkConfigured();

  const bodyContent = (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <Navbar clerkEnabled={clerkEnabled} />
        {children}
      </body>
    </html>
  );

  if (clerkEnabled) {
    return (
      <ClerkProvider
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        signInFallbackRedirectUrl="/"
        signUpFallbackRedirectUrl="/"
      >
        {bodyContent}
      </ClerkProvider>
    );
  }

  return bodyContent;
}
