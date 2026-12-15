import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { SplashScreen } from "@/components/SplashScreen";
import { OAuthWarningAccordion } from "@/components/OAuthWarningAccordion";
import { WeeklyMatchGuideBoard } from "@/components/WeeklyMatchGuideBoard";
import { CountryFlag } from "@/components/CountryFlag";
import { GUIDES_LIST } from "@/lib/guides-data";
import type { MatchGuideRecord } from "@/lib/match-guides";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarPlus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tv,
} from "lucide-react";

const THREE_FEATURES = [
  {
    number: "01",
    icon: CalendarPlus,
    title: "推しクラブ・日本人選手を選ぶだけでGoogleカレンダーに自動登録",
    description:
      "欧州5大リーグの順位表や日本人選手リスト、日本代表からフォロー対象をワンタップ選択。専用サブカレンダー「PitchSync」へ全公式戦を自動登録し、TimeTree等への連携にも活用できます。",
    accent:
      "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400",
  },
  {
    number: "02",
    icon: BellRing,
    title: "キックオフ変更も1日2回自動で最新化＆事前通知リマインダー対応",
    description:
      "毎日朝7:00・夜20:00（日本時間）に最新スケジュールとスコアを自動同期。急なキックオフ変更も上書き更新され、15分前・30分前・1時間前の事前通知で深夜試合の見逃しを防ぎます。",
    accent: "from-sky-500/20 to-blue-500/5 border-sky-500/30 text-sky-400",
  },
  {
    number: "03",
    icon: Tv,
    title: "試合ごとの放送・配信サービス（U-NEXT・DAZN・WOWOW等）を自動案内",
    description:
      "大会ごとに日本国内の主な放送・配信サービス（U-NEXT・DAZN・WOWOW・Lemino・ABEMA等）を自動判定。カレンダー予定メモ欄や試合一覧からすぐ視聴ページへアクセスできます。",
    accent:
      "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
  },
];

async function fetchPublicWeeklyGuides(): Promise<MatchGuideRecord[]> {
  try {
    const supabase = await createClient();
    const fromIso = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const toIso = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from("match_guides")
      .select(
        "id, fixture_id, league_key, league_name, kickoff_at, home_team, away_team, japanese_players, broadcasters, audio_type, commentator, analyst"
      )
      .gte("kickoff_at", fromIso)
      .lte("kickoff_at", toIso)
      .order("kickoff_at", { ascending: true })
      .limit(120);

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data as MatchGuideRecord[];
  } catch {
    return [];
  }
}

