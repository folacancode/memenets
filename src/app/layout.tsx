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
  title: "Memenets — Stay Forever Stuck in Profit",
  description: "9 tenets of trading memecoins in crypto.",
  keywords: ["crypto trading", "trading rules", "meme coins", "portfolio management", "tenet", "tenets", "trading playbook", "10x", "crypto strategy"],
  authors: [{ name: "Folarin", url: "https://x.com/xp1foe" }],
  metadataBase: new URL("https://memenets.vercel.app"),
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
    title: "Memenets",
    description: "Playbook to stay forever stuck in profit.",
    url: "https://memenets.vercel.app",
    siteName: "Memenets",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Folarin",
    description: "Memecoin Tenets",
    creator: "@xp1foe",
  },
  // Dark-mode extensions (Dark Reader, Night Eye) are asked to leave the colours alone
  other: {
    "darkreader-lock": "true",
    nighteye: "disabled",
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
