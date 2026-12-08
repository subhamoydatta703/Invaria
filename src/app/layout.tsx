import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { AppShell } from "@/components/AppShell";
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-[#171821] text-[#F4F5F7] antialiased selection:bg-[#A9DFD8]/30 selection:text-[#A9DFD8]">
        <AppShell clerkEnabled={clerkEnabled}>{children}</AppShell>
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
