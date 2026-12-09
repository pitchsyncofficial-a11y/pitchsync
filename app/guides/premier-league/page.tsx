import type { Metadata } from "next";
import { GuideArticleLayout } from "@/components/GuideArticleLayout";
import { getBroadcastInfo } from "@/lib/broadcast-links";

export const metadata: Metadata = {
  title:
    "プレミアリーグの試合日程をGoogleカレンダーに自動同期する方法と視聴ガイド | PitchSync",
  description:
    "イングランド・プレミアリーグとFAカップの試合日程を日本時間でGoogleカレンダーへ自動登録する手順と、U-NEXT（サッカーパック）での視聴ポイントを分かりやすく解説します。",
};

export default function PremierLeagueGuidePage() {
  const plBroadcast = getBroadcastInfo(39, "Premier League", "PL");

  return (
    <GuideArticleLayout
      currentSlug="premier-league"
      category="イングランド・プレミアリーグ"
      flagCode="ENG"
      readTime="約3分"
      title="プレミアリーグの試合日程をGoogleカレンダーに自動同期する方法と視聴ガイド"
      lead="世界最高峰の強度とスピードを誇るイングランド・プレミアリーグ。三笘薫（ブライトン）、遠藤航（リヴァプール）、鎌田大地・冨安健洋（クリスタル・パレス）ら日本人選手の活躍もあり、週末の観戦を楽しみにしているファンは年々増えています。本記事では、複雑なキックオフ変更にも対応できるGoogleカレンダー自動同期の方法と、日本国内での視聴ガイドをまとめました。"
      broadcastSectionTitle="プレミアリーグ・FAカップの視聴サービス"
      broadcastSectionLead="イングランド・プレミアリーグおよびFAカップの主な配信先はこちらです。最新スケジュールとあわせてチェックしましょう。"
      broadcastLinks={plBroadcast.links}
    >
      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          1. プレミアリーグの日程管理が難しい3つの理由
        </h2>
        <p>
          プレミアリーグは全38節のリーグ戦に加えて、FAカップ、カラバオカップ、さらにはUEFAチャンピオンズリーグ（CL）やヨーロッパリーグ（EL）と過密日程で進行します。手動でスケジュールを管理していると、次のような見落としが起こりがちです。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-white">放映権調整による開催日時の変更：</strong>
            当初「土曜23:00」と仮発表されていた試合が、約1か月前に日曜深夜や月曜深夜（日本時間火曜早朝）へ移動するケースが頻繁にあります。
          </li>
          <li>
            <strong className="text-white">サマータイム（夏時間・冬時間）の切り替わり：</strong>
            毎年3月末と10月末にイギリスとの時差が8時間から9時間（またはその逆）へ変化するため、いつもの感覚でいるとキックオフを1時間勘違いしやすくなります。
          </li>
          <li>
            <strong className="text-white">カップ戦勝ち上がりによる順延：</strong>
            FAカップ準々決勝以降へ進出するとリーグ戦が平日深夜へ振り替えられ、突然ミッドウィーク開催が追加されることがあります。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          2. PitchSyncでGoogleカレンダーへ自動同期する手順
        </h2>
        <p>
          PitchSyncを使えば、プレミアリーグの推しクラブや日本人選手を選ぶだけで、日本時間（Asia/Tokyo）に正確に変換された試合日程がGoogleカレンダーへ自動で追加されます。設定は3ステップで完了します。
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-slate-300">
          <li>
            PitchSyncのトップページからGoogleアカウントでログインします（既存の予定とは別に専用サブカレンダー「PitchSync」が自動作成されます）。
          </li>
          <li>
            「クラブ・選手」タブで <strong className="text-white">Premier League（イングランド）</strong> の順位表を開き、アーセナル・リヴァプール・マンチェスター・シティ・ブライトンなど応援しているクラブをワンタップで追加します。三笘薫や遠藤航など日本人選手単位での登録も可能です。
          </li>
          <li>
            画面下部の「今すぐ同期」ボタンを押すと、日時が公式確定した試合が即座にGoogleカレンダーへ登録されます。以降は毎日朝7:00と夜20:00に自動で最新化されるため、サマータイム切り替えや急な日程変更も手間なく追従します。
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          3. 日本国内でのプレミアリーグ・FAカップ視聴方法
        </h2>
        <p>
          日本国内でプレミアリーグおよびFAカップをリアルタイム・見逃し配信で楽しむ際の主な視聴先が <strong className="text-emerald-300">U-NEXT（サッカーパック）</strong> です。全380試合のライブ配信に加えて、ハイライトや特集番組もスマホ・PC・テレビの大画面で視聴できます。
        </p>
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
          <p className="font-bold text-emerald-300">
            観戦をもっと快適にするポイント
          </p>
          <p className="mt-1.5">
            PitchSyncで登録されたGoogleカレンダーの予定メモ欄には、大会名・節数とともに配信先と視聴案内ページへのリンクが自動記載されます。試合当日にカレンダー通知からそのまま視聴サービスを開けるため、「どのサービスで放送しているか探している間に前半が終わっていた」という失敗を防げます。
          </p>
        </div>
      </section>
    </GuideArticleLayout>
  );
}
