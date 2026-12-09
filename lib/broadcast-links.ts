/**
 * 大会別・日本の主な配信サービス＆視聴リンク（アフィリエイトリンク切替対応）マッピングモジュール
 *
 * Vercel / .env.local に以下の環境変数を設定するだけで、
 * 視聴案内ページ（/watch）・アプリ内試合一覧のリンクを一括でアフィリエイトURLへ切り替え可能：
 * - NEXT_PUBLIC_AFFILIATE_UNEXT_URL
 * - NEXT_PUBLIC_AFFILIATE_WOWOW_URL
 * - NEXT_PUBLIC_AFFILIATE_LEMINO_URL
 * - NEXT_PUBLIC_AFFILIATE_DAZN_URL
 * - NEXT_PUBLIC_AFFILIATE_DAZN_PASS_URL
 * - NEXT_PUBLIC_AFFILIATE_GAORA_URL
 * - NEXT_PUBLIC_AFFILIATE_ABEMA_URL
 */

export type BroadcastBrandKey =
  | "unext"
  | "wowow"
  | "lemino"
  | "dazn"
  | "dazn_pass"
  | "gaora"
  | "abema";

export interface BroadcastServiceLink {
  /** サービス短縮名（例: "DAZN", "U-NEXT", "Amazon DAZN視聴パス"） */
  label: string;
  /** ボタン表示文言（例: "DAZNで視聴", "AmazonでDAZN視聴パスを見る"） */
  buttonText: string;
  /** 遷移先URL（環境変数優先・未設定時は公式ページ） */
  url: string;
  brand: BroadcastBrandKey;
  /** 主たる視聴サービスかどうか */
  isPrimary?: boolean;
  /** /watch ページでの補足説明 */
  description?: string;
}

export interface BroadcastLinkInfo {
  serviceName: string;
  primaryUrl: string;
  secondaryUrl?: string;
  links: BroadcastServiceLink[];
  /** 後方互換用の配信ブロック（中継URLなし） */
  calendarBlock: string;
}

export const SITE_BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://pitchsync-ebon.vercel.app"
).replace(/\/+$/, "");

const DEFAULT_URLS = {
  unext: "https://video.unext.jp/",
  wowow: "https://wod.wowow.co.jp/",
  lemino: "https://lemino.docomo.ne.jp/",
  dazn: "https://www.dazn.com/ja-JP/",
  daznPass: "https://www.amazon.co.jp/s?k=DAZN+プリペイドカード",
  gaora: "https://vod.gaora.co.jp/",
  abema: "https://abema.tv/",
} as const;

function resolveUrl(envVal: string | undefined, fallback: string): string {
  const trimmed = envVal?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

function getServiceUrls() {
  return {
    unext: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_UNEXT_URL,
      DEFAULT_URLS.unext
    ),
    wowow: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_WOWOW_URL,
      DEFAULT_URLS.wowow
    ),
    lemino: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_LEMINO_URL,
      DEFAULT_URLS.lemino
    ),
    dazn: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_DAZN_URL,
      DEFAULT_URLS.dazn
    ),
    daznPass: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_DAZN_PASS_URL,
      DEFAULT_URLS.daznPass
    ),
    gaora: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_GAORA_URL,
      DEFAULT_URLS.gaora
    ),
    abema: resolveUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_ABEMA_URL,
      DEFAULT_URLS.abema
    ),
  };
}

/**
 * ASPの「登録サイト経由クリック必須」要件に対応した、
 * PitchSync 視聴案内中継ページ（/watch）のURLを生成する
 */
export function buildWatchPageUrl(params: {
  league?: string | null;
  match?: string | null;
  leagueId?: number | null;
}): string {
  const queryParts: string[] = [];

  const league = params.league?.trim();
  if (league) {
    queryParts.push(`league=${encodeURIComponent(league)}`);
  }

  const match = params.match?.trim();
  if (match) {
    queryParts.push(`match=${encodeURIComponent(match)}`);
  }

  if (typeof params.leagueId === "number" && params.leagueId > 0) {
    queryParts.push(`leagueId=${encodeURIComponent(String(params.leagueId))}`);
  }

  if (queryParts.length === 0) {
    return `${SITE_BASE_URL}/watch`;
  }

  return `${SITE_BASE_URL}/watch?${queryParts.join("&")}`;
}

/**
 * Googleカレンダー予定メモ欄（description）に挿入する配信案内ブロックを生成する
 */
export function buildCalendarBroadcastBlock(
  info: BroadcastLinkInfo,
  watchParams: {
    league?: string | null;
    match?: string | null;
    leagueId?: number | null;
  }
): string {
  const watchUrl = buildWatchPageUrl(watchParams);
  return [
    `📺 放送・配信サービス案内：${info.serviceName}`,
    `🔗 視聴ページを開く：${watchUrl}`,
    "※配信状況は変更される場合があります",
  ].join("\n");
}

