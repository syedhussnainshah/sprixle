import type { Metadata } from "next";
import "./globals.css";
import RootLayoutClient from "@/components/layout/RootLayoutClient";
import { ConditionalLayout } from "@/components/layout";
import { ToastProvider } from "@/components/ui";
import { AuthProvider } from "@/contexts/AuthContext";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SupabaseProvider from "./providers/SupabaseProvider";

export const metadata: Metadata = {
  title: "Sprixle - Wellness Journey Support",
  description:
    "Sprixle supports therapists, coaches, clients, and anyone on a wellness journey with personalized prompts, honest feedback, and a warm micro-coach companion.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <ToastProvider>
            <ConditionalLayout>
              <RootLayoutClient>
                <SpeedInsights />
                <SupabaseProvider>{children}</SupabaseProvider>
              </RootLayoutClient>
            </ConditionalLayout>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
