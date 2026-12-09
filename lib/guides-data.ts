export interface GuideSummary {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  category: string;
  flagCode: string;
  readTime: string;
  broadcastLabel: string;
}

export const GUIDES_LIST: GuideSummary[] = [
  {
    slug: "premier-league",
    href: "/guides/premier-league",
    title: "プレミアリーグの試合日程をGoogleカレンダーに自動同期する方法と視聴ガイド",
    shortTitle: "プレミアリーグ自動同期＆視聴ガイド",
    description:
      "三笘薫・遠藤航・鎌田大地ら日本人選手も躍動するプレミアリーグとFAカップの試合日程を日本時間で自動管理し、U-NEXT（サッカーパック）で迷わず視聴するコツを解説します。",
    category: "イングランド",
    flagCode: "ENG",
    readTime: "約3分",
    broadcastLabel: "U-NEXT（サッカーパック）",
  },
  {
    slug: "champions-league",
    href: "/guides/champions-league",
    title: "UEFAチャンピオンズリーグ（CL）・ELの日程見逃し防止＆視聴方法まとめ",
    shortTitle: "CL・EL・UECL見逃し防止＆視聴まとめ",
    description:
      "平日深夜4:00〜5:00キックオフのCL・EL・UECLを見逃さないためのスケジュール管理法と、WOWOW・Leminoでの視聴方法、決勝トーナメント日程の自動追従を詳しく紹介します。",
    category: "UEFA欧州大会",
    flagCode: "EU",
    readTime: "約3分",
    broadcastLabel: "WOWOW / Lemino",
  },
  {
    slug: "serie-a-bundesliga",
    href: "/guides/serie-a-bundesliga",
    title: "セリエA・ブンデスリーガ・ラ・リーガの試合スケジュール管理と放送・配信案内",
    shortTitle: "セリエA・ブンデス・ラ・リーガ管理＆配信案内",
    description:
      "開催日時の直前変更が多いセリエA・ブンデスリーガ・ラ・リーガおよび国内カップ戦の日程を一元管理する方法と、DAZN・U-NEXT・視聴パスの賢い使い分けをまとめました。",
    category: "欧州主要リーグ",
    flagCode: "IT",
    readTime: "約3分",
    broadcastLabel: "DAZN / U-NEXT",
  },
  {
    slug: "japanese-players",
    href: "/guides/japanese-players",
    title: "欧州で活躍する日本人選手の出場試合をまとめて追いかけるカレンダー活用術",
    shortTitle: "欧州日本人選手の試合追跡カレンダー術",
    description:
      "三笘薫・久保建英・南野拓実・堂安律・上田綺世・中村敬斗ら欧州5大リーグの日本人選手や日本代表（SAMURAI BLUE）の試合をタグ付き＆色分けで追いかける方法を解説します。",
    category: "日本人選手・代表戦",
    flagCode: "JP",
    readTime: "約3分",
    broadcastLabel: "DAZN / U-NEXT / ABEMA",
  },
  {
    slug: "google-calendar-tips",
    href: "/guides/google-calendar-tips",
    title: "深夜キックオフを見逃さない！Googleカレンダー通知設定とPitchSyncの便利な使い方",
    shortTitle: "Googleカレンダー通知＆PitchSync活用術",
    description:
      "専用サブカレンダーのON/OFF切り替え、15分前・30分前・1時間前の事前リマインダー設定、予定文言カスタマイズなど、観戦体験を快適にする実践テクニックを紹介します。",
    category: "カレンダー活用術",
    flagCode: "EU",
    readTime: "約3分",
    broadcastLabel: "Googleカレンダー連携",
  },
];