function makeInfo(
  serviceName: string,
  links: BroadcastServiceLink[],
  defaultLeagueLabel?: string
): BroadcastLinkInfo {
  const base: BroadcastLinkInfo = {
    serviceName,
    primaryUrl: links[0]?.url ?? DEFAULT_URLS.dazn,
    secondaryUrl: links[1]?.url,
    links,
    calendarBlock: "",
  };
  base.calendarBlock = buildCalendarBroadcastBlock(base, {
    league: defaultLeagueLabel,
  });
  return base;
}

/**
 * API-Football の leagueId / Football-Data.org の大会ID・コード / 大会名文字列から
 * 日本国内の主な配信サービス名と視聴URL情報を返す
 */
export function getBroadcastInfo(
  leagueId?: number | null,
  leagueName?: string | null,
  competitionCode?: string | null
): BroadcastLinkInfo {
  const urls = getServiceUrls();
  const id = leagueId ?? 0;
  const code = (competitionCode ?? "").trim().toUpperCase();
  const rawName = (leagueName ?? "").trim();
  const lower = rawName.toLowerCase();

  // 1. DFBポカール (ID: 81) — ブンデスリーガより先に判定
  if (
    id === 81 ||
    lower.includes("dfb pokal") ||
    lower.includes("dfb-pokal") ||
    lower.includes("ポカール")
  ) {
    return makeInfo(
      "GAORAオンデマンド",
      [
        {
          label: "GAORAオンデマンド",
          buttonText: "GAORAで視聴",
          url: urls.gaora,
          brand: "gaora",
          isPrimary: true,
          description: "DFBポカールのライブ・見逃し配信",
        },
      ],
      rawName || "DFB Pokal"
    );
  }

  // 2. プレミアリーグ (ID: 39 / FD: 2021) ・ FAカップ (ID: 45) ・ コミュニティ・シールド (528)
  if (
    [39, 45, 528, 2021].includes(id) ||
    code === "PL" ||
    lower.includes("premier league") ||
    lower.includes("プレミアリーグ") ||
    lower.includes("fa cup") ||
    lower.includes("faカップ") ||
    lower.includes("community shield") ||
    lower.includes("コミュニティ・シールド")
  ) {
    return makeInfo(
      "U-NEXT（サッカーパック）",
      [
        {
          label: "U-NEXT",
          buttonText: "U-NEXTで視聴",
          url: urls.unext,
          brand: "unext",
          isPrimary: true,
          description: "プレミアリーグ全試合・FAカップを独占ライブ配信",
        },
      ],
      rawName || "Premier League"
    );
  }

  // 3. UEFA チャンピオンズリーグ (ID: 2 / FD: 2001) ・ EL (ID: 3) ・ カンファレンスリーグ (ID: 848) ・ スーパー杯 (531)
  if (
    [2, 3, 848, 531, 2001, 2146, 2154].includes(id) ||
    ["CL", "EL", "ECL", "UECL"].includes(code) ||
    lower.includes("champions league") ||
    lower.includes("チャンピオンズリーグ") ||
    lower.includes("europa league") ||
    lower.includes("ヨーロッパリーグ") ||
    lower.includes("conference league") ||
    lower.includes("カンファレンスリーグ") ||
    lower.includes("uefa super cup") ||
    lower.includes("uefaスーパーカップ") ||
    lower === "cl" ||
    lower === "el" ||
    lower === "uecl"
  ) {
    return makeInfo(
      "WOWOW / Lemino",
      [
        {
          label: "WOWOW",
          buttonText: "WOWOWで視聴",
          url: urls.wowow,
          brand: "wowow",
          isPrimary: true,
          description: "CL・EL・UECLの注目試合をライブ＆アーカイブ配信",
        },
        {
          label: "Lemino",
          buttonText: "Leminoで視聴",
          url: urls.lemino,
          brand: "lemino",
          isPrimary: false,
          description: "対象試合・関連コンテンツの配信をチェック",
        },
      ],
      rawName || "UEFA Champions League"
    );
  }

  // 4. ラ・リーガ (ID: 140 / FD: 2014) ・ コパ・デル・レイ (ID: 143) ・ スーペルコパ (556)
  if (
    [140, 143, 556, 2014].includes(id) ||
    code === "PD" ||
    lower.includes("la liga") ||
    lower.includes("ラ・リーガ") ||
    lower.includes("primera division") ||
    lower.includes("copa del rey") ||
    lower.includes("コパ・デル・レイ") ||
    lower.includes("supercopa de espana") ||
    lower.includes("スーペルコパ")
  ) {
    return makeInfo(
      "DAZN / U-NEXT",
      [
        {
          label: "DAZN",
          buttonText: "DAZNで視聴",
          url: urls.dazn,
          brand: "dazn",
          isPrimary: true,
          description: "ラ・リーガ全試合をライブ＆見逃し配信",
        },
        {
          label: "U-NEXT",
          buttonText: "U-NEXTで視聴",
          url: urls.unext,
          brand: "unext",
          isPrimary: false,
          description: "サッカーパックでラ・リーガ・コパ・デル・レイを視聴",
        },
      ],
      rawName || "La Liga"
    );
  }

  // 5. セリエA (135 / FD: 2019) ・ コッパ・イタリア (137) ・ ブンデスリーガ (78 / FD: 2002) ・ リーグアン (61 / FD: 2015) 他カップ戦
  if (
    [135, 137, 547, 78, 529, 61, 66, 526, 48, 2019, 2002, 2015].includes(id) ||
    ["SA", "BL1", "FL1"].includes(code) ||
    lower.includes("serie a") ||
    lower.includes("セリエa") ||
    lower.includes("coppa italia") ||
    lower.includes("コッパ・イタリア") ||
    lower.includes("supercoppa") ||
    lower.includes("スーペルコッパ") ||
    lower.includes("bundesliga") ||
    lower.includes("ブンデスリーガ") ||
    lower.includes("dfl-supercup") ||
    lower.includes("dflスーパーカップ") ||
    lower.includes("ligue 1") ||
    lower.includes("リーグ・アン") ||
    lower.includes("coupe de france") ||
    lower.includes("クープ・ドゥ・フランス") ||
    lower.includes("trophee des champions") ||
    lower.includes("トロフェ・デ・シャンピオン") ||
    lower.includes("efl cup") ||
    lower.includes("carabao") ||
    lower.includes("カラバオ")
  ) {
    return makeInfo(
      "DAZN",
      [
        {
          label: "DAZN",
          buttonText: "DAZNで視聴",
          url: urls.dazn,
          brand: "dazn",
          isPrimary: true,
          description: "セリエA・ブンデス・リーグアン・国内カップ戦を配信",
        },
        {
          label: "Amazon DAZN視聴パス",
          buttonText: "AmazonでDAZN視聴パスを見る",
          url: urls.daznPass,
          brand: "dazn_pass",
          isPrimary: false,
          description: "プリペイドカード・視聴パスをお得にチェック",
        },
      ],
      rawName || "Serie A"
    );
  }

  // 6. 日本代表戦・代表国際大会（W杯・W杯予選・アジアカップ・ネーションズリーグ・国際親善試合・キリンカップ・EAFF等）
  if (
    [1, 5, 7, 10, 24, 29, 30, 31, 32, 33, 34, 37, 2000].includes(id) ||
    code === "WC" ||
    lower.includes("world cup") ||
    lower.includes("asian cup") ||
    lower.includes("nations league") ||
    lower.includes("ネーションズリーグ") ||
    lower.includes("friendl") ||
    lower.includes("kirin") ||
    lower.includes("キリン") ||
    lower.includes("eaff") ||
    lower.includes("e-1") ||
    lower.includes("samurai blue") ||
    lower.includes("日本代表") ||
    lower.includes("国際親善") ||
    lower.includes("w杯") ||
    lower.includes("ワールドカップ") ||
    lower.includes("アジアカップ")
  ) {
    return makeInfo(
      "DAZN / U-NEXT / ABEMA",
      [
        {
          label: "DAZN",
          buttonText: "DAZNで視聴",
          url: urls.dazn,
          brand: "dazn",
          isPrimary: true,
          description: "W杯アジア予選など日本代表公式戦をライブ配信",
        },
        {
          label: "U-NEXT",
          buttonText: "U-NEXTで視聴",
          url: urls.unext,
          brand: "unext",
          isPrimary: false,
          description: "サッカー関連コンテンツ・対象試合の配信をチェック",
        },
        {
          label: "ABEMA",
          buttonText: "ABEMAで視聴",
          url: urls.abema,
          brand: "abema",
          isPrimary: false,
          description: "日本代表戦・国際大会の中継やハイライトを視聴",
        },
      ],
      rawName || "SAMURAI BLUE"
    );
  }

  // 7. その他の大会（デフォルト）
  return makeInfo(
    "DAZN / U-NEXT",
    [
      {
        label: "DAZN",
        buttonText: "DAZNで視聴",
        url: urls.dazn,
        brand: "dazn",
        isPrimary: true,
        description: "欧州サッカー・主要公式戦を配信",
      },
      {
        label: "U-NEXT",
        buttonText: "U-NEXTで視聴",
        url: urls.unext,
        brand: "unext",
        isPrimary: false,
        description: "サッカーパックで欧州主要大会を視聴",
      },
    ],
    rawName || "European Football"
  );
}
