import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import {
  Calendar,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Tv,
  Users,
  ArrowRight,
  Clock,
  CheckCircle2,
} from "lucide-react";

async function HeaderAuthAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
      >
        <span>ダッシュボードへ</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }

  return <GoogleLoginButton label="ログイン" size="md" />;
}

async function HeroPrimaryAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <div className="flex flex-wrap items-center gap-4">
        <Link
          href="/dashboard"
          className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-7 py-4 text-base font-semibold text-slate-950 shadow-[0_0_30px_-5px_rgba(16,185,129,0.55)] transition hover:brightness-110"
        >
          <span>ダッシュボードを開く</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <span className="text-sm text-slate-400">
          {user.email} でログイン中
        </span>
      </div>
    );
  }

  return <GoogleLoginButton label="Googleでログインして始める" size="lg" />;
}

const FEATURES = [
  {
    icon: Trophy,
    title: "欧州主要リーグ＆カップ戦を完全網羅",
    description:
      "プレミア・セリエA・ラ・リーガ・ブンデス・リーグアンはもちろん、CL・EL・ECL・国内カップ戦まで一括取得。",
    accent: "from-emerald-500/20 to-teal-500/5 border-emerald-500/25 text-emerald-400",
  },
  {
    icon: Users,
    title: "日本人選手の移籍にも自動追従",
    description:
      "三笘薫や久保建英など推し選手を登録すれば、移籍後も最新の所属クラブを自動検知して試合日程を同期し続けます。",
    accent: "from-sky-500/20 to-blue-500/5 border-sky-500/25 text-sky-400",
  },
  {
    icon: Palette,
    title: "Googleカレンダー11色カスタマイズ",
    description:
      "クラブや選手ごとにGoogleカレンダー標準の11色から自由に色分け。ひと目で誰の試合かわかる視認性を実現。",
    accent: "from-violet-500/20 to-fuchsia-500/5 border-violet-500/25 text-violet-400",
  },
  {
    icon: Tv,
    title: "日本時間・配信先・試合結果まで自動更新",
    description:
      "キックオフは日本時間（Asia/Tokyo）に自動変換。DAZN / U-NEXT / WOWOW等の配信目安や、試合終了後のスコアも上書き更新。",
    accent: "from-amber-500/20 to-orange-500/5 border-amber-500/25 text-amber-400",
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
    meta: "CL 第6節 • 配信: WOWOW",
    colorHex: "#10b981",
    tag: "カレンダー標準",
  },
];

export default function HomePage() {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-transparent">
      {/* 背景グロー＆ピッチグリッド */}
      <div className="pointer-events-none absolute inset-0 pitch-grid opacity-70" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[140px]" />
      <div className="pointer-events-none absolute top-1/3 -right-40 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[130px]" />

      {/* ヘッダー */}
      <header className="relative z-20 border-b border-white/10 bg-[#060913]/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/25">
              <Calendar className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Pitch<span className="text-emerald-400">Sync</span>
              </span>
              <span className="ml-2 hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
                Auto Calendar
              </span>
            </div>
          </Link>

          <Suspense
            fallback={
              <div className="h-10 w-28 animate-pulse rounded-xl bg-slate-800/80" />
            }
          >
            <HeaderAuthAction />
          </Suspense>
        </div>
      </header>

      {/* メイン */}
      <main className="relative z-10 flex-1">
        {/* ヒーローセクション */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
          <Suspense fallback={null}>
            <AuthErrorBanner />
          </Suspense>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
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
                <Suspense
                  fallback={
                    <div className="h-14 w-64 animate-pulse rounded-xl bg-emerald-500/20" />
                  }
                >
                  <HeroPrimaryAction />
                </Suspense>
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
              <div className="relative rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-2xl shadow-black/60 backdrop-blur-xl">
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

        {/* 特徴グリッド */}
        <section className="border-t border-white/10 bg-slate-950/55 py-16 backdrop-blur-md sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                FEATURES
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                欧州サッカーファンのために設計された4つの機能
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 transition hover:border-emerald-500/30 hover:bg-slate-900/90"
                  >
                    <div
                      className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${feature.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3ステップガイド */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-emerald-950/30 p-8 sm:p-10">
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
                  desc: "AC Milanなどの推しクラブや日本人選手を検索・追加し、11色パレットで自由にカラーを設定。",
                },
                {
                  step: "03",
                  title: "今すぐ同期＆毎日2回自動更新",
                  desc: "ボタン1つで即座にカレンダーへ反映。以降は毎日朝7:00・夜20:00に日程変更や試合結果も自動アップデート。",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-slate-950/60 p-6"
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
          </div>
        </section>
      </main>

      {/* フッター */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050810] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p className="font-semibold text-slate-400">
            PitchSync — European Football Calendar Sync
          </p>
          <p>Powered by Next.js, Supabase, API-Football &amp; Google Calendar API</p>
        </div>
      </footer>
    </div>
  );
}
