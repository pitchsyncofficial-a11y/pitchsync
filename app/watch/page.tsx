import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Info,
  ShieldCheck,
  Tv,
} from "lucide-react";
import {
  getBroadcastInfo,
  type BroadcastBrandKey,
} from "@/lib/broadcast-links";
import { CountryFlag } from "@/components/CountryFlag";

export const metadata: Metadata = {
  title: "放送・配信サービス視聴案内 | PitchSync",
  description:
    "欧州5大リーグ・CL・EL・各国カップ戦・日本代表の試合ごとの放送・配信サービス（U-NEXT・DAZN・WOWOW・Lemino・ABEMA等）をご案内します。",
  robots: {
    index: true,
    follow: true,
  },
};

const QUICK_LEAGUES = [
  { label: "Premier League", flag: "ENG", query: "Premier League" },
  { label: "Serie A", flag: "IT", query: "Serie A" },
  { label: "La Liga", flag: "ES", query: "La Liga" },
  { label: "Bundesliga", flag: "DE", query: "Bundesliga" },
  { label: "Ligue 1", flag: "FR", query: "Ligue 1" },
  { label: "CL", flag: "EU", query: "UEFA Champions League" },
  { label: "EL", flag: "EU", query: "UEFA Europa League" },
  { label: "UECL", flag: "EU", query: "UEFA Conference League" },
  { label: "FAカップ", flag: "ENG", query: "FAカップ" },
  { label: "コッパ・イタリア", flag: "IT", query: "コッパ・イタリア" },
  { label: "DFBポカール", flag: "DE", query: "DFBポカール" },
  { label: "日本代表 (SAMURAI BLUE)", flag: "JP", query: "SAMURAI BLUE" },
];

function inferFlagFromLeague(league: string): string {
  const lower = league.toLowerCase();
  if (
    lower.includes("premier") ||
    lower.includes("プレミア") ||
    lower.includes("fa cup") ||
    lower.includes("faカップ") ||
    lower.includes("carabao") ||
    lower.includes("カラバオ") ||
    lower.includes("community shield") ||
    lower.includes("コミュニティ・シールド")
  ) {
    return "ENG";
  }
  if (
    lower.includes("serie a") ||
    lower.includes("セリエ") ||
    lower.includes("coppa italia") ||
    lower.includes("コッパ") ||
    lower.includes("スーペルコッパ")
  ) {
    return "IT";
  }
  if (
    lower.includes("la liga") ||
    lower.includes("ラ・リーガ") ||
    lower.includes("primera") ||
    lower.includes("copa del rey") ||
    lower.includes("コパ・デル・レイ") ||
    lower.includes("スーペルコパ")
  ) {
    return "ES";
  }
  if (
    lower.includes("bundesliga") ||
    lower.includes("ブンデス") ||
    lower.includes("pokal") ||
    lower.includes("ポカール") ||
    lower.includes("dfl")
  ) {
    return "DE";
  }
  if (
    lower.includes("ligue 1") ||
    lower.includes("リーグ・アン") ||
    lower.includes("coupe de france") ||
    lower.includes("クープ") ||
    lower.includes("トロフェ")
  ) {
    return "FR";
  }
  if (
    lower.includes("samurai") ||
    lower.includes("日本") ||
    lower.includes("world cup") ||
    lower.includes("w杯") ||
    lower.includes("ワールドカップ") ||
    lower.includes("asian cup") ||
    lower.includes("アジアカップ") ||
    lower.includes("親善") ||
    lower.includes("kirin") ||
    lower.includes("キリン") ||
    lower.includes("eaff") ||
    lower.includes("e-1")
  ) {
    return "JP";
  }
  return "EU";
}

function getSecondaryCtaStyle(brand: BroadcastBrandKey): string {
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
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25";
    default:
      return "border-white/15 bg-slate-800/80 text-white hover:bg-slate-800";
  }
}

interface WatchPageProps {
  searchParams: Promise<{
    league?: string | string[];
    match?: string | string[];
    leagueId?: string | string[];
  }>;
}

function firstParam(value?: string | string[]): string {
  if (Array.isArray(value)) return (value[0] ?? "").trim();
  return (value ?? "").trim();
}

