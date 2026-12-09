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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060913",
};

export const metadata: Metadata = {
  applicationName: "PitchSync",
  title: "PitchSync | 欧州サッカー日程をGoogleカレンダーへ全自動同期",
  description:
    "推しクラブ・日本人選手の欧州サッカー全大会（リーグ戦・CL・EL・ECL・カップ戦）の試合日程を、日本時間・配信先情報・スコア付きでGoogleカレンダーへ全自動同期。",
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
