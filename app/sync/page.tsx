import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarCheck2,
  LayoutDashboard,
  Palette,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { GoogleLoginButton } from "@/components/GoogleLoginButton";
import { OAuthWarningAccordion } from "@/components/OAuthWarningAccordion";
import { AuthErrorBanner } from "@/components/AuthErrorBanner";
import { getOptionalLoggedInUser } from "@/lib/match-guides-server";

export const metadata: Metadata = {
  title: "Googleカレンダー自動同期 | CalcioNote（カルチョノート）",
  description:
    "推しクラブ・日本人選手・日本代表の試合日程をGoogleカレンダーへ全自動同期。TimeTreeやiPhone標準カレンダーとの連携手順もご案内します。",
};

async function SyncPageContent() {
  const isLoggedIn = await getOptionalLoggedInUser();

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      <SiteHeader isLoggedIn={isLoggedIn} />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-7 sm:px-6 sm:py-10">
        <Suspense fallback={null}>
          <AuthErrorBanner />
        </Suspense>

        {/* メインヒーロー（Googleログイン＆自動同期） */}
        <section className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[#2E2E32] bg-[#27272A] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#D4D4D8]">
            <CalendarCheck2 className="h-3.5 w-3.5 text-[#F4F4F5]" />
            <span>GOOGLE CALENDAR AUTO SYNC</span>
          </div>

          <h1 className="mt-3.5 text-2xl font-extrabold leading-tight tracking-tight text-[#F4F4F5] sm:text-4xl">
            推しクラブ＆日本人選手の全試合を、
            <br className="hidden sm:inline" />
            Googleカレンダーへ毎日自動同期。
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            セリエA・プレミアリーグ・ラ・リーガ・ブンデスリーガ・リーグ・アン・CL・EL・各国国内カップ戦・日本代表まで一括対応。専用サブカレンダー{" "}
            <code className="rounded bg-[#27272A] px-1.5 py-0.5 font-mono text-xs text-[#F4F4F5]">
              PitchSync
            </code>{" "}
            を自動作成するため、既存の仕事やプライベートの予定を汚しません。
          </p>

          <div className="mt-6">
            {isLoggedIn ? (
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] px-6 py-3.5 text-sm font-extrabold text-[#111113] transition-colors hover:bg-white sm:text-base"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>同期ダッシュボードを開く</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[#A1A1AA]">
                  Googleアカウントでログイン済みです
                </span>
              </div>
            ) : (
              <>
                <GoogleLoginButton
                  label="Googleでログインしてカレンダー自動同期（無料）"
                  size="lg"
                  className="w-full sm:w-auto"
                />
                <OAuthWarningAccordion />
              </>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#2E2E32] pt-4 text-xs text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#F4F4F5]" />
              専用サブカレンダーで既存予定に影響なし
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-4 w-4 text-[#F4F4F5]" />
              毎日 7:00・20:00 (JST) に日程変更・結果を自動更新
            </span>
          </div>
        </section>

        {/* 主な機能（3カード） */}
        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-5">
            <Palette className="h-5 w-5 text-[#F4F4F5]" />
            <h2 className="mt-3 text-sm font-bold text-[#F4F4F5]">
              11色カラー分け＆文言カスタマイズ
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              クラブ・選手ごとにGoogleカレンダー標準の11色から自由に色分け可能。予定タイトルやメモ欄のテンプレートも好みに調整できます。
            </p>
          </div>

          <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-5">
            <BellRing className="h-5 w-5 text-[#F4F4F5]" />
            <h2 className="mt-3 text-sm font-bold text-[#F4F4F5]">
              事前通知リマインダー対応
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              キックオフ15分前・30分前・1時間前のポップアップ通知を一括設定でき、深夜キックオフの見逃しを防ぎます。
            </p>
          </div>

          <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-5">
            <RefreshCw className="h-5 w-5 text-[#F4F4F5]" />
            <h2 className="mt-3 text-sm font-bold text-[#F4F4F5]">
              確定日程のみ追加・未定は自動追従
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
              セリエAに多い開催日時の直前変更にも自動対応。公式確定した試合だけを追加し、終了後はスコアも反映されます。
            </p>
          </div>
        </section>

        {/* TimeTree / iPhone標準カレンダー連携ガイド */}
        <section
          aria-labelledby="external-calendar-guide"
          className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#F4F4F5]" />
            <h2
              id="external-calendar-guide"
              className="text-lg font-extrabold text-[#F4F4F5] sm:text-xl"
            >
              TimeTree・iPhone標準カレンダーとの連携ガイド
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
            Googleカレンダーへ同期した専用サブカレンダー「PitchSync」は、普段お使いの TimeTree や iPhone 標準カレンダーにもそのまま表示できます。
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[#2E2E32] bg-[#111113] p-5">
              <p className="font-mono text-[11px] font-bold text-[#A1A1AA]">
                TIMETREE
              </p>
              <h3 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                TimeTree に表示する手順
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[#D4D4D8]">
                <li>
                  まず本サービスでGoogleカレンダーに「PitchSync」を同期します。
                </li>
                <li>
                  TimeTree アプリを開き、左上メニュー →「OSカレンダー連携（外部カレンダー）」を開きます。
                </li>
                <li>
                  連携元のGoogleアカウントを選択し、カレンダー一覧から{" "}
                  <strong className="text-[#F4F4F5]">PitchSync</strong>{" "}
                  をONにすると試合日程が反映されます。
                </li>
              </ol>
            </div>

            <div className="rounded-lg border border-[#2E2E32] bg-[#111113] p-5">
              <p className="font-mono text-[11px] font-bold text-[#A1A1AA]">
                IPHONE / IOS CALENDAR
              </p>
              <h3 className="mt-1 text-sm font-bold text-[#F4F4F5]">
                iPhone 標準カレンダーに表示する手順
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-[#D4D4D8]">
                <li>
                  iPhoneの「設定」→「アプリ」→「カレンダー」→「カレンダーアカウント」からGoogleアカウントを追加し、「カレンダー」をONにします。
                </li>
                <li>
                  Google側の同期設定ページ（google.com/calendar/syncselect）で{" "}
                  <strong className="text-[#F4F4F5]">PitchSync</strong>{" "}
                  にチェックを入れて保存します。
                </li>
                <li>
                  1試合だけ追加したい場合は、{" "}
                  <Link
                    href="/schedule"
                    className="font-semibold text-[#F4F4F5] underline underline-offset-2"
                  >
                    試合日程ページ
                  </Link>{" "}
                  の「📅 カレンダーに追加」から `.ics` ファイルを保存する方法もログイン不要で使えます。
                </li>
              </ol>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2E2E32] pt-4">
            <p className="text-xs text-[#A1A1AA]">
              詳しい活用術や大会別の視聴方法は観戦ガイドにまとめています。
            </p>
            <Link
              href="/guides"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#27272A] px-3.5 py-2 text-xs font-bold text-[#D4D4D8] transition-colors hover:bg-[#323236] hover:text-[#F4F4F5]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>観戦・視聴ガイドを見る</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function SyncFallback() {
  return (
    <div className="flex min-h-screen flex-col bg-[#111113]">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="h-64 animate-pulse rounded-xl border border-[#2E2E32] bg-[#1A1A1D]" />
      </div>
    </div>
  );
}

export default function SyncPage() {
  return (
    <Suspense fallback={<SyncFallback />}>
      <SyncPageContent />
    </Suspense>
  );
}