async function HomeSessionGate() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ログイン済みならLPを挟まずダイレクトにダッシュボードへ遷移
  if (user) {
    redirect("/dashboard");
  }

  const weeklyMatches = await fetchPublicWeeklyGuides();

  return (
    <div className="relative min-h-screen w-full max-w-full flex flex-col overflow-x-hidden bg-transparent">
      {/* ヘッダー */}
      <header className="relative z-20 border-b border-white/10 bg-[#060913]/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pitchsync-logo.png"
              alt="PitchSync"
              width={38}
              height={38}
              className="h-8 w-8 shrink-0 rounded-xl object-cover ring-1 ring-emerald-400/40 shadow-lg shadow-emerald-500/25 sm:h-9 sm:w-9"
            />
            <div className="flex items-center whitespace-nowrap">
              <span className="whitespace-nowrap text-base font-bold tracking-tight text-white sm:text-lg">
                Pitch<span className="text-emerald-400">Sync</span>
              </span>
              <span className="ml-2 hidden shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
                Matchday Guide
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/guides"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300 sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="whitespace-nowrap sm:hidden">ガイド</span>
              <span className="hidden whitespace-nowrap sm:inline">
                観戦ガイド
              </span>
            </Link>
            <GoogleLoginButton label="ログイン" size="md" />
          </div>
        </div>
      </header>

      {/* メイン */}
      <main className="relative z-10 flex-1">
        {/* ① 上部コンパクトヒーローエリア */}
        <section className="mx-auto max-w-6xl px-4 pb-6 pt-8 sm:px-6 sm:pb-8 sm:pt-12">
          <Suspense fallback={null}>
            <AuthErrorBanner />
          </Suspense>

          <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-[#090D16]/94 via-slate-900/90 to-emerald-950/25 p-5 shadow-2xl shadow-black/55 backdrop-blur-md sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ログイン不要で毎週更新 • Googleカレンダー全自動同期対応</span>
            </div>

            <h1 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
              今週の欧州サッカー
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                実況・配信ガイド
              </span>
              ＆カレンダー自動同期
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              日本人選手出場予定・日本語実況解説・配信先を毎週更新。推しクラブの全日程をGoogleカレンダーやTimeTreeに自動同期できます。
            </p>

            <div className="mt-5">
              <GoogleLoginButton
                label="Googleでログインしてカレンダー自動同期（無料）"
                size="lg"
                className="w-full sm:w-auto text-sm sm:text-base px-5 py-3.5 sm:px-7 sm:py-4"
              />
              <OAuthWarningAccordion />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                専用サブカレンダー作成で既存の予定を汚さない
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-4 w-4 text-emerald-400" />
                毎日 7:00・20:00 (JST) に最新日程・スコアを自動更新
              </span>
            </div>
          </div>
        </section>

        {/* ② メインコンテンツ「今週の試合＆日本語実況・配信一覧」 */}
        <WeeklyMatchGuideBoard matches={weeklyMatches} />

        {/* ③ 下部CTAセクション（カレンダー自動登録の案内） */}
        <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-16">
          <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-slate-900/92 to-[#090D16]/95 p-6 shadow-2xl shadow-black/55 backdrop-blur-md sm:p-9">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                  AUTO CALENDAR SYNC
                </p>
                <h2 className="mt-2 text-xl font-extrabold leading-snug text-white sm:text-3xl">
                  毎回サイトを見に来るのが面倒な方へ：
                  <span className="mt-1 block text-emerald-300">
                    推しクラブ＆日本人選手の全試合をカレンダーに自動登録
                  </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Googleアカウントでログインして推しクラブや日本人選手を選ぶだけ。リーグ戦・CL・EL・国内カップ戦・日本代表の日程が専用サブカレンダー「PitchSync」へ自動で反映され、TimeTree等の外部カレンダー連携や事前通知リマインダーも活用できます。
                </p>

                <div className="mt-6">
                  <GoogleLoginButton
                    label="Googleでログインしてカレンダー自動同期（無料）"
                    size="lg"
                    className="w-full sm:w-auto text-sm sm:text-base px-5 py-3.5 sm:px-7 sm:py-4"
                  />
                </div>
              </div>

              <div className="grid gap-3 lg:col-span-5">
                {THREE_FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.number}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/75 p-4"
                    >
                      <div
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold leading-snug text-white sm:text-sm">
                          {feature.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 観戦・視聴ガイド紹介セクション（SEO & 審査向け導線維持） */}
        <section
          aria-labelledby="guides-showcase-heading"
          className="border-t border-white/10 bg-slate-950/70 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>MATCHDAY GUIDES</span>
                </p>
                <h2
                  id="guides-showcase-heading"
                  className="mt-2 text-2xl font-bold text-white sm:text-3xl"
                >
                  欧州サッカー観戦・視聴ガイド
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  大会別の視聴方法・Googleカレンダー通知活用術をまとめています。
                </p>
              </div>

              <Link
                href="/guides"
                className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/22"
              >
                <span>観戦・視聴ガイド一覧を見る</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GUIDES_LIST.map((guide) => (
                <Link
                  key={guide.slug}
                  href={guide.href}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/88 p-5 transition hover:border-emerald-400/40 hover:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                        <CountryFlag code={guide.flagCode} size="xs" />
                        <span>{guide.category}</span>
                      </span>
                      <span>{guide.readTime}</span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold leading-snug text-white transition group-hover:text-emerald-300">
                      {guide.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {guide.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <span>ガイドを読む</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* フッター */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050810]/92 py-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-slate-500 sm:flex-row">
            <p className="font-semibold text-slate-400">
              PitchSync — European Football Calendar Sync
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                href="/guides"
                className="text-slate-300 transition hover:text-emerald-400 hover:underline"
              >
                観戦・視聴ガイド一覧
              </Link>
              <Link
                href="/watch"
                className="text-slate-300 transition hover:text-emerald-400 hover:underline"
              >
                配信サービス案内
              </Link>
              <Link
                href="/privacy"
                className="text-slate-300 transition hover:text-emerald-400 hover:underline"
              >
                プライバシーポリシー
              </Link>
              <Link
                href="/terms"
                className="text-slate-300 transition hover:text-emerald-400 hover:underline"
              >
                利用規約
              </Link>
            </div>
          </div>

          <p className="border-t border-white/8 pt-4 text-center text-[11px] leading-relaxed text-slate-500 sm:text-left">
            ※当サイトでは各試合の視聴先案内としてアフィリエイトプログラム（PR）を利用する場合があります
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<SplashScreen />}>
      <HomeSessionGate />
    </Suspense>
  );
}
