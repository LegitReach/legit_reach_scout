import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import AuthHeader from "@/components/AuthHeader";
import "./globals.css";
import { CSPostHogProvider, PostHogPageView } from "@/providers/posthog";
import { Suspense } from "react";
import AnalyticsScripts from "@/components/AnalyticsScripts";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const SITE_TITLE = "LegitReach | Zero-setup AI agent on WhatsApp";
const SITE_DESCRIPTION =
  "LegitBot is a zero-setup AI agent on WhatsApp for non-techies. Say hi to get reminders, daily news and answers. No app, no setup.";
const OG_IMAGE = {
  url: "/og-legitbot-whatsapp.png",
  width: 1200,
  height: 630,
  alt: "LegitReach: the zero-setup AI agent, right on WhatsApp.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.legitreach.com"),
  title: {
    default: SITE_TITLE,
    template: "%s | LegitReach",
  },
  description: SITE_DESCRIPTION,
  applicationName: "LegitReach",
  openGraph: {
    siteName: "LegitReach",
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    site: "@get_LegitReach",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={outfit.className}>
      <head />
      <body>
        <AnalyticsScripts />
        <CSPostHogProvider>
          <ClerkProvider>
            <Suspense fallback={null}>
              <PostHogPageView />
            </Suspense>
                <AuthHeader />
                {children}
          </ClerkProvider>
        </CSPostHogProvider>
      </body>
    </html>
  );
}
