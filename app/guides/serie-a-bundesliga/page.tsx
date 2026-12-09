import type { Metadata } from "next";
import { GuideArticleLayout } from "@/components/GuideArticleLayout";
import {
  getBroadcastInfo,
  type BroadcastServiceLink,
} from "@/lib/broadcast-links";

export const metadata: Metadata = {
  title:
    "セリエA・ブンデスリーガ・ラ・リーガの試合スケジュール管理と放送・配信案内 | PitchSync",
  description:
    "イタリア・セリエA、ドイツ・ブンデスリーガ、スペイン・ラ・リーガおよび国内カップ戦の日程管理のコツと、DAZN・U-NEXT・視聴パス・GAORAの放送・配信案内を分かりやすく解説します。",
};

export default function SerieABundesligaGuidePage() {
  const serieA = getBroadcastInfo(135, "Serie A", "SA");
  const laLiga = getBroadcastInfo(140, "La Liga", "PD");
  const pokal = getBroadcastInfo(81, "DFB Pokal", null);

  const combinedLinks: BroadcastServiceLink[] = [
    ...serieA.links,
    ...laLiga.links.filter((l) => l.brand === "unext"),
    ...pokal.links,
  ];

  return (
    <GuideArticleLayout
      currentSlug="serie-a-bundesliga"
      category="欧州主要リーグ（イタリア・ドイツ・スペイン）"
      flagCode="IT"
      readTime="約3分"
      title="セリエA・ブンデスリーガ・ラ・リーガの試合スケジュール管理と放送・配信案内"
      lead="戦術の奥深さが魅力のイタリア・セリエA、多くの日本人選手が活躍するドイツ・ブンデスリーガ、そして世界屈指のテクニックが集うスペイン・ラ・リーガ。これら欧州大陸の主要リーグは、開催日時の確定タイミングや配信サービスが大会ごとに異なるのが特徴です。本記事では、複数リーグを横断してストレスなく追いかけるスケジュール管理術と配信サービスの整理をお届けします。"
      broadcastSectionTitle="セリエA・ブンデスリーガ・ラ・リーガ・カップ戦の視聴サービス"
      broadcastSectionLead="DAZNを中心に、ラ・リーガ対応のU-NEXT、お得なDAZN視聴パス、DFBポカール対応のGAORAオンデマンドなど、視聴スタイルにあわせて選べます。"
      broadcastLinks={combinedLinks}
    >
      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          1. 欧州大陸リーグ特有の「直前キックオフ確定」に注意
        </h2>
        <p>
          セリエAやラ・リーガ、ブンデスリーガは、シーズン開幕時点で全節のカードこそ決まっているものの、具体的なキックオフ曜日と時刻は <strong className="text-white">試合の2〜4週間前に順次確定する仕組み</strong> になっています。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-white">セリエA（イタリア）：</strong>
            金曜深夜〜月曜深夜まで開催枠が広く、ビッグマッチ（ミラノダービーやイタリアダービー等）は日本時間の月曜早朝3:45〜4:45に組まれることがよくあります。コッパ・イタリアやスーペルコッパも並行開催されます。
          </li>
          <li>
            <strong className="text-white">ブンデスリーガ（ドイツ）：</strong>
            土曜22:30（冬時間は23:30）一斉開催が基本ですが、CL・EL出場クラブは日曜夜〜深夜へ回るケースが多く、日本人選手同士の直接対決も毎節のように組まれます。
          </li>
          <li>
            <strong className="text-white">ラ・リーガ（スペイン）：</strong>
            現地ナイトゲームが多いため日本時間では深夜4:00〜5:00開始になることが多く、コパ・デル・レイの勝ち上がりによって日程が流動的に変化します。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          2. 確定した試合だけを自動でカレンダー登録するメリット
        </h2>
        <p>
          日程未定のまま「仮日程」をカレンダーへ登録してしまうと、予定が変わった際に古い予定と重複したり、実際とは違う曜日に予定が残ったりする原因になります。
        </p>
        <p>
          PitchSyncでは公式にキックオフ日時が確定した試合だけをGoogleカレンダーへ同期し、未定だった試合は発表され次第、毎日2回（朝7:00・夜20:00）の自動更新で自動的に追加されます。さらに、セリエA・ブンデスリーガ・ラ・リーガ・リーグ・アンの順位表から推しクラブをワンタップで追加できるため、複数国のクラブを同時に応援している方にも最適です。
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          3. 大会別の放送・配信サービスの使い分け
        </h2>
        <p>
          欧州大陸の主要リーグと国内カップ戦は、以下のように配信サービスを押さえておくと迷いません。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-emerald-300">セリエA・コッパ・イタリア・ブンデスリーガ・リーグ・アン：</strong>
            主に <strong className="text-white">DAZN</strong> で配信されています。年間を通じて視聴する方は、Amazonなどで購入できるプリペイド形式の「DAZN視聴パス」を活用するとコストを抑えられます。
          </li>
          <li>
            <strong className="text-emerald-300">ラ・リーガ・コパ・デル・レイ：</strong>
            <strong className="text-white">DAZN</strong> および <strong className="text-white">U-NEXT（サッカーパック）</strong> の双方でチェック可能です。プレミアリーグも観戦する方はU-NEXTにまとめると管理がシンプルになります。
          </li>
          <li>
            <strong className="text-emerald-300">DFBポカール（ドイツ杯）：</strong>
            カップ戦はリーグ戦と配信先が異なる場合があり、<strong className="text-white">GAORAオンデマンド</strong> での配信情報をチェックしておくと安心です。
          </li>
        </ul>
      </section>
    </GuideArticleLayout>
  );
}
