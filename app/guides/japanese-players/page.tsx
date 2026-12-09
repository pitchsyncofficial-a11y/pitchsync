import type { Metadata } from "next";
import { GuideArticleLayout } from "@/components/GuideArticleLayout";
import {
  getBroadcastInfo,
  type BroadcastServiceLink,
} from "@/lib/broadcast-links";

export const metadata: Metadata = {
  title:
    "欧州で活躍する日本人選手の出場試合をまとめて追いかけるカレンダー活用術 | PitchSync",
  description:
    "三笘薫・久保建英・遠藤航・堂安律・南野拓実・上田綺世・中村敬斗ら欧州5大リーグの日本人選手や日本代表（SAMURAI BLUE）の試合日程をGoogleカレンダーで一括管理する方法を解説します。",
};

export default function JapanesePlayersGuidePage() {
  const japanBroadcast = getBroadcastInfo(10, "SAMURAI BLUE", "WC");
  const serieA = getBroadcastInfo(135, "Serie A", "SA");

  const combinedLinks: BroadcastServiceLink[] = [
    ...japanBroadcast.links,
    ...serieA.links.filter((l) => l.brand === "dazn_pass"),
  ];

  return (
    <GuideArticleLayout
      currentSlug="japanese-players"
      category="日本人選手・日本代表（SAMURAI BLUE）"
      flagCode="JP"
      readTime="約3分"
      title="欧州で活躍する日本人選手の出場試合をまとめて追いかけるカレンダー活用術"
      lead="現在、プレミアリーグ・ラ・リーガ・セリエA・ブンデスリーガ・リーグ・アンの欧州5大リーグすべてに多数の日本人選手が所属し、毎週末のように世界の舞台で躍動しています。しかし複数の国・複数リーグをまたいで推しの日本人選手を追いかけるのは大変です。この記事では、日本人選手と日本代表（SAMURAI BLUE）の試合をGoogleカレンダー1つで追いかける活用術を紹介します。"
      broadcastSectionTitle="日本人選手の出場試合・日本代表戦の主な配信サービス"
      broadcastSectionLead="所属リーグや代表戦によって配信先が異なります。PitchSyncのカレンダーメモ欄から毎試合の配信先をすぐ確認できます。"
      broadcastLinks={combinedLinks}
    >
      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          1. 欧州5大リーグを横断する日本人選手チェックの悩み
        </h2>
        <p>
          たとえば週末に「三笘薫（ブライトン）」「久保建英（レアル・ソシエダ）」「堂安律（フランクフルト）」「南野拓実（モナコ）」「中村敬斗（リヨン）」の試合を全部チェックしたいと思っても、5か国のリーグ日程を別々のサイトやアプリで調べるのは大きな負担になります。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            リーグごとに日程発表のタイミングや時間帯がバラバラで、同じ時間帯に日本人対決が重なっていることに気づきにくい。
          </li>
          <li>
            クラブ名だけでは「どの日本人選手の試合なのか」がカレンダー上でパッと分かりづらい。
          </li>
          <li>
            代表ウィークに入ると、W杯アジア予選や国際親善試合など日本代表（SAMURAI BLUE）の試合日程も別枠で追う必要がある。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          2. 選手名タグ＆色分けでカレンダーの視認性を劇的にアップ
        </h2>
        <p>
          PitchSyncには、欧州5大リーグ所属の日本人選手マスターデータと、日本代表（SAMURAI BLUE）専用の選択枠が標準搭載されています。ひらがな・カタカナ・漢字・英語のどれでも検索でき、リーグ別タブからワンタップで追加できます。
        </p>
        <ul className="list-disc space-y-2 pl-5 text-slate-300">
          <li>
            <strong className="text-white">選手名タグをタイトル先頭に自動表示：</strong>
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
              [三笘薫] Brighton vs Arsenal
            </code>{" "}
            のように、予定タイトルの先頭に選手名が自動で付くため、一目でどの選手の試合か分かります。
          </li>
          <li>
            <strong className="text-white">日本人対決や推しクラブ対戦も自動マージ：</strong>
            フォロー中の2人が同じ試合で対戦する場合は予定を重複させず、
            <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
              [三笘薫 / 遠藤航]
            </code>{" "}
            のように1つの予定へ美しく統合されます。
          </li>
          <li>
            <strong className="text-white">選手ごとに11色でカラー分け：</strong>
            Googleカレンダー標準の11色パレットから、お気に入りの選手だけ特別に目立つ色（ピーコックやトマトなど）を設定しておくのもおすすめです。
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="border-l-4 border-emerald-400 pl-3 text-lg font-extrabold text-white sm:text-xl">
          3. 日本代表（SAMURAI BLUE）の日程もまとめて同期
        </h2>
        <p>
          インターナショナルマッチウィークの時期は欧州リーグが中断し、日本代表のW杯予選や国際親善試合が開催されます。PitchSyncの「クラブ・選手」タブ上部にある <strong className="text-emerald-300">日本代表（SAMURAI BLUE）</strong> をONにしておけば、欧州組が集結する代表戦もそのまま同じカレンダーへ自動反映されます。
        </p>
        <p>
          代表戦や各リーグ戦は DAZN・U-NEXT・ABEMA など試合によって視聴先が異なりますが、PitchSyncの予定メモ欄とアプリ内「試合日程」タブに大会別の視聴リンクが自動表示されるため、キックオフ直前でも迷わず観戦を始められます。
        </p>
      </section>
    </GuideArticleLayout>
  );
}
