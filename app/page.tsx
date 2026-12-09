import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { SplashScreen } from "@/components/SplashScreen";
import { OAuthWarningAccordion } from "@/components/OAuthWarningAccordion";
import { CountryFlag } from "@/components/CountryFlag";
import { GUIDES_LIST } from "@/lib/guides-data";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarPlus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Tv,
  Clock,
  CheckCircle2,
  Award,
} from "lucide-react";

const SUPPORTED_COMPETITIONS = [
  {
    name: "プレミアリーグ",
    sub: "Premier League",
    flag: "ENG",
    category: "欧州5大リーグ",
    broadcast: "U-NEXT",
    accent: "border-emerald-500/25 bg-emerald-500/8 text-emerald-300",
  },
  {
    name: "セリエA",
    sub: "Serie A",
    flag: "IT",
    category: "欧州5大リーグ",
    broadcast: "DAZN",
    accent: "border-sky-500/25 bg-sky-500/8 text-sky-300",
  },
  {
    name: "ラ・リーガ",
    sub: "La Liga",
    flag: "ES",
    category: "欧州5大リーグ",
    broadcast: "DAZN / U-NEXT",
    accent: "border-amber-500/25 bg-amber-500/8 text-amber-300",
  },
  {
    name: "ブンデスリーガ",
    sub: "Bundesliga",
    flag: "DE",
    category: "欧州5大リーグ",
    broadcast: "DAZN",
    accent: "border-rose-500/25 bg-rose-500/8 text-rose-300",
  },
  {
    name: "リーグ・アン",
    sub: "Ligue 1",
    flag: "FR",
    category: "欧州5大リーグ",
    broadcast: "DAZN",
    accent: "border-indigo-500/25 bg-indigo-500/8 text-indigo-300",
  },
  {
    name: "UEFAチャンピオンズリーグ（CL）",
    sub: "Champions League",
    flag: "EU",
    category: "UEFA欧州大会",
    broadcast: "WOWOW / Lemino",
    accent: "border-blue-500/25 bg-blue-500/8 text-blue-300",
  },
  {
    name: "UEFAヨーロッパリーグ（EL）",
    sub: "Europa League",
    flag: "EU",
    category: "UEFA欧州大会",
    broadcast: "WOWOW / Lemino",
    accent: "border-orange-500/25 bg-orange-500/8 text-orange-300",
  },
  {
    name: "UEFAカンファレンスリーグ（UECL）",
    sub: "Conference League",
    flag: "EU",
    category: "UEFA欧州大会",
    broadcast: "WOWOW / Lemino",
    accent: "border-teal-500/25 bg-teal-500/8 text-teal-300",
  },
  {
    name: "各国国内カップ戦",
    sub: "FAカップ / コッパ・イタリア / コパ・デル・レイ / DFBポカール等",
    flag: "CUP",
    category: "国内カップ・スーパー杯",
    broadcast: "U-NEXT / DAZN / GAORA",
    accent: "border-violet-500/25 bg-violet-500/8 text-violet-300",
  },
  {
    name: "日本代表（SAMURAI BLUE）",
    sub: "W杯予選 / 国際親善試合 / 公式戦",
    flag: "JP",
    category: "代表戦",
    broadcast: "DAZN / U-NEXT / ABEMA",
    accent: "border-cyan-500/25 bg-cyan-500/8 text-cyan-300",
  },
];

