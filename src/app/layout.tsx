import type { Metadata } from "next";
import "./globals.css";
import { OstProvider } from "@/components/OstContext";
import { GlimmerPassWidget } from "@/components/GlimmerPassWidget";
import { FirebaseAuthProvider } from "@/lib/firebase";
import { FirebaseAuthModal } from "@/components/FirebaseAuthModal";

export const metadata: Metadata = {
  title: "GlimmerFall — The Fractured Nexus | Universe, Manga & OST",
  description:
    "Welcome to the universe of GlimmerFall. Watch the trailer, listen to the built-in OST, explore the four factions, and read the Fractured Nexus manga.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#05060b] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <FirebaseAuthProvider worldId="manga">
          <OstProvider>
          {children}
          <GlimmerPassWidget />
                  <FirebaseAuthModal />
          </OstProvider>
        </FirebaseAuthProvider>
      </body>
    </html>
  );
}
