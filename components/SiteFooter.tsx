import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-[#2E2E32] bg-[#111113] py-8 pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-5xl space-y-4 px-4 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 text-xs text-[#A1A1AA] sm:flex-row">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-extrabold tracking-tight text-[#F4F4F5]">
              Calcio<span className="font-light text-[#A1A1AA]">Note</span>
            </span>
            <span className="text-[11px] text-[#A1A1AA]">
              カルチョノート — セリエA特化メディア＆カレンダー同期
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link
              href="/news"
              className="text-[#D4D4D8] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              ニュース
            </Link>
            <Link
              href="/schedule"
              className="text-[#D4D4D8] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              試合日程
            </Link>
            <Link
              href="/sync"
              className="text-[#D4D4D8] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              カレンダー同期
            </Link>
            <Link
              href="/guides"
              className="text-[#D4D4D8] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              観戦ガイド
            </Link>
            <Link
              href="/privacy"
              className="text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              プライバシーポリシー
            </Link>
            <Link
              href="/terms"
              className="text-[#A1A1AA] transition-colors hover:text-[#F4F4F5] hover:underline"
            >
              利用規約
            </Link>
          </div>
        </div>

        <p className="border-t border-[#2E2E32] pt-4 text-center text-[11px] leading-relaxed text-[#A1A1AA] sm:text-left">
          ※当サイトでは各試合の視聴先案内としてアフィリエイトプログラム（PR）を利用する場合があります。配信状況・実況解説は変更される場合があります。
        </p>
      </div>
    </footer>
  );
}