const THREE_FEATURES = [
  {
    number: "01",
    icon: CalendarPlus,
    title: "推しクラブ・日本人選手を選ぶだけでGoogleカレンダーに自動登録",
    description:
      "欧州5大リーグの順位表や日本人選手リスト、日本代表からフォロー対象をワンタップで選択。専用サブカレンダー「PitchSync」へ全公式戦を自動登録し、11色のカラー分けや予定文言のカスタマイズにも対応しています。",
    accent:
      "from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400",
    tags: ["5大リーグ順位表対応", "日本人選手・日本代表", "11色カラー分け"],
  },
  {
    number: "02",
    icon: BellRing,
    title: "キックオフ時間の急な変更も1日2回自動で最新化＆事前通知リマインダー対応",
    description:
      "毎日朝7:00・夜20:00（日本時間）に最新スケジュールと試合結果を自動で同期。テレビ放映都合によるキックオフ変更も自動で上書き更新され、15分前・30分前・1時間前の事前通知リマインダーで深夜試合の見逃しを防ぎます。",
    accent:
      "from-sky-500/20 to-blue-500/5 border-sky-500/30 text-sky-400",
    tags: ["毎日 7:00・20:00 自動更新", "スコア自動反映", "事前通知リマインダー"],
  },
  {
    number: "03",
    icon: Tv,
    title: "試合ごとの放送・配信サービス（U-NEXT・DAZN・WOWOW・ABEMA等）を自動案内",
    description:
      "大会ごとに日本国内の主な放送・配信サービス（U-NEXT・DAZN・WOWOW・Lemino・GAORA・ABEMA等）を自動判定。Googleカレンダーの予定メモ欄とアプリ内の試合一覧から、観戦したい試合の視聴先へ迷わずアクセスできます。",
    accent:
      "from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-400",
    tags: ["U-NEXT / DAZN", "WOWOW / Lemino", "ABEMA / GAORA"],
  },
];

const MOCK_EVENTS = [
  {
    day: "SAT 12",
    time: "03:45 - 05:45",
    title: "[ACM] Milan vs Parma",
    meta: "Serie A 第13節 • 配信: DAZN",
    colorHex: "#d50000",
    tag: "トマト",
  },
  {
    day: "SUN 13",
    time: "23:00 - 01:00",
    title: "[三笘薫] Brighton vs Arsenal",
    meta: "Premier League 第15節 • 配信: U-NEXT",
    colorHex: "#039be5",
    tag: "ピーコック",
  },
  {
    day: "WED 16",
    time: "05:00 - 07:00",
    title: "[ACM / 中村敬斗] Milan 2-1 Lyon",
    meta: "CL 第6節 • 配信: WOWOW / Lemino",
    colorHex: "#10b981",
    tag: "カレンダー標準",
  },
];

