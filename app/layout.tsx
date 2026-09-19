import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Suspense } from "react";

import { AnalyticsTracker } from "@/components/system/analytics";
import { DeferredFingerprintVisitor } from "@/components/system/analytics/deferred-visitor";
import { NavigationLoader } from "./_shared/navigation/navigation-loader";
import { PathMemoryTracker } from "./_shared/navigation/path-memory-tracker";
import { ScrollToTopButton } from "./_shared/scroll/scroll-to-top-button";
import { getFeedAlternates, JsonLd, getRootSiteJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { PRIESTACY_ENABLED, priestacyFont } from "@/lib/display-font";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
/*
 * Optional display font: set NEXT_PUBLIC_DISPLAY_FONT=priestacy to render
 * the home page name ("Umar Pathan") in Priestacy (SRON Studio — personal-
 * use licence, which suits a personal portfolio). The swap is scoped to
 * that single <h1> via lib/display-font.ts; every other title keeps the
 * default Instrument Serif (OFL) below.
 */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif-display",
  weight: "400",
  display: "swap",
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.displayName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.displayName,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  publisher: siteConfig.author.name,
  keywords: [...siteConfig.keywords],
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.displayName,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.author.name} (${siteConfig.author.alternateName}), ${siteConfig.author.jobTitle}`,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: siteConfig.author.twitter,
    site: siteConfig.author.twitter,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: `${siteConfig.author.name} (${siteConfig.author.alternateName}), ${siteConfig.author.jobTitle}`,
      },
    ],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  alternates: getFeedAlternates(),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${PRIESTACY_ENABLED ? priestacyFont.variable : ""} h-full antialiased selection:bg-neutral-800 selection:text-white`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col overflow-x-hidden"
      >
        {/* Warm up the two analytics origins before first-byte JS runs.
            React 19 hoists these <link> tags into <head>. */}
        <link rel="preconnect" href="https://ap.api.fpjs.io" />
        <link rel="preconnect" href="https://us.i.posthog.com" />
        <link rel="preconnect" href="https://us-assets.i.posthog.com" />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:border focus:border-neutral-200 focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-neutral-900 focus:shadow-lg"
        >
          Skip to content
        </a>

        <JsonLd data={getRootSiteJsonLd()} />
        {children}
        {/* Fingerprint identification + PostHog both load off the critical
            path (idle / on-demand) — telemetry never blocks first paint. */}
        <DeferredFingerprintVisitor />
        <AnalyticsTracker />
        <Suspense fallback={null}>
          <PathMemoryTracker />
        </Suspense>
        <NavigationLoader />
        <ScrollToTopButton />
      </body>
    </html>
  );
}
