import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { StatsProvider } from "@/components/game/StatsContext";
import { StatsModal } from "@/components/game/StatsModal";
import { AnalyticsScripts } from "@/components/Analytics";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://middlewordgame.win";
const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Middle Word Game – Play Free Daily & Unlimited",
    template: "%s | MiddleWordGame.win",
  },
  description:
    "Play Middle Word Game online for free. Guess the hidden word between two words in alphabetical order. Enjoy daily puzzles, unlimited games and fun word challenges.",
  applicationName: "Middle Word Game",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Middle Word Game",
    title: "Middle Word Game – Play Free Daily & Unlimited",
    description:
      "Find the hidden English word between two alphabetical boundaries. Play Daily or Unlimited for free—no downloads, no sign-up.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Middle Word Game – Find the Hidden Word Daily or Unlimited",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Middle Word Game – Play Free Daily & Unlimited",
    description:
      "Find the hidden English word between two alphabetical boundaries. Free to play daily or unlimited.",
    images: ["/og-image.png"],
  },
  verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${spaceGrotesk.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var raw=localStorage.getItem('mw:v1:settings');if(raw){var s=JSON.parse(raw);if(s&&s.theme==='dark'){document.documentElement.dataset.theme='dark';}}}catch(e){}})();`,
          }}
        />
        <AnalyticsScripts />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-[#172D24]">
        <StatsProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <StatsModal />
        </StatsProvider>
      </body>
    </html>
  );
}
