import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { AppShell } from "@/components/AppShell";
import { getClerkPublishableKey, isClerkConfigured } from "@/lib/auth";
import "./globals.css";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Invaria — DSA & System Design Mastery",
  description:
    "Deliberate engineering mastery workspace for pattern-wise DSA, Java OOP & runnable Low-Level Design, High-Level System Design with a gated Staff-Engineer AI Interviewer, and real-world projects.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkEnabled = isClerkConfigured();
  const publishableKey = getClerkPublishableKey();
  const signInUrl = process.env.CLERK_SIGN_IN_URL || "/sign-in";
  const signUpUrl = process.env.CLERK_SIGN_UP_URL || "/sign-up";

  const bodyContent = (
    <html
      lang="en"
      className={`dark ${fontSans.variable} ${fontMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#171821] font-sans text-[#F4F5F7] antialiased selection:bg-[#A9DFD8]/30 selection:text-[#A9DFD8]">
        <AppShell clerkEnabled={clerkEnabled}>{children}</AppShell>
      </body>
    </html>
  );

  if (clerkEnabled) {
    return (
      <ClerkProvider
        publishableKey={publishableKey}
        signInUrl={signInUrl}
        signUpUrl={signUpUrl}
        signInFallbackRedirectUrl="/"
        signUpFallbackRedirectUrl="/"
      >
        {bodyContent}
      </ClerkProvider>
    );
  }

  return bodyContent;
}