async function HomeSessionGate() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // ログイン済みならLPを挟まずダイレクトにダッシュボードへ遷移
  if (user) {
    redirect("/dashboard");
  }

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
                Auto Calendar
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
        {/* ヒーローセクション */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:pt-24">
          <Suspense fallback={null}>
            <AuthErrorBanner />
          </Suspense>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>欧州サッカー × Googleカレンダー 全自動同期エンジン</span>
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
                推しクラブも、
                <br />
                日本人選手も。
                <span className="mt-1 block bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                  試合日程を毎日自動同期。
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                もう週末のキックオフ時間やCLの日程を手作業で調べる必要はありません。
                お気に入りのクラブ・選手を選ぶだけで、専用サブカレンダー{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-emerald-300">
                  PitchSync
                </code>{" "}
                に全大会の試合日程・配信先・スコアが日本時間で自動反映されます。
              </p>

              <div className="mt-8">
                <GoogleLoginButton label="Googleでログインして始める" size="lg" />
                <OAuthWarningAccordion />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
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

            {/* カレンダープレビューカード */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-2xl shadow-black/60">
                <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-sm font-semibold text-white">
                      Google Calendar — PitchSync
                    </span>
                  </div>
                  <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                    Asia/Tokyo
                  </span>
                </div>

                <div className="space-y-3">
                  {MOCK_EVENTS.map((ev) => (
                    <div
                      key={ev.title}
                      className="group relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/70 p-3.5 transition hover:border-white/20"
                    >
                      <div
                        className="absolute inset-y-0 left-0 w-1.5"
                        style={{ backgroundColor: ev.colorHex }}
                      />
                      <div className="pl-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-300">
                            <Clock className="h-3 w-3 text-emerald-400" />
                            {ev.day} • {ev.time}
                          </span>
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium text-white/90"
                            style={{ backgroundColor: `${ev.colorHex}33` }}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: ev.colorHex }}
                            />
                            {ev.tag}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-white">
                          {ev.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{ev.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-xs text-emerald-300">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-4 w-4" />
                    重複登録を自動防止（PATCH更新対応）
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400/80">
                    SYNC OK
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 対応大会・リーグ一覧カード */}
        <section
          aria-labelledby="supported-competitions-heading"
          className="border-t border-white/10 bg-slate-950/70 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400">
                  <Trophy className="h-3.5 w-3.5" />
                  <span>SUPPORTED COMPETITIONS</span>
                </p>
                <h2
                  id="supported-competitions-heading"
                  className="mt-2 text-2xl font-bold text-white sm:text-3xl"
                >
                  対応大会・リーグ一覧
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  欧州5大リーグからUEFA欧州大会、各国の国内カップ戦、さらに日本代表（SAMURAI
                  BLUE）の国際試合まで、国内外の主要公式戦をまとめてGoogleカレンダーへ同期できます。
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                全主要公式戦・配信先案内に対応
              </span>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/85 p-4 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-6">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {SUPPORTED_COMPETITIONS.map((comp) => (
                  <div
                    key={comp.name}
                    className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-950/75 p-4 transition hover:border-emerald-500/35 hover:bg-slate-900/95"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2">
                          {comp.flag === "CUP" ? (
                            <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30">
                              <Award className="h-3.5 w-3.5" />
                            </span>
                          ) : (
                            <CountryFlag code={comp.flag} size="md" />
                          )}
                          <span className="text-[10px] font-semibold tracking-wide text-slate-400">
                            {comp.category}
                          </span>
                        </span>
                      </div>

                      <h3 className="mt-3 text-sm font-bold leading-snug text-white">
                        {comp.name}
                      </h3>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {comp.sub}
                      </p>
                    </div>

                    <div className="mt-3.5 flex items-center gap-1.5 border-t border-white/8 pt-2.5">
                      <Tv className="h-3 w-3 shrink-0 text-emerald-400/80" />
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${comp.accent}`}
                      >
                        {comp.broadcast}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PitchSyncの3つの特徴 */}
        <section
          aria-labelledby="three-features-heading"
          className="border-t border-white/10 bg-[#060913]/85 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 max-w-2xl sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                KEY FEATURES
              </p>
              <h2
                id="three-features-heading"
                className="mt-2 text-2xl font-bold text-white sm:text-3xl"
              >
                PitchSyncの3つの特徴
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                「いつ・どのサービスで放送されるか」を毎試合調べる手間をなくし、欧州サッカーと日本代表の観戦体験をシンプルにします。
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {THREE_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.number}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/88 p-6 shadow-xl shadow-black/30 transition hover:border-emerald-500/35 hover:bg-slate-900"
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xl font-extrabold text-emerald-400/50">
                          {feature.number}
                        </span>
                      </div>

                      <h3 className="text-base font-bold leading-snug text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        {feature.description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
                      {feature.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 観戦・視聴ガイド紹介セクション（ログイン不要） */}
        <section
          aria-labelledby="guides-showcase-heading"
          className="border-t border-white/10 bg-slate-950/70 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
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
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  ログイン不要で読める大会別の視聴方法・日程管理のコツをまとめています。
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

        {/* 3ステップガイド */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="rounded-3xl border border-white/10 bg-slate-900/88 p-8 sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                HOW IT WORKS
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                たった3ステップで全自動同期がスタート
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Googleでログイン",
                  desc: "Googleカレンダーへの同期権限を許可してログイン。専用サブカレンダーを自動準備します。",
                },
                {
                  step: "02",
                  title: "推しクラブ・選手と色を選択",
                  desc: "5大リーグ順位表や日本人選手リスト、日本代表からワンタップ追加し、11色パレットで自由にカラーを設定。",
                },
                {
                  step: "03",
                  title: "今すぐ同期＆毎日2回自動更新",
                  desc: "ボタン1つで即座にカレンダーへ反映。以降は毎日朝7:00・夜20:00に日程変更や試合結果・配信案内も自動アップデート。",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-slate-950/65 p-6"
                >
                  <span className="font-mono text-2xl font-extrabold text-emerald-400/80">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <GoogleLoginButton label="無料でGoogleカレンダーと連携する" size="lg" />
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
