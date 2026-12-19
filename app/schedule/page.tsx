import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarCheck2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SchedulePageClient } from "@/components/SchedulePageClient";
import {
  fetchPublicMatchGuides,
  getOptionalLoggedInUser,
} from "@/lib/match-guides-server";

export const metadata: Metadata = {
  title: "試合日程・日本語実況＆配信ガイド | CalcioNote（カルチョノート）",
  description:
    "セリエA・イタリア勢のCL/EL・コッパ・イタリアおよび欧州主要リーグ・日本人選手の試合日程、日本語実況・解説、放送配信先、1タップカレンダー追加に対応。",
};

async function ScheduleContent() {
  const [isLoggedIn, matches] = await Promise.all([
    getOptionalLoggedInUser(),
    fetchPublicMatchGuides(14),
  ]);

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      <SiteHeader isLoggedIn={isLoggedIn} />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
              MATCH SCHEDULE &amp; COMMENTARY
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
              試合日程・実況配信ガイド
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
              セリエAとイタリア勢の欧州カップ・国内杯を中心に、他リーグや日本人選手出場試合の日本語実況・配信先を掲載しています。気になる試合はログイン不要で1試合だけカレンダー追加も可能です。
            </p>
          </div>

          <Link
            href={isLoggedIn ? "/dashboard" : "/sync"}
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-3.5 py-2 text-xs font-bold text-[#F4F4F5] transition-colors hover:bg-[#222226]"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 text-[#A1A1AA]" />
            <span>全試合を自動同期する</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <SchedulePageClient matches={matches} />
      </main>

      <SiteFooter />
    </div>
  );
}

function ScheduleFallback() {
  return (
    <div className="flex min-h-screen flex-col bg-[#111113]">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-xl border border-[#2E2E32] bg-[#1A1A1D]" />
      </div>
    </div>
  );
}

export default function SchedulePage() {
  return (
    <Suspense fallback={<ScheduleFallback />}>
      <ScheduleContent />
    </Suspense>
  );
}
