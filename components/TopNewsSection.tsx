import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";

/**
 * トップページ 2段目「トップニュース」セクション
 * Phase 2 で Supabase `news_articles` テーブルの実データを接続しやすいよう分離設計
 */
export function TopNewsSection() {
  return (
    <section
      aria-labelledby="top-news-heading"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
            TOP NEWS
          </p>
          <h2
            id="top-news-heading"
            className="mt-1 text-xl font-extrabold tracking-tight text-[#F4F4F5] sm:text-2xl"
          >
            トップニュース
          </h2>
        </div>

        <Link
          href="/news"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#D4D4D8] transition-colors hover:text-[#F4F4F5]"
        >
          <span>ニュース一覧へ</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md border border-[#2E2E32] bg-[#27272A] px-2.5 py-1 text-[11px] font-semibold text-[#D4D4D8]">
              <Newspaper className="h-3.5 w-3.5 text-[#F4F4F5]" />
              <span>Phase 2 近日公開</span>
            </div>
            <h3 className="text-base font-bold leading-snug text-[#F4F4F5] sm:text-lg">
              セリエA現地ニュース・試合採点（Pagelle）・投票＆コメント欄を近日公開
            </h3>
            <p className="text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
              イタリア現地紙の移籍・怪我人・先発予想ニュースの要点まとめ、毎試合の採点（Pagelle）、クラブ別フィルタ、1タップ投票＆コメント機能を準備しています。
            </p>
          </div>

          <Link
            href="/news"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2E2E32] bg-[#27272A] px-4 py-2.5 text-xs font-bold text-[#D4D4D8] transition-colors hover:bg-[#323236] hover:text-[#F4F4F5]"
          >
            <span>公開予定の内容を見る</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
