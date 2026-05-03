import type { Metadata } from "next";
import { Geist, DM_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const dmMono = DM_Mono({
  weight: ["300", "400", "500"],
  variable: "--font-dm-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ant's Book — Playbook to Stay Forever Stuck in Profit",
  description: "9 brutalist trading laws for crypto. Portfolio rules, entry and exit strategies, stop losses, and risk mindset — all in one interactive card deck.",
  keywords: ["crypto trading", "trading rules", "meme coins", "portfolio management", "ants", "ant's book", "trading playbook", "antsmaxxing", "crypto strategy"],
  authors: [{ name: "Ant", url: "https://x.com/antsmaxxing" }],
  metadataBase: new URL("https://ants-book.vercel.app"),
  alternates: {
    canonical: "/",
  },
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
    title: "Ant's Book",
    description: "Playbook to stay forever stuck in profit.",
    url: "https://ants-book.vercel.app",
    siteName: "Ant's Book",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ant's Book",
    description: "Playbook to stay forever stuck in profit.",
    creator: "@antsmaxxing",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${dmMono.variable} h-full antialiased`}
      style={{ colorScheme: 'light only' }}
    >
      <head>
        <meta name="color-scheme" content="light only" />
      </head>
      <body className="min-h-full flex flex-col font-mono text-black overflow-hidden">{children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
