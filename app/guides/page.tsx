import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Clock,
  Info,
  Tv,
} from "lucide-react";
import { GUIDES_LIST } from "@/lib/guides-data";
import { CountryFlag } from "@/components/CountryFlag";

export const metadata: Metadata = {
  title: "欧州サッカー観戦・視聴ガイド一覧 | PitchSync",
  description:
    "プレミアリーグ・CL・EL・セリエA・ブンデスリーガ・ラ・リーガ・欧州日本人選手の試合日程をGoogleカレンダーへ自動同期する方法と、U-NEXT・DAZN・WOWOW・ABEMAなどの視聴方法を分かりやすくまとめたガイド一覧です。",
};

export default function GuidesIndexPage() {
  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      {/* ヘッダー */}
      <header className="relative z-20 border-b border-white/10 bg-[#060913]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pitchsync-logo.png"
              alt="PitchSync"
              width={34}
              height={34}
              className="h-8 w-8 rounded-lg object-cover ring-1 ring-emerald-400/40 shadow-md shadow-emerald-500/20"
            />
            <span className="text-base font-bold tracking-tight text-white">
              Pitch<span className="text-emerald-400">Sync</span>
            </span>
          </Link>

          <nav className="flex items-center gap-2 text-xs font-semibold">
            <Link
              href="/watch"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
            >
              配信先案内
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-emerald-200 transition hover:bg-emerald-500/25"
            >
              無料で始める
            </Link>
          </nav>
        </div>
      </header>

      {/* メイン */}
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>PitchSyncトップへ戻る</span>
          </Link>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[10px] font-semibold text-emerald-300">
            ログイン不要で閲覧可能
          </span>
        </div>

        {/* ヒーロー見出し */}
        <section className="rounded-3xl border border-white/12 bg-slate-900/90 p-6 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-9">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>MATCHDAY &amp; STREAMING GUIDES</span>
          </p>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            欧州サッカー視聴・カレンダー活用ガイド
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            プレミアリーグ、UEFAチャンピオンズリーグ（CL）・EL、セリエA、ブンデスリーガ、ラ・リーガ、そして欧州で活躍する日本人選手の試合日程を「見逃さず・迷わず」観戦するためのガイド記事をまとめています。Googleカレンダーへの自動同期手順や、各大会の主な放送・配信サービス（U-NEXT・DAZN・WOWOW・Lemino・ABEMA等）の使い分けにお役立てください。
          </p>
        </section>

        {/* 記事カード一覧 */}
        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {GUIDES_LIST.map((guide, index) => (
            <Link
              key={guide.slug}
              href={guide.href}
              className="group flex flex-col justify-between rounded-2xl border border-white/12 bg-slate-900/88 p-6 shadow-xl shadow-black/40 transition hover:border-emerald-400/45 hover:bg-slate-900"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-slate-950/75 px-3 py-1 text-[11px] font-bold text-emerald-300">
                    <CountryFlag code={guide.flagCode} size="xs" />
                    <span>{guide.category}</span>
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    GUIDE 0{index + 1}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-extrabold leading-snug text-white transition group-hover:text-emerald-300">
                  {guide.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                  {guide.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-4">
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Tv className="h-3.5 w-3.5 text-emerald-400/80" />
                    <span>{guide.broadcastLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-500" />
                    <span>{guide.readTime}</span>
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <span>記事を読む</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </section>

        {/* PitchSync 無料同期バナー */}
        <section className="mt-10 rounded-3xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-slate-900/90 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                <CalendarCheck2 className="h-4 w-4" />
                <span>PitchSync（ピッチシンク）</span>
              </p>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">
                試合日程のチェックは、Googleカレンダーに丸ごとお任せ
              </h2>
              <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
                欧州5大リーグ・CL・EL・国内カップ戦・日本代表の日程を1日2回自動更新。今すぐ無料で始められます。
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-300"
            >
              <span>PitchSyncで今すぐ無料同期する</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* PR 注記 */}
        <div className="mt-8 flex items-start gap-2 rounded-2xl border border-white/8 bg-slate-950/65 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <p>
            ※一部リンクにはアフィリエイト広告（PR）が含まれます。配信サービス・試合日程の最新情報は各公式サイトにてご確認ください。
          </p>
        </div>
      </main>

      {/* フッター */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050810]/92 py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-5xl space-y-3 px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
            <p className="font-semibold text-slate-400">
              PitchSync — European Football Calendar Sync
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                href="/guides"
                className="text-emerald-300 transition hover:text-emerald-200 hover:underline"
              >
                観戦・視聴ガイド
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
          <p className="border-t border-white/8 pt-3 text-center text-[11px] leading-relaxed text-slate-500 sm:text-left">
            ※一部リンクにはアフィリエイト広告（PR）が含まれます
          </p>
        </div>
      </footer>
    </div>
  );
}
