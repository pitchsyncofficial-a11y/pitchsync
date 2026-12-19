import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Layers,
  MessageSquare,
  Newspaper,
  ThumbsUp,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getOptionalLoggedInUser } from "@/lib/match-guides-server";

export const metadata: Metadata = {
  title: "セリエA ニュース（近日公開） | CalcioNote（カルチョノート）",
  description:
    "イタリア現地紙のセリエA最新ニュース・試合採点（Pagelle）・クラブ別フィルタ・投票＆コメント欄を近日公開予定です。",
};

const PLANNED_CLUB_TABS = [
  "セリエA全体（重要度高）",
  "ミラン",
  "インテル",
  "ユヴェントス",
  "ローマ",
  "ナポリ",
  "アタランタ",
  "ラツィオ",
  "フィオレンティーナ",
];

async function NewsContent() {
  const isLoggedIn = await getOptionalLoggedInUser();

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      <SiteHeader isLoggedIn={isLoggedIn} />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        <div className="mb-6">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
            CALCIO NEWS &amp; PAGELLE
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-3xl">
            セリエA ニュース
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
            Phase 2 にて、イタリア現地報道をもとにしたセリエAニュース・試合採点（Pagelle）・投票＆コメント欄を公開予定です。
          </p>
        </div>

        {/* Phase 2 タブ構成プレビュー（非アクティブ表示） */}
        <div className="mb-5 rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-4">
          <p className="mb-2.5 text-[11px] font-semibold text-[#A1A1AA]">
            公開予定のカテゴリ・クラブ別タブ
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PLANNED_CLUB_TABS.map((label, idx) => (
              <span
                key={label}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  idx === 0
                    ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                    : "border-[#2E2E32] bg-[#27272A] text-[#A1A1AA]"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Phase 2 機能予告カード（架空のダミーニュースは一切載せない） */}
        <section className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#2E2E32] bg-[#27272A] px-2.5 py-1 text-[11px] font-semibold text-[#D4D4D8]">
            <Newspaper className="h-3.5 w-3.5 text-[#F4F4F5]" />
            <span>Phase 2 準備中</span>
          </div>

          <h2 className="mt-3 text-lg font-extrabold text-[#F4F4F5] sm:text-xl">
            セリエA現地ニュース・試合採点（Pagelle）・投票＆コメント欄を近日公開
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
            重要ニュースを重複なく1トピックに集約し、クラブ別のフィルタリングと試合後の現地採点（Pagelle）チェック、ファン同士の1タップ投票・コメント機能をお届けします。
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#2E2E32] bg-[#111113] p-4">
              <Layers className="h-4 w-4 text-[#F4F4F5]" />
              <h3 className="mt-2.5 text-xs font-bold text-[#F4F4F5]">
                重複記事を整理した要点まとめ
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
                複数メディアの同一トピックを整理し、重要度順にすっきり閲覧できます。
              </p>
            </div>

            <div className="rounded-lg border border-[#2E2E32] bg-[#111113] p-4">
              <ThumbsUp className="h-4 w-4 text-[#F4F4F5]" />
              <h3 className="mt-2.5 text-xs font-bold text-[#F4F4F5]">
                試合採点（Pagelle）＆1タップ投票
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
                試合後の現地採点とあわせて、MOMや戦術への1タップ投票に参加できます。
              </p>
            </div>

            <div className="rounded-lg border border-[#2E2E32] bg-[#111113] p-4">
              <MessageSquare className="h-4 w-4 text-[#F4F4F5]" />
              <h3 className="mt-2.5 text-xs font-bold text-[#F4F4F5]">
                クラブ別の議論＆コメント欄
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
                ミラン・インテル・ユヴェントス・ローマ・ナポリなど推しクラブごとに最新話題を追えます。
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#2E2E32] pt-5">
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-4 py-2.5 text-xs font-bold text-[#111113] transition-colors hover:bg-white"
            >
              <span>今週の試合日程・実況ガイドを見る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/sync"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#27272A] px-4 py-2.5 text-xs font-bold text-[#D4D4D8] transition-colors hover:bg-[#323236] hover:text-[#F4F4F5]"
            >
              <span>Googleカレンダー自動同期を設定する</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function NewsFallback() {
  return (
    <div className="flex min-h-screen flex-col bg-[#111113]">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-xl border border-[#2E2E32] bg-[#1A1A1D]" />
      </div>
    </div>
  );
}

export default function NewsPage() {
  return (
    <Suspense fallback={<NewsFallback />}>
      <NewsContent />
    </Suspense>
  );
}
