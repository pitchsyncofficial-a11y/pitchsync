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

const SITE_TITLE = "PitchSync｜欧州サッカー試合日程をGoogleカレンダーに自動同期";
const SITE_DESCRIPTION =
  "推しクラブ・欧州5大リーグ日本人選手・日本代表（SAMURAI BLUE）の試合日程を、日本時間・配信先・スコア付きでGoogleカレンダーへ全自動同期。";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://pitchsync-ebon.vercel.app");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090D16",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "PitchSync",
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "PitchSync",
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
    title: "PitchSync",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full w-full max-w-full overflow-x-hidden antialiased`}
    >
      <body className="relative min-h-full w-full max-w-full overflow-x-hidden flex flex-col bg-[#060913] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
        <ClubLogoBackdrop />
        <div className="relative z-10 flex min-h-full w-full max-w-full flex-1 flex-col overflow-x-hidden">
          {children}
        </div>
      </body>
    </html>
  );
}
