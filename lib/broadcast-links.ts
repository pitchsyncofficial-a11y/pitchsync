/**
 * 大会別・日本の主な配信サービス＆視聴リンク（アフィリエイトリンク切替対応）マッピングモジュール
 *
 * Vercel / .env.local に以下の環境変数を設定するだけで、
 * Googleカレンダーの予定メモ欄・アプリ内試合一覧のリンクを一括でアフィリエイトURLへ切り替え可能：
 * - NEXT_PUBLIC_AFFILIATE_UNEXT_URL
 * - NEXT_PUBLIC_AFFILIATE_WOWOW_URL
 * - NEXT_PUBLIC_AFFILIATE_LEMINO_URL
 * - NEXT_PUBLIC_AFFILIATE_DAZN_URL
 * - NEXT_PUBLIC_AFFILIATE_GAORA_URL
 * - NEXT_PUBLIC_AFFILIATE_ABEMA_URL
 */

export type BroadcastBrandKey =
  | "unext"
  | "wowow"
  | "lemino"
  | "dazn"
  | "gaora"
  | "abema";

export interface BroadcastServiceLink {
  label: string;
  url: string;
  brand: BroadcastBrandKey;
}

export interface BroadcastLinkInfo {
  serviceName: string;
  primaryUrl: string;
  secondaryUrl?: string;
  links: BroadcastServiceLink[];
  calendarBlock: string;
}

const DEFAULT_URLS = {
  unext: "https://video.unext.jp/",
  wowow: "https://wod.wowow.co.jp/",
  lemino: "https://lemino.docomo.ne.jp/",
  dazn: "https://www.dazn.com/ja-JP/",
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

function buildCalendarBlock(
  serviceName: string,
  links: BroadcastServiceLink[]
): string {
  const lines: string[] = [`📺 配信・視聴先：${serviceName}`];

  if (links.length === 1) {
    lines.push(`🔗 視聴ページ：${links[0].url}`);
  } else {
    for (const link of links) {
      lines.push(`🔗 視聴ページ（${link.label}）：${link.url}`);
    }
  }

  lines.push("※配信状況は変更される場合があります");
  return lines.join("\n");
}

function makeInfo(
  serviceName: string,
  links: BroadcastServiceLink[]
): BroadcastLinkInfo {
  return {
    serviceName,
    primaryUrl: links[0]?.url ?? DEFAULT_URLS.dazn,
    secondaryUrl: links[1]?.url,
    links,
    calendarBlock: buildCalendarBlock(serviceName, links),
  };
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
  const lower = (leagueName ?? "").trim().toLowerCase();

  // 1. DFBポカール (ID: 81) — ブンデスリーガより先に判定
  if (
    id === 81 ||
    lower.includes("dfb pokal") ||
    lower.includes("dfb-pokal") ||
    lower.includes("ポカール")
  ) {
    return makeInfo("GAORAオンデマンド", [
      { label: "GAORAオンデマンド", url: urls.gaora, brand: "gaora" },
    ]);
  }

  // 2. プレミアリーグ (ID: 39 / FD: 2021) ・ FAカップ (ID: 45) ・ コミュニティ・シールド (528)
  if (
    [39, 45, 528, 2021].includes(id) ||
    code === "PL" ||
    lower.includes("premier league") ||
    lower.includes("fa cup") ||
    lower.includes("faカップ") ||
    lower.includes("community shield")
  ) {
    return makeInfo("U-NEXT（サッカーパック）", [
      { label: "U-NEXT", url: urls.unext, brand: "unext" },
    ]);
  }

  // 3. UEFA チャンピオンズリーグ (ID: 2 / FD: 2001) ・ EL (ID: 3) ・ カンファレンスリーグ (ID: 848) ・ スーパー杯 (531)
  if (
    [2, 3, 848, 531, 2001, 2146, 2154].includes(id) ||
    ["CL", "EL", "ECL", "UECL"].includes(code) ||
    lower.includes("champions league") ||
    lower.includes("europa league") ||
    lower.includes("conference league") ||
    lower.includes("uefa super cup") ||
    lower === "cl" ||
    lower === "el" ||
    lower === "uecl"
  ) {
    return makeInfo("WOWOW / Lemino", [
      { label: "WOWOW", url: urls.wowow, brand: "wowow" },
      { label: "Lemino", url: urls.lemino, brand: "lemino" },
    ]);
  }

  // 4. ラ・リーガ (ID: 140 / FD: 2014) ・ コパ・デル・レイ (ID: 143) ・ スーペルコパ (556)
  if (
    [140, 143, 556, 2014].includes(id) ||
    code === "PD" ||
    lower.includes("la liga") ||
    lower.includes("primera division") ||
    lower.includes("copa del rey") ||
    lower.includes("コパ・デル・レイ") ||
    lower.includes("supercopa de espana")
  ) {
    return makeInfo("DAZN / U-NEXT", [
      { label: "DAZN", url: urls.dazn, brand: "dazn" },
      { label: "U-NEXT", url: urls.unext, brand: "unext" },
    ]);
  }

  // 5. セリエA (135 / FD: 2019) ・ コッパ・イタリア (137) ・ ブンデスリーガ (78 / FD: 2002) ・ リーグアン (61 / FD: 2015) 他カップ戦
  if (
    [135, 137, 547, 78, 529, 61, 66, 526, 48, 2019, 2002, 2015].includes(id) ||
    ["SA", "BL1", "FL1"].includes(code) ||
    lower.includes("serie a") ||
    lower.includes("coppa italia") ||
    lower.includes("コッパ・イタリア") ||
    lower.includes("supercoppa") ||
    lower.includes("bundesliga") ||
    lower.includes("ligue 1") ||
    lower.includes("coupe de france") ||
    lower.includes("クープ・ドゥ・フランス") ||
    lower.includes("efl cup") ||
    lower.includes("carabao") ||
    lower.includes("カラバオ")
  ) {
    return makeInfo("DAZN（DMM×DAZNホーダイ）", [
      { label: "DAZN", url: urls.dazn, brand: "dazn" },
    ]);
  }

  // 6. 日本代表戦（SAMURAI BLUE：W杯予選・W杯・アジアカップ・国際親善試合・キリンカップ等）
  if (
    [1, 7, 10, 30, 2000].includes(id) ||
    code === "WC" ||
    lower.includes("world cup") ||
    lower.includes("asian cup") ||
    lower.includes("friendl") ||
    lower.includes("kirin") ||
    lower.includes("eaff") ||
    lower.includes("samurai blue") ||
    lower.includes("国際親善") ||
    lower.includes("w杯") ||
    lower.includes("ワールドカップ") ||
    lower.includes("アジアカップ")
  ) {
    return makeInfo("DAZN / U-NEXT / ABEMA", [
      { label: "DAZN", url: urls.dazn, brand: "dazn" },
      { label: "ABEMA", url: urls.abema, brand: "abema" },
    ]);
  }

  // 7. その他の大会（デフォルト）
  return makeInfo("DAZN / U-NEXT", [
    { label: "DAZN", url: urls.dazn, brand: "dazn" },
    { label: "U-NEXT", url: urls.unext, brand: "unext" },
  ]);
}
