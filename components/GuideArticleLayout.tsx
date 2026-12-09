import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  Clock,
  ExternalLink,
  Info,
  Tv,
} from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import { GUIDES_LIST } from "@/lib/guides-data";
import type {
  BroadcastBrandKey,
  BroadcastServiceLink,
} from "@/lib/broadcast-links";

interface GuideArticleLayoutProps {
  currentSlug: string;
  category: string;
  flagCode: string;
  readTime: string;
  title: string;
  lead: string;
  broadcastSectionTitle: string;
  broadcastSectionLead: string;
  broadcastLinks: BroadcastServiceLink[];
  children: ReactNode;
}

function getGuideLinkStyle(
  brand: BroadcastBrandKey,
  isPrimary?: boolean
): string {
  if (isPrimary) {
    return "border-emerald-400/50 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/25 hover:brightness-110";
  }
  switch (brand) {
    case "unext":
      return "border-sky-400/40 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25";
    case "wowow":
      return "border-indigo-400/40 bg-indigo-500/15 text-indigo-100 hover:bg-indigo-500/25";
    case "lemino":
      return "border-lime-400/40 bg-lime-500/15 text-lime-100 hover:bg-lime-500/25";
    case "dazn":
      return "border-amber-400/40 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25";
    case "dazn_pass":
      return "border-orange-400/40 bg-orange-500/15 text-orange-100 hover:bg-orange-500/25";
    case "gaora":
      return "border-rose-400/40 bg-rose-500/15 text-rose-100 hover:bg-rose-500/25";
    case "abema":
      return "border-teal-400/40 bg-teal-500/15 text-teal-100 hover:bg-teal-500/25";
    default:
      return "border-white/15 bg-slate-800/80 text-white hover:bg-slate-800";
  }
}

export function GuideArticleLayout({
  currentSlug,
  category,
  flagCode,
  readTime,
  title,
  lead,
  broadcastSectionTitle,
  broadcastSectionLead,
  broadcastLinks,
  children,
}: GuideArticleLayoutProps) {
  const relatedGuides = GUIDES_LIST.filter((g) => g.slug !== currentSlug);

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      {/* ヘッダー */}
      <header className="relative z-20 border-b border-white/10 bg-[#060913]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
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
              href="/guides"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300 transition hover:bg-emerald-500/20"
            >
              ガイド一覧
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
            >
              トップへ
            </Link>
          </nav>
        </div>
      </header>

      {/* メイン記事 */}
      <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {/* パンくず */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Link href="/" className="transition hover:text-emerald-400">
              トップ
            </Link>
            <span>/</span>
            <Link href="/guides" className="transition hover:text-emerald-400">
              観戦・視聴ガイド
            </Link>
            <span>/</span>
            <span className="text-slate-300">{category}</span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">
            PR・視聴ガイド
          </span>
        </div>

        <article className="overflow-hidden rounded-3xl border border-white/12 bg-slate-900/92 shadow-2xl shadow-black/55 backdrop-blur-md">
          {/* 記事ヒーローヘッダー */}
          <div className="border-b border-white/10 bg-gradient-to-br from-emerald-500/15 via-slate-900/60 to-transparent px-6 py-7 sm:px-9 sm:py-9">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-slate-950/75 px-3 py-1 text-xs font-bold text-emerald-300">
                <CountryFlag code={flagCode} size="xs" />
                <span>{category}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                <Clock className="h-3.5 w-3.5 text-emerald-400/80" />
                <span>読了目安 {readTime}</span>
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-white sm:text-3xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {lead}
            </p>
          </div>

          {/* 本文コンテンツ */}
          <div className="space-y-8 px-6 py-7 text-sm leading-8 text-slate-300 sm:px-9 sm:py-9 sm:text-[15px]">
            {children}

            {/* 配信サービス案内ボックス（lib/broadcast-links.ts 連携） */}
            <section className="rounded-2xl border border-emerald-500/30 bg-slate-950/80 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
                    <Tv className="h-4 w-4" />
                  </span>
                  <h2 className="text-base font-extrabold text-white sm:text-lg">
                    {broadcastSectionTitle}
                  </h2>
                </div>
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  PR
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {broadcastSectionLead}
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {broadcastLinks.map((link) => (
                  <a
                    key={`${link.brand}-${link.label}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-xs font-extrabold transition active:scale-[0.99] sm:text-sm ${getGuideLinkStyle(
                      link.brand,
                      link.isPrimary
                    )}`}
                  >
                    <span className="flex flex-col text-left">
                      <span>📺 {link.buttonText}（PR）</span>
                      {link.description && (
                        <span
                          className={`mt-0.5 text-[11px] font-medium ${
                            link.isPrimary
                              ? "text-slate-900/80"
                              : "text-slate-300/80"
                          }`}
                        >
                          {link.description}
                        </span>
                      )}
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" />
                  </a>
                ))}
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                ※配信状況・料金プランは変更される場合があります。最新の視聴条件は各サービスの公式サイトをご確認ください。一部リンクにはアフィリエイト広告（PR）が含まれます。
              </p>
            </section>

            {/* PitchSync 無料同期 CTA */}
            <section className="rounded-2xl border border-white/12 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-slate-950/90 p-5 sm:p-6">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <CalendarCheck2 className="h-4 w-4" />
                    <span>Googleカレンダー全自動同期ツール</span>
                  </p>
                  <h2 className="text-base font-extrabold text-white sm:text-lg">
                    推しクラブ・日本人選手の試合日程を自動でカレンダー登録
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-300">
                    専用サブカレンダー「PitchSync」へ日本時間で自動登録。毎日朝7:00・夜20:00に最新日程・スコア・配信案内を自動更新します。
                  </p>
                </div>

                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-300 sm:text-sm"
                >
                  <span>PitchSyncで今すぐ無料同期する</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>
          </div>
        </article>

        {/* 他のガイド記事 */}
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
              <BookOpen className="h-4 w-4 text-emerald-400" />
              <span>あわせて読みたい観戦・視聴ガイド</span>
            </h2>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 transition hover:underline"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>ガイド一覧へ</span>
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {relatedGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={guide.href}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/85 p-4 transition hover:border-emerald-500/35 hover:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <CountryFlag code={guide.flagCode} size="xs" />
                    <span>{guide.category}</span>
                    <span>•</span>
                    <span>{guide.readTime}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold leading-snug text-white transition group-hover:text-emerald-300">
                    {guide.title}
                  </h3>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <span>記事を読む</span>
                  <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 記事下部 PR 注記 */}
        <div className="mt-8 flex items-start gap-2 rounded-2xl border border-white/8 bg-slate-950/65 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <p>
            ※一部リンクにはアフィリエイト広告（PR）が含まれます。試合日程や配信サービスの内容は主催者・配信事業者の発表により変更される場合があります。
          </p>
        </div>
      </main>

      {/* フッター */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050810]/92 py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-4xl space-y-3 px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
            <p className="font-semibold text-slate-400">
              PitchSync — European Football Calendar Sync
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                href="/guides"
                className="text-slate-300 transition hover:text-emerald-400 hover:underline"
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
