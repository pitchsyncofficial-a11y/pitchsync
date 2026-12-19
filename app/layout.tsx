import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClubLogoBackdrop } from "@/components/ClubLogoBackdrop";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_TITLE =
  "CalcioNote（カルチョノート）｜セリエA試合日程・日本語実況＆カレンダー自動同期";
const SITE_DESCRIPTION =
  "セリエA特化メディア「CalcioNote（カルチョノート）」。日本語実況・解説、放送・配信ガイド、現地ニュース、Googleカレンダー＆iPhoneカレンダー同期に対応。";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://pitchsync-ebon.vercel.app");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#111113",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "CalcioNote",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "CalcioNote（カルチョノート）",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: "CalcioNote",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full w-full max-w-full overflow-x-hidden antialiased`}
    >
      <body className="relative min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-[#111113] text-[#F4F4F5] selection:bg-[#F4F4F5]/20 selection:text-[#F4F4F5]">
        <ClubLogoBackdrop />
        <div className="relative z-10 flex min-h-full w-full max-w-full flex-1 flex-col overflow-x-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
