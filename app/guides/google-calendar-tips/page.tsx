import type { Metadata } from "next";
import { GuideArticleLayout } from "@/components/GuideArticleLayout";
import {
  getBroadcastInfo,
  type BroadcastServiceLink,
} from "@/lib/broadcast-links";

export const metadata: Metadata = {
  title:
    "深夜キックオフを見逃さない！Googleカレンダー通知設定とPitchSyncの便利な使い方 | PitchSync",
  description:
    "欧州サッカーの深夜キックオフを見逃さないためのGoogleカレンダー事前通知（リマインダー）設定、専用サブカレンダーの使い分け、予定タイトル・メモのカスタマイズ術を解説します。",
};

export default function GoogleCalendarTipsGuidePage() {
  const pl = getBroadcastInfo(39, "Premier League", "PL");
  const serieA = getBroadcastInfo(135, "Serie A", "SA");
  const ucl = getBroadcastInfo(2, "UEFA Champions League", "CL");

  const combinedLinks: BroadcastServiceLink[] = [
    ...pl.links,
    ...serieA.links,
    ...ucl.links.filter((l) => l.brand === "wowow"),
  ];

  return (
    <GuideArticleLayout
      currentSlug="google-calendar-tips"
      category="カレンダー活用術"
      flagCode="EU"
      readTime="約3分"
      title="深夜キックオフを見逃さない！Googleカレンダー通知設定とPitchSyncの便利な使い方"
      lead="欧州サッカー観戦の最大の敵は、日本時間ならではの深夜・早朝キックオフです。「気づいたら後半30分だった」「仕事やプライベートの予定と混ざって見づらくなった」という悩みを解決するのが、Googleカレンダーの専用サブカレンダー機能と事前リマインダーの活用です。PitchSyncを最大限に使いこなす実践テクニックをまとめました。"
      broadcastSectionTitle="主要サッカー配信サービスをチェック"
      broadcastSectionLead="カレンダー通知からすぐ観戦へ入れるよう、応援するリーグに対応する配信サービスをあらかじめ確認しておきましょう。"
      broadcastLinks={combinedLinks}
    >
      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          1. 専用サブカレンダー「PitchSync」で仕事・プライベートの予定を汚さない
        </h2>
        <p>
          Googleカレンダーに試合日程を登録する際、普段使っているメインカレンダーに直接追加すると、仕事の会議や家族の予定とサッカーの試合が入り混じって視認性が下がってしまいます。
        </p>
        <p>
          PitchSyncは初回同期時に <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">PitchSync</code> という名前の専用サブカレンダーを自動作成し、すべての試合日程をそこへ登録します。これにより、GoogleカレンダーのアプリやPC画面からチェックボックス1つでサッカーの予定だけを一時非表示にでき、オン・オフの切り替えが自由自在です。
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          2. 事前通知（リマインダー）でキックオフ15分〜1時間前に確実アラート
        </h2>
        <p>
          深夜のビッグマッチや仕事終わりのアーリーキックオフを見逃さないためには、事前通知（ポップアップ通知）の設定が効果的です。PitchSyncの「設定」タブでは、すべての試合予定に対して以下の通知タイミングを一括設定できます。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-white">15分前通知：</strong>
            スタメン発表を確認してからテレビやスマホの配信アプリを起動するのにぴったりのタイミングです。
          </li>
          <li>
            <strong className="text-white">30分前通知：</strong>
            飲み物や軽食を用意したり、少し仮眠してから起きる余裕を持ちたい方におすすめです。
          </li>
          <li>
            <strong className="text-white">1時間前通知：</strong>
            外出先からの帰宅タイミングを調整したい週末の22:00〜23:00台キックオフに便利です。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          3. 予定タイトル・メモの文言カスタマイズとiPhoneホーム画面登録
        </h2>
        <p>
          PitchSyncは「設定」タブから、Googleカレンダーに登録される予定タイトルやメモ欄のフォーマットを自由にカスタマイズできます。差し込みタグ（<code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">{"{competition}"}</code> や <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">{"{venue}"}</code> など）をタップするだけで、自分好みの表記に整えてリアルタイムでプレビュー確認ができます。
        </p>
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
          <p className="font-bold text-emerald-300">
            スマホ派におすすめ：ホーム画面への追加（PWA対応）
          </p>
          <p className="mt-1.5">
            iPhoneのSafariで「共有」→「ホーム画面に追加」を行うと、専用アプリアイコンからアプリ感覚でPitchSyncを開けます。フォロー中のクラブや選手を増やしたくなったらワンタップで起動し、そのまま「今すぐ同期」を押すだけで最新日程が即座にカレンダーへ反映されます。
          </p>
        </div>
      </section>
    </GuideArticleLayout>
  );
}
