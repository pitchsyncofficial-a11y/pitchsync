"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";

interface SiteHeaderProps {
  isLoggedIn?: boolean;
}

const NAV_TABS = [
  { href: "/news", label: "ニュース" },
  { href: "/schedule", label: "試合日程" },
  { href: "/sync", label: "カレンダー同期" },
] as const;

export function SiteHeader({ isLoggedIn = false }: SiteHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#2E2E32] bg-[#111113]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-3 sm:px-6">
        {/* PC: 1行構成 / スマホ: 上段ロゴ＋右ボタン、下段3タブで絶対に折り返さない */}
        <div className="flex h-13 items-center justify-between gap-2 sm:h-15">
          {/* 左上: モノトーンタイポグラフィロゴ */}
          <Link
            href="/"
            className="flex shrink-0 items-baseline gap-2 whitespace-nowrap transition-opacity hover:opacity-85"
          >
            <span className="text-lg font-extrabold tracking-tight text-[#F4F4F5] sm:text-xl">
              Calcio<span className="font-light text-[#A1A1AA]">Note</span>
            </span>
            <span className="hidden text-[11px] font-medium text-[#A1A1AA] md:inline">
              カルチョノート
            </span>
          </Link>

          {/* PC用 上部3タブ */}
          <nav
            aria-label="メインナビゲーション"
            className="hidden items-center gap-1 sm:flex"
          >
            {NAV_TABS.map((tab) => {
              const active =
                pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? "bg-[#F4F4F5] text-[#111113]"
                      : "text-[#A1A1AA] hover:bg-[#1A1A1D] hover:text-[#F4F4F5]"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          {/* 右側: ダッシュボードまたは同期ページ導線 */}
          <div className="flex shrink-0 items-center gap-2">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1.5 text-xs font-bold text-[#F4F4F5] transition-colors hover:bg-[#222226]"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                <span>ダッシュボード</span>
              </Link>
            ) : (
              <Link
                href="/sync"
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-lg bg-[#F4F4F5] px-3 py-1.5 text-xs font-bold text-[#111113] transition-colors hover:bg-white"
              >
                自動同期設定
              </Link>
            )}
          </div>
        </div>

        {/* スマホ用 3タブ（等幅・折り返しなし） */}
        <nav
          aria-label="モバイルナビゲーション"
          className="grid grid-cols-3 gap-1 border-t border-[#2E2E32] py-1.5 sm:hidden"
        >
          {NAV_TABS.map((tab) => {
            const active =
              pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center justify-center whitespace-nowrap rounded-md py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#F4F4F5] text-[#111113]"
                    : "text-[#A1A1AA] hover:bg-[#1A1A1D] hover:text-[#F4F4F5]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
