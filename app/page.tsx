import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarCheck2, CalendarDays, Radio } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MatchGuideCard } from "@/components/MatchGuideCard";
import { TopNewsSection } from "@/components/TopNewsSection";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { SplashScreen } from "@/components/SplashScreen";
import {
  fetchPublicMatchGuides,
  getOptionalLoggedInUser,
} from "@/lib/match-guides-server";
import type { MatchGuideRecord } from "@/lib/match-guides";

function selectPickupMatches(allMatches: MatchGuideRecord[]): {
  items: MatchGuideRecord[];
  isFallbackMode: boolean;
} {
  // 1. セリエAで日本語実況あり OR 欧州カップ・国内杯のイタリア勢出場試合を優先抽出
  const primary = allMatches.filter(
    (m) =>
      (m.league_key === "serie_a" && m.audio_type === "jp") ||
      ((m.league_key === "uefa" || m.league_key === "coppa_italia") &&
        m.is_italian_club)
  );

  // 日本語実況ありのセリエA試合が1件以上、またはイタリア勢の欧州/カップ戦がある場合は優先採用
  const hasConfirmedJp = primary.some((m) => m.audio_type === "jp");
  if (primary.length > 0 && hasConfirmedJp) {
    return { items: primary.slice(0, 6), isFallbackMode: false };
  }

  // 2. 実況未確定（すべてtbd等）のタイミングでも空白にしない：今節のセリエA＋イタリア勢注目カードを表示
  const italianFallback = allMatches.filter(
    (m) =>
      m.league_key === "serie_a" ||
      m.league_key === "coppa_italia" ||
      m.is_italian_club
  );
  if (italianFallback.length > 0) {
    return { items: italianFallback.slice(0, 6), isFallbackMode: true };
  }

  // 3. セリエA登録前でも他リーグの試合があれば表示
  return { items: allMatches.slice(0, 6), isFallbackMode: true };
}

async function HomeContent() {
  const [isLoggedIn, allMatches] = await Promise.all([
    getOptionalLoggedInUser(),
    fetchPublicMatchGuides(10),
  ]);

  const { items: pickupMatches, isFallbackMode } =
    selectPickupMatches(allMatches);

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      <SiteHeader isLoggedIn={isLoggedIn} />

      <main className="relative z-10 flex-1">
        <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
          <Suspense fallback={null}>
            <AuthErrorBanner />
          </Suspense>
        </div>

        {/* ① 1段目：今週のピックアップ（日本語実況） */}
        <section
          aria-labelledby="pickup-heading"
          className="mx-auto w-full max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-9"
        >
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
                <Radio className="h-3.5 w-3.5 text-[#F4F4F5]" />
                <span>WEEKLY PICKUP</span>
              </div>
              <h1
                id="pickup-heading"
                className="mt-1 text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl"
              >
                {isFallbackMode
                  ? "今節のセリエA注目カード（実況確認中）"
                  : "今週のピックアップ（日本語実況）"}
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                セリエAの日本語実況カードと、CL・EL・コッパ・イタリアに出場するイタリア勢の最新日程をピックアップ。
              </p>
            </div>

            <Link
              href="/schedule"
              className="inline-flex w-fit shrink-0 items-center gap-1 text-xs font-bold text-[#D4D4D8] transition-colors hover:text-[#F4F4F5]"
            >
              <span>すべての試合日程を見る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {pickupMatches.length === 0 ? (
            <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] px-6 py-10 text-center">
              <CalendarDays className="mx-auto h-7 w-7 text-[#A1A1AA]" />
              <p className="mt-3 text-sm font-bold text-[#F4F4F5]">
                今節のセリエA注目カードを準備中です
              </p>
              <p className="mt-1.5 text-xs text-[#A1A1AA]">
                試合日程・実況解説が登録され次第こちらに表示されます。推しクラブの全日程同期は「カレンダー同期」からすぐにご利用いただけます。
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#27272A] px-4 py-2 text-xs font-bold text-[#D4D4D8] transition-colors hover:bg-[#323236] hover:text-[#F4F4F5]"
                >
                  <span>試合日程ページを見る</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/sync"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-4 py-2 text-xs font-bold text-[#111113] transition-colors hover:bg-white"
                >
                  <span>カレンダー自動同期を使う</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                {pickupMatches.map((match) => (
                  <MatchGuideCard
                    key={match.id}
                    match={match}
                    showDateInHeader
                    calendarButtonLabel="1試合だけカレンダーに追加"
                  />
                ))}
              </div>

              <div className="mt-5 flex justify-end">
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-4 py-2.5 text-xs font-bold text-[#F4F4F5] transition-colors hover:bg-[#222226]"
                >
                  <span>すべての試合日程を見る</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </>
          )}
        </section>

        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="h-px w-full bg-[#2E2E32]" />
        </div>

        {/* ② 2段目：トップニュース（Phase 2 接続用に分離） */}
        <TopNewsSection />

        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="h-px w-full bg-[#2E2E32]" />
        </div>

        {/* ③ 3段目：カレンダー同期 */}
        <section
          aria-labelledby="calendar-sync-heading"
          className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
        >
          <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-2">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
                  <CalendarCheck2 className="h-3.5 w-3.5 text-[#F4F4F5]" />
                  <span>AUTO CALENDAR SYNC</span>
                </p>
                <h2
                  id="calendar-sync-heading"
                  className="text-xl font-extrabold leading-snug tracking-tight text-[#F4F4F5] sm:text-2xl"
                >
                  毎試合ポチポチ追加するのが面倒な方へ
                </h2>
                <p className="text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  推しクラブや日本人選手を選ぶだけで、セリエA・CL・EL・コッパ・イタリアの全公式戦日程をGoogleカレンダー（およびTimeTree・iPhone標準カレンダー）へ毎日2回自動で最新化します。
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <Link
                  href={isLoggedIn ? "/dashboard" : "/sync"}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] px-5 py-3 text-xs font-extrabold text-[#111113] transition-colors hover:bg-white sm:text-sm"
                >
                  <span>
                    {isLoggedIn
                      ? "同期ダッシュボードを開く"
                      : "推しクラブの全日程をGoogleカレンダーに自動同期（無料）"}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<SplashScreen />}>
      <HomeContent />
    </Suspense>
  );
}
