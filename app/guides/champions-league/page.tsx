import type { Metadata } from "next";
import { GuideArticleLayout } from "@/components/GuideArticleLayout";
import { getBroadcastInfo } from "@/lib/broadcast-links";

export const metadata: Metadata = {
  title:
    "UEFAチャンピオンズリーグ（CL）・ELの日程見逃し防止＆視聴方法まとめ | PitchSync",
  description:
    "平日深夜に開催されるUEFAチャンピオンズリーグ（CL）・ヨーロッパリーグ（EL）・カンファレンスリーグ（UECL）の見逃しを防ぐカレンダー管理術と、WOWOW・Leminoでの視聴方法を解説します。",
};

export default function ChampionsLeagueGuidePage() {
  const uclBroadcast = getBroadcastInfo(2, "UEFA Champions League", "CL");

  return (
    <GuideArticleLayout
      currentSlug="champions-league"
      category="UEFA欧州大会（CL・EL・UECL）"
      flagCode="EU"
      readTime="約3分"
      title="UEFAチャンピオンズリーグ（CL）・ELの日程見逃し防止＆視聴方法まとめ"
      lead="欧州クラブNo.1を決めるUEFAチャンピオンズリーグ（CL）、そして白熱するヨーロッパリーグ（EL）・カンファレンスリーグ（UECL）。いずれも日本時間では平日の深夜4:00〜5:00（夏時間は3:45〜4:00）キックオフとなるため、うっかり試合日を忘れたり、決勝トーナメントのカード確定に気づき遅れたりしやすい大会です。この記事では、CL・EL・UECLを確実に追いかけるスケジュール管理と視聴方法を整理します。"
      broadcastSectionTitle="UEFAチャンピオンズリーグ（CL）・EL・UECLの視聴サービス"
      broadcastSectionLead="UEFA主催の欧州3大会（CL・EL・UECL）の日本国内における主な配信・放送サービスはこちらから確認できます。"
      broadcastLinks={uclBroadcast.links}
    >
      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          1. 新フォーマット（リーグフェーズ）で試合数と日程がさらに複雑に
        </h2>
        <p>
          近年のUEFA主催大会はリーグフェーズ制へ移行し、従来のグループステージよりも参加クラブ数・対戦カード数が増加しました。さらに1月末までリーグフェーズが続き、2月のノックアウトフェーズ・プレーオフを経てラウンド16、準々決勝、準決勝、決勝へと進みます。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-white">火曜・水曜・木曜のミッドウィーク開催：</strong>
            CLは火曜・水曜深夜（日本時間水曜・木曜早朝）、EL・UECLは木曜深夜（日本時間金曜早朝）に集中して開催されます。
          </li>
          <li>
            <strong className="text-white">早い時間帯のキックオフ枠が存在：</strong>
            一部の試合は深夜1:45〜2:45開始の「アーリーキックオフ」枠に割り当てられるため、通常の4:00開始と思い込むと試合開始に間に合いません。
          </li>
          <li>
            <strong className="text-white">抽選直後に確定する決勝トーナメント日程：</strong>
            プレーオフや準々決勝以降は組み合わせ抽選後に順次キックオフが発表されるため、手動登録では追い切れません。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          2. リーグ戦と欧州大会を同じカレンダーで一括管理する方法
        </h2>
        <p>
          PitchSyncでは、応援しているクラブ（例：ACミラン、レアル・マドリード、アーセナル、バイエルン、PSGなど）や日本人選手を1回登録するだけで、国内リーグ戦だけでなく <strong className="text-white">CL・EL・UECLの全公式戦も自動で取得・同期</strong> されます。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            予定タイトルには <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">[ACM] Milan vs Real Madrid</code> のようにクラブ略称や選手名タグを自動付与でき、複数クラブをフォローしていても一目で判別できます。
          </li>
          <li>
            未定の仮日程は登録せず、公式にキックオフ日時が確定した試合から自動でカレンダーへ追加されるため、予定表がノイズで埋まることもありません。
          </li>
          <li>
            毎日朝7:00・夜20:00の自動同期により、深夜試合が終わった朝には試合結果スコアもカレンダーへ反映されます。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          3. CL・EL・UECLの主な放送・配信サービスと観戦のコツ
        </h2>
        <p>
          日本国内でCL・EL・UECLを視聴する際の中心となるのが <strong className="text-emerald-300">WOWOW</strong>（WOWOWオンデマンド含む）です。リーグフェーズから決勝まで主要カードをライブ配信・見逃し配信で楽しめます。また、対象試合や関連番組については <strong className="text-emerald-300">Lemino</strong> での配信展開もあわせてチェックしておくと安心です。
        </p>
        <p>
          平日深夜の生観戦を狙う場合は、PitchSyncの設定タブから「キックオフ前の事前通知リマインダー」を15分前または30分前に設定しておくと、スマホの通知で確実に目を覚ませます。早朝に仕事や学校がある日は、見逃し配信でネタバレを避けながら追っかけ再生するスタイルもおすすめです。
        </p>
      </section>
    </GuideArticleLayout>
  );
}