async function WatchPageContent({ searchParams }: WatchPageProps) {
  const params = await searchParams;
  const rawLeague = firstParam(params.league);
  const rawMatch = firstParam(params.match);
  const rawLeagueId = firstParam(params.leagueId);

  const parsedLeagueId =
    rawLeagueId && /^\d+$/.test(rawLeagueId) ? Number(rawLeagueId) : null;

  const displayLeague = rawLeague || "欧州サッカー主要大会";
  const broadcastInfo = getBroadcastInfo(
    parsedLeagueId,
    rawLeague || null,
    null
  );
  const flagCode = inferFlagFromLeague(rawLeague);

  const primaryLink = broadcastInfo.links[0];
  const secondaryLinks = broadcastInfo.links.slice(1);

  return (
    <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      {/* 戻るリンク */}
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-emerald-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>PitchSyncトップへ戻る</span>
        </Link>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">
          PR / 視聴サービス案内
        </span>
      </div>

      {/* メイン視聴案内カード */}
      <section className="overflow-hidden rounded-3xl border border-emerald-500/25 bg-slate-900/92 shadow-2xl shadow-black/60 backdrop-blur-md">
        {/* カード上部ヘッダー帯 */}
        <div className="border-b border-white/10 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent px-6 py-5 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-slate-950/75 px-3 py-1 text-xs font-bold text-emerald-300">
              <CountryFlag code={flagCode} size="sm" />
              <span>{displayLeague}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">
              <Tv className="h-3 w-3 text-emerald-400" />
              <span>配信先：{broadcastInfo.serviceName}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {rawMatch ? rawMatch : `${displayLeague} の視聴案内`}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {rawMatch
              ? `「${rawMatch}」（${displayLeague}）の日本国内における主な放送・配信サービスをご案内しています。下のボタンから視聴ページへお進みください。`
              : `${displayLeague} の試合を視聴できる日本国内の主な放送・配信サービスをご案内しています。`}
          </p>
        </div>

        {/* 視聴ボタンエリア */}
        <div className="space-y-4 px-6 py-6 sm:px-8 sm:py-8">
          {primaryLink && (
            <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/70 p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    RECOMMENDED STREAMING
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    {broadcastInfo.serviceName}
                  </p>
                </div>
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  PR
                </span>
              </div>

              {primaryLink.description && (
                <p className="mb-4 text-xs leading-relaxed text-slate-400">
                  {primaryLink.description}
                </p>
              )}

              <a
                href={primaryLink.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:brightness-110 active:scale-[0.99]"
              >
                <Tv className="h-5 w-5" />
                <span>
                  {primaryLink.label}の視聴ページへ進む（PR）
                </span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}

          {secondaryLinks.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-400">
                その他の視聴・関連リンク
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {secondaryLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition active:scale-[0.99] ${getSecondaryCtaStyle(
                      link.brand
                    )}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold">
                          📺 {link.buttonText}
                        </span>
                        <span className="rounded bg-black/25 px-1.5 py-0.5 text-[10px] font-semibold">
                          PR
                        </span>
                      </div>
                      {link.description && (
                        <p className="mt-1.5 text-[11px] opacity-80">
                          {link.description}
                        </p>
                      )}
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold">
                      <span>視聴ページへ進む（PR）</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* 注意事項・PR表記 */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-xs leading-relaxed text-slate-400">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div className="space-y-1">
              <p>
                ※配信状況・放送予定は権利元の都合により変更される場合があります。最新の配信有無は各配信サービスの公式サイトにてご確認ください。
              </p>
              <p>
                ※当ページの一部リンクにはアフィリエイト広告（PR）が含まれます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 大会別クイック切替 */}
      <section className="mt-8 rounded-3xl border border-white/10 bg-slate-900/85 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">
            大会別・配信サービス案内を切り替える
          </h2>
          <span className="text-[11px] text-slate-400">ログイン不要</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_LEAGUES.map((item) => {
            const isActive =
              rawLeague.toLowerCase() === item.query.toLowerCase() ||
              rawLeague.toLowerCase() === item.label.toLowerCase();
            return (
              <Link
                key={item.label}
                href={`/watch?league=${encodeURIComponent(item.query)}`}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/10 bg-slate-950/70 text-slate-300 hover:border-emerald-500/35 hover:text-white"
                }`}
              >
                <CountryFlag code={item.flag} size="xs" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PitchSync 紹介バナー */}
      <section className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              欧州サッカーの日程をGoogleカレンダーに自動同期
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              推しクラブ・日本人選手を選ぶだけで、キックオフ時間と配信案内を毎日2回自動更新します。
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>PitchSyncを見る</span>
        </Link>
      </section>
    </main>
  );
}

function WatchPageFallback() {
  return (
    <main className="relative z-10 mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
      <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-slate-900/80" />
    </main>
  );
}

export default function WatchPage(props: WatchPageProps) {
  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-transparent">
      {/* ヘッダー */}
      <header className="relative z-20 border-b border-white/10 bg-[#060913]/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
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

          <Link
            href="/dashboard"
            className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-emerald-300"
          >
            ダッシュボード
          </Link>
        </div>
      </header>

      <Suspense fallback={<WatchPageFallback />}>
        <WatchPageContent searchParams={props.searchParams} />
      </Suspense>

      {/* フッター */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050810]/92 py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-3xl space-y-3 px-4 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-500 sm:flex-row">
            <p className="font-semibold text-slate-400">
              PitchSync — European Football Calendar Sync
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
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
            ※当サイトでは各試合の視聴先案内としてアフィリエイトプログラム（PR）を利用する場合があります
          </p>
        </div>
      </footer>
    </div>
  );
}
