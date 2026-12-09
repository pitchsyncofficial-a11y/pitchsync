/**
 * 日本語検索ユーティリティ・クラブ名短縮変換・国別ビッグクラブ＆2026-27欧州5大リーグ日本人選手マスターデータ
 */

/**
 * ひらがなをカタカナへ変換（例: "みらん" -> "ミラン", "みとま" -> "ミトマ"）
 */
export function hiraganaToKatakana(str: string): string {
  return str.replace(/[\u3041-\u3096]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) + 0x60)
  );
}

/**
 * カタカナをひらがなへ変換
 */
export function katakanaToHiragana(str: string): string {
  return str.replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

/**
 * 検索比較用の正規化（全角半角・ひらがな→カタカナ・小文字化・アクセント記号除去）
 */
export function normalizeSearchText(input: string): string {
  return hiraganaToKatakana(input.normalize("NFKC"))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[\s・\-_.'’]/g, "")
    .trim();
}

/**
 * ひらがな・カタカナ・漢字・英語（大文字小文字無視）のどれでも部分一致判定
 */
export function matchesSearchQuery(
  query: string,
  targets: Array<string | null | undefined>
): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;

  return targets.some((target) => {
    if (!target) return false;
    return normalizeSearchText(target).includes(normalizedQuery);
  });
}

// =========================================================
// 1. クラブ名短縮変換（Googleカレンダータイトル用）
// =========================================================

function normalizeClubKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const RAW_SHORT_CLUB_NAME_MAP: Record<string, string> = {
  // Italy
  "AC Milan": "Milan",
  Milan: "Milan",
  "Parma Calcio 1913": "Parma",
  Parma: "Parma",
  "FC Internazionale Milano": "Inter",
  "Inter Milan": "Inter",
  Inter: "Inter",
  "Juventus FC": "Juventus",
  Juventus: "Juventus",
  "SSC Napoli": "Napoli",
  Napoli: "Napoli",
  "AS Roma": "Roma",
  Roma: "Roma",
  "SS Lazio": "Lazio",
  Lazio: "Lazio",
  "Atalanta BC": "Atalanta",
  Atalanta: "Atalanta",
  "ACF Fiorentina": "Fiorentina",
  Fiorentina: "Fiorentina",
  "Bologna FC 1909": "Bologna",
  Bologna: "Bologna",
  "Cagliari Calcio": "Cagliari",
  Cagliari: "Cagliari",
  "Torino FC": "Torino",
  "Udinese Calcio": "Udinese",
  "Genoa CFC": "Genoa",
  "Como 1907": "Como",
  "Hellas Verona FC": "Verona",
  "US Lecce": "Lecce",
  "Empoli FC": "Empoli",
  "AC Monza": "Monza",
  "Venezia FC": "Venezia",

  // Spain
  "Real Madrid CF": "Real Madrid",
  "Real Madrid": "Real Madrid",
  "FC Barcelona": "Barcelona",
  Barcelona: "Barcelona",
  "Club Atlético de Madrid": "Atletico Madrid",
  "Atlético Madrid": "Atletico Madrid",
  "Atletico Madrid": "Atletico Madrid",
  "Real Sociedad de Fútbol": "Real Sociedad",
  "Real Sociedad": "Real Sociedad",
  "Valencia CF": "Valencia",
  Valencia: "Valencia",
  "Athletic Club": "Athletic Club",
  "Villarreal CF": "Villarreal",
  Villarreal: "Villarreal",
  "Sevilla FC": "Sevilla",
  "Real Betis Balompié": "Real Betis",
  "Girona FC": "Girona",
  "RCD Mallorca": "Mallorca",
  "RC Celta de Vigo": "Celta Vigo",
  "CA Osasuna": "Osasuna",
  "Getafe CF": "Getafe",
  "Rayo Vallecano de Madrid": "Rayo Vallecano",
  "RCD Espanyol de Barcelona": "Espanyol",
  "Deportivo Alavés": "Alaves",
  "UD Las Palmas": "Las Palmas",

  // England
  "Manchester City FC": "Man City",
  "Manchester City": "Man City",
  "Man City": "Man City",
  "Manchester United FC": "Man United",
  "Manchester United": "Man United",
  "Man United": "Man United",
  "Arsenal FC": "Arsenal",
  Arsenal: "Arsenal",
  "Liverpool FC": "Liverpool",
  Liverpool: "Liverpool",
  "Chelsea FC": "Chelsea",
  Chelsea: "Chelsea",
  "Tottenham Hotspur FC": "Tottenham",
  "Tottenham Hotspur": "Tottenham",
  Tottenham: "Tottenham",
  "Brighton & Hove Albion FC": "Brighton",
  "Brighton & Hove Albion": "Brighton",
  Brighton: "Brighton",
  "Crystal Palace FC": "Crystal Palace",
  "Crystal Palace": "Crystal Palace",
  "Aston Villa FC": "Aston Villa",
  "Aston Villa": "Aston Villa",
  "Leeds United FC": "Leeds",
  "Leeds United": "Leeds",
  Leeds: "Leeds",
  "Newcastle United FC": "Newcastle",
  "Newcastle United": "Newcastle",
  Newcastle: "Newcastle",
  "West Ham United FC": "West Ham",
  "Wolverhampton Wanderers FC": "Wolves",
  "Nottingham Forest FC": "Nottingham Forest",
  "Fulham FC": "Fulham",
  "Brentford FC": "Brentford",
  "Everton FC": "Everton",
  "AFC Bournemouth": "Bournemouth",
  "Ipswich Town FC": "Ipswich",
  "Ipswich Town": "Ipswich",
  "Hull City AFC": "Hull City",
  "Hull City": "Hull City",
  "Coventry City FC": "Coventry",
  "Coventry City": "Coventry",
  "Leicester City FC": "Leicester",
  "Southampton FC": "Southampton",

  // Germany
  "FC Bayern München": "Bayern",
  "Bayern Munich": "Bayern",
  Bayern: "Bayern",
  "Borussia Dortmund": "Dortmund",
  Dortmund: "Dortmund",
  "Bayer 04 Leverkusen": "Leverkusen",
  "Bayer Leverkusen": "Leverkusen",
  Leverkusen: "Leverkusen",
  "Eintracht Frankfurt": "Frankfurt",
  Frankfurt: "Frankfurt",
  "SC Freiburg": "Freiburg",
  Freiburg: "Freiburg",
  "1. FSV Mainz 05": "Mainz",
  "Mainz 05": "Mainz",
  Mainz: "Mainz",
  "TSG 1899 Hoffenheim": "Hoffenheim",
  Hoffenheim: "Hoffenheim",
  "Borussia Mönchengladbach": "Borussia MG",
  "Borussia Monchengladbach": "Borussia MG",
  "Borussia MG": "Borussia MG",
  "VfL Wolfsburg": "Wolfsburg",
  Wolfsburg: "Wolfsburg",
  "FC Schalke 04": "Schalke",
  "Schalke 04": "Schalke",
  "RB Leipzig": "RB Leipzig",
  "VfB Stuttgart": "Stuttgart",
  "SV Werder Bremen": "Werder Bremen",
  "1. FC Union Berlin": "Union Berlin",
  "FC Augsburg": "Augsburg",
  "VfL Bochum 1848": "Bochum",
  "FC St. Pauli 1910": "St. Pauli",
  "1. FC Heidenheim 1846": "Heidenheim",

  // France
  "Paris Saint-Germain FC": "PSG",
  "Paris Saint-Germain": "PSG",
  "Paris Saint Germain": "PSG",
  PSG: "PSG",
  "AS Monaco FC": "Monaco",
  "AS Monaco": "Monaco",
  Monaco: "Monaco",
  "Olympique de Marseille": "Marseille",
  Marseille: "Marseille",
  "Olympique Lyonnais": "Lyon",
  Lyon: "Lyon",
  "LOSC Lille": "Lille",
  Lille: "Lille",
  "Stade de Reims": "Reims",
  Reims: "Reims",
  "Le Havre AC": "Le Havre",
  "Le Havre": "Le Havre",
  "OGC Nice": "Nice",
  "RC Lens": "Lens",
  "Stade Rennais FC 1901": "Rennes",
  "RC Strasbourg Alsace": "Strasbourg",
  "FC Nantes": "Nantes",
  "Toulouse FC": "Toulouse",
  "Stade Brestois 29": "Brest",
  "AJ Auxerre": "Auxerre",
  "Montpellier HSC": "Montpellier",
  "AS Saint-Étienne": "Saint-Etienne",

  // Other European Clubs
  "Sporting Clube de Portugal": "Sporting CP",
  "Sport Lisboa e Benfica": "Benfica",
  "FC Porto": "Porto",
  "PSV": "PSV",
  "Feyenoord Rotterdam": "Feyenoord",
  "AFC Ajax": "Ajax",
  "Celtic FC": "Celtic",
  "Club Brugge KV": "Club Brugge",
};

const SHORT_CLUB_NAME_MAP = new Map<string, string>(
  Object.entries(RAW_SHORT_CLUB_NAME_MAP).map(([k, v]) => [
    normalizeClubKey(k),
    v,
  ])
);

/**
 * クラブのフルネームをカレンダー表示用の短い通称へ変換
 */
export function shortenClubName(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return "TBD";

  const key = normalizeClubKey(trimmed);
  const mapped = SHORT_CLUB_NAME_MAP.get(key);
  if (mapped) return mapped;

  // マップにないクラブは一般的な接頭辞・接尾辞・西暦を自動除去
  let cleaned = trimmed
    .replace(
      /^(?:1\.\s*)?(?:FC|CF|AC|AS|SS|SSC|ACF|SC|AFC|SV|VfL|VfB|FSV|TSG\s*1899|TSG|RCD|UD|CD|OGC|RC|LOSC|US|UC|CA|SD|Club)\s+/i,
      ""
    )
    .replace(/\s+(?:Calcio(?:\s+\d{4})?)$/i, "")
    .replace(
      /\s+(?:FC|CF|AC|BC|SC|AFC|SSC|CFC|HSC|KV|SL|de\s+F[uú]tbol|Balompi[eé])(?:\s+\d{2,4})?$/i,
      ""
    )
    .replace(/\s+(?:18|19|20)\d{2}$/, "")
    .replace(/\s+0[45]$/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    cleaned = trimmed;
  }

  return cleaned;
}

// =========================================================
// 2. 国別ビッグクラブ・ショートカットマスターデータ
// =========================================================

export type ClubCountryCode = "IT" | "GB" | "ES" | "DE" | "FR";

export interface ClubCountryTab {
  code: ClubCountryCode;
  flagCode: "IT" | "ENG" | "ES" | "DE" | "FR";
  label: string;
  leagueLabel: string;
}

export const SAMURAI_BLUE_TEAM = {
  id: 766,
  footballDataId: 766,
  apiFootballId: 12,
  shortCode: "JPN",
  name: "Japan",
  jaName: "日本代表 (SAMURAI BLUE)",
  logo: "https://media.api-sports.io/football/teams/12.png",
  country: "Japan",
} as const;

export function isSamuraiBlueTeamId(
  fdTeamId?: number | null,
  apiTeamId?: number | null,
  teamName?: string | null
): boolean {
  if (fdTeamId === 766 || apiTeamId === 12) return true;
  const lower = (teamName ?? "").trim().toLowerCase();
  return (
    lower === "japan" ||
    lower.includes("samurai blue") ||
    lower.includes("日本代表")
  );
}

export const CLUB_COUNTRY_TABS: ClubCountryTab[] = [
  { code: "IT", flagCode: "IT", label: "イタリア", leagueLabel: "Serie A" },
  { code: "GB", flagCode: "ENG", label: "イングランド", leagueLabel: "Premier League" },
  { code: "ES", flagCode: "ES", label: "スペイン", leagueLabel: "La Liga" },
  { code: "DE", flagCode: "DE", label: "ドイツ", leagueLabel: "Bundesliga" },
  { code: "FR", flagCode: "FR", label: "フランス", leagueLabel: "Ligue 1" },
];

export interface MasterClub {
  footballDataId: number;
  shortCode: string;
  shortName: string;
  enName: string;
  jaName: string;
  kana: string;
  country: ClubCountryCode;
  countryEn: string;
  logo: string;
}

/**
 * クラブ名（短縮名・正式名）-> 3文字英語略称コード辞書
 */
const RAW_CLUB_SHORT_CODE_MAP: Record<string, string> = {
  // Italy
  Milan: "ACM",
  "AC Milan": "ACM",
  Inter: "INT",
  "FC Internazionale Milano": "INT",
  Juventus: "JUV",
  "Juventus FC": "JUV",
  Napoli: "NAP",
  "SSC Napoli": "NAP",
  Roma: "ROM",
  "AS Roma": "ROM",
  Lazio: "LAZ",
  "SS Lazio": "LAZ",
  Atalanta: "ATA",
  "Atalanta BC": "ATA",
  Fiorentina: "FIO",
  "ACF Fiorentina": "FIO",
  Bologna: "BOL",
  "Bologna FC 1909": "BOL",
  Parma: "PAR",
  "Parma Calcio 1913": "PAR",
  Cagliari: "CAG",

  // England
  Arsenal: "ARS",
  "Arsenal FC": "ARS",
  Liverpool: "LIV",
  "Liverpool FC": "LIV",
  "Man City": "MCI",
  "Manchester City": "MCI",
  "Manchester City FC": "MCI",
  "Man United": "MUN",
  "Manchester United": "MUN",
  "Manchester United FC": "MUN",
  Chelsea: "CHE",
  "Chelsea FC": "CHE",
  Tottenham: "TOT",
  "Tottenham Hotspur": "TOT",
  "Tottenham Hotspur FC": "TOT",
  "Aston Villa": "AVL",
  "Aston Villa FC": "AVL",
  Brighton: "BHA",
  "Brighton & Hove Albion": "BHA",
  "Brighton & Hove Albion FC": "BHA",
  "Crystal Palace": "CRY",
  "Crystal Palace FC": "CRY",
  Newcastle: "NEW",
  "Newcastle United": "NEW",
  "Newcastle United FC": "NEW",
  Leeds: "LEE",
  "Leeds United": "LEE",
  "Leeds United FC": "LEE",

  // Spain
  "Real Madrid": "RMA",
  "Real Madrid CF": "RMA",
  Barcelona: "BAR",
  "FC Barcelona": "BAR",
  "Atletico Madrid": "ATM",
  "Atlético Madrid": "ATM",
  "Club Atlético de Madrid": "ATM",
  "Real Sociedad": "RSO",
  "Real Sociedad de Fútbol": "RSO",
  "Athletic Club": "ATH",
  Villarreal: "VIL",
  "Villarreal CF": "VIL",
  Valencia: "VAL",
  "Valencia CF": "VAL",

  // Germany
  Bayern: "BAY",
  "Bayern Munich": "BAY",
  "FC Bayern München": "BAY",
  Dortmund: "BVB",
  "Borussia Dortmund": "BVB",
  Leverkusen: "B04",
  "Bayer Leverkusen": "B04",
  "Bayer 04 Leverkusen": "B04",
  Frankfurt: "SGE",
  "Eintracht Frankfurt": "SGE",
  Freiburg: "SCF",
  "SC Freiburg": "SCF",
  Mainz: "M05",
  "Mainz 05": "M05",
  "1. FSV Mainz 05": "M05",
  Hoffenheim: "TSG",
  "TSG 1899 Hoffenheim": "TSG",
  "Borussia MG": "BMG",
  "Borussia Monchengladbach": "BMG",
  "Borussia Mönchengladbach": "BMG",
  Wolfsburg: "WOB",
  "VfL Wolfsburg": "WOB",

  // France
  PSG: "PSG",
  "Paris Saint-Germain": "PSG",
  "Paris Saint-Germain FC": "PSG",
  Monaco: "ASM",
  "AS Monaco": "ASM",
  "AS Monaco FC": "ASM",
  Marseille: "OM",
  "Olympique de Marseille": "OM",
  Lyon: "OL",
  "Olympique Lyonnais": "OL",
  Lille: "LOSC",
  "LOSC Lille": "LOSC",
  Reims: "SDR",
  "Stade de Reims": "SDR",
  "Le Havre": "HAC",
  "Le Havre AC": "HAC",

  // National Teams
  Japan: "JPN",
  "SAMURAI BLUE": "JPN",
  "日本代表 (SAMURAI BLUE)": "JPN",
};

const CLUB_SHORT_CODE_MAP = new Map<string, string>(
  Object.entries(RAW_CLUB_SHORT_CODE_MAP).map(([k, v]) => [
    normalizeClubKey(k),
    v,
  ])
);

/**
 * クラブの略称コードを取得（既存マップ優先 → tlaFallback → クラブ名の先頭3文字大文字）
 */
export function getClubShortCode(
  teamName: string,
  explicitShortCode?: string | null,
  footballDataId?: number | null,
  tlaFallback?: string | null
): string {
  if (explicitShortCode && explicitShortCode.trim()) {
    return explicitShortCode.trim().toUpperCase();
  }

  if (footballDataId) {
    const master = MASTER_CLUBS.find((c) => c.footballDataId === footballDataId);
    if (master?.shortCode) return master.shortCode;
  }

  const direct = CLUB_SHORT_CODE_MAP.get(normalizeClubKey(teamName));
  if (direct) return direct;

  const shortName = shortenClubName(teamName);
  const fromShort = CLUB_SHORT_CODE_MAP.get(normalizeClubKey(shortName));
  if (fromShort) return fromShort;

  if (tlaFallback && tlaFallback.trim()) {
    return tlaFallback.trim().toUpperCase();
  }

  // 辞書・TLAにもないクラブは英数字の先頭3文字を大文字化
  const alphaNum = shortName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();

  if (alphaNum.length >= 3) {
    return alphaNum.slice(0, 3);
  }
  return alphaNum || teamName.trim().slice(0, 3).toUpperCase();
}

/**
 * 順位表クラブ用の日本語名・カタカナ読み補助辞書（MASTER_CLUBS以外の5大リーグクラブ補完）
 */
const EXTRA_CLUB_JA_MAP: Record<string, { jaName: string; kana: string }> = {
  torino: { jaName: "トリノ", kana: "トリノ" },
  udinese: { jaName: "ウディネーゼ", kana: "ウディネーゼ" },
  genoa: { jaName: "ジェノア", kana: "ジェノア" },
  cagliari: { jaName: "カリアリ", kana: "カリアリ" },
  como: { jaName: "コモ", kana: "コモ" },
  verona: { jaName: "ヴェローナ", kana: "ヴェローナ ベローナ" },
  lecce: { jaName: "レッチェ", kana: "レッチェ" },
  empoli: { jaName: "エンポリ", kana: "エンポリ" },
  monza: { jaName: "モンツァ", kana: "モンツァ" },
  venezia: { jaName: "ヴェネツィア", kana: "ヴェネツィア ベネツィア" },
  sassuolo: { jaName: "サッスオーロ", kana: "サッスオーロ" },
  pisa: { jaName: "ピサ", kana: "ピサ" },
  cremonese: { jaName: "クレモネーゼ", kana: "クレモネーゼ" },
  "west ham": { jaName: "ウェストハム", kana: "ウェストハム ウエストハム" },
  wolves: { jaName: "ウルヴス", kana: "ウルヴス ウルブズ ウォルバーハンプトン" },
  "nottingham forest": { jaName: "ノッティンガム・フォレスト", kana: "ノッティンガム フォレスト" },
  fulham: { jaName: "フラム", kana: "フラム フルハム" },
  brentford: { jaName: "ブレントフォード", kana: "ブレントフォード" },
  everton: { jaName: "エヴァートン", kana: "エヴァートン エバートン" },
  bournemouth: { jaName: "ボーンマス", kana: "ボーンマス" },
  leeds: { jaName: "リーズ", kana: "リーズ リーズユナイテッド" },
  ipswich: { jaName: "イプスウィッチ", kana: "イプスウィッチ" },
  leicester: { jaName: "レスター", kana: "レスター" },
  southampton: { jaName: "サウサンプトン", kana: "サウサンプトン" },
  burnley: { jaName: "バーンリー", kana: "バーンリー" },
  sunderland: { jaName: "サンダーランド", kana: "サンダーランド" },
  sevilla: { jaName: "セビージャ", kana: "セビージャ セビリヤ" },
  "real betis": { jaName: "レアル・ベティス", kana: "レアルベティス ベティス" },
  girona: { jaName: "ジローナ", kana: "ジローナ" },
  mallorca: { jaName: "マジョルカ", kana: "マジョルカ マヨルカ" },
  "celta vigo": { jaName: "セルタ", kana: "セルタ セルタデビーゴ" },
  osasuna: { jaName: "オサスナ", kana: "オサスナ" },
  getafe: { jaName: "ヘタフェ", kana: "ヘタフェ" },
  "rayo vallecano": { jaName: "ラージョ・バジェカーノ", kana: "ラージョ バジェカーノ" },
  espanyol: { jaName: "エスパニョール", kana: "エスパニョール" },
  alaves: { jaName: "アラベス", kana: "アラベス" },
  "las palmas": { jaName: "ラス・パルマス", kana: "ラスパルマス" },
  levante: { jaName: "レバンテ", kana: "レバンテ" },
  elche: { jaName: "エルチェ", kana: "エルチェ" },
  oviedo: { jaName: "オビエド", kana: "オビエド" },
  "rb leipzig": { jaName: "RBライプツィヒ", kana: "ライプツィヒ アールビーライプツィヒ" },
  stuttgart: { jaName: "シュトゥットガルト", kana: "シュトゥットガルト シュツットガルト" },
  "werder bremen": { jaName: "ブレーメン", kana: "ブレーメン ヴェルダーブレーメン" },
  "union berlin": { jaName: "ウニオン・ベルリン", kana: "ウニオンベルリン ウニオン" },
  augsburg: { jaName: "アウクスブルク", kana: "アウクスブルク" },
  bochum: { jaName: "ボーフム", kana: "ボーフム" },
  "st. pauli": { jaName: "ザンクトパウリ", kana: "ザンクトパウリ" },
  heidenheim: { jaName: "ハイデンハイム", kana: "ハイデンハイム" },
  wolfsburg: { jaName: "ヴォルフスブルク", kana: "ヴォルフスブルク ボルフスブルク" },
  schalke: { jaName: "シャルケ04", kana: "シャルケ シャルケ04" },
  koln: { jaName: "ケルン", kana: "ケルン" },
  hamburger: { jaName: "ハンブルガーSV", kana: "ハンブルガー ハンブルク" },
  nice: { jaName: "ニース", kana: "ニース" },
  lens: { jaName: "RCランス", kana: "ランス アールシーランス" },
  rennes: { jaName: "レンヌ", kana: "レンヌ" },
  strasbourg: { jaName: "ストラスブール", kana: "ストラスブール" },
  nantes: { jaName: "ナント", kana: "ナント" },
  toulouse: { jaName: "トゥールーズ", kana: "トゥールーズ" },
  brest: { jaName: "ブレスト", kana: "ブレスト" },
  auxerre: { jaName: "オセール", kana: "オセール" },
  montpellier: { jaName: "モンペリエ", kana: "モンペリエ" },
  "saint-etienne": { jaName: "サンテティエンヌ", kana: "サンテティエンヌ" },
  angers: { jaName: "アンジェ", kana: "アンジェ" },
  lorient: { jaName: "ロリアン", kana: "ロリアン" },
  "paris fc": { jaName: "パリFC", kana: "パリエフシー" },
  metz: { jaName: "メス", kana: "メス メッツ" },
};

export function getClubJaInfo(
  footballDataId: number,
  teamName: string
): { jaName?: string; kana?: string } {
  const master = MASTER_CLUBS.find((c) => c.footballDataId === footballDataId);
  if (master) {
    return { jaName: master.jaName, kana: master.kana };
  }
  const short = shortenClubName(teamName);
  const key = normalizeClubKey(short);
  const exact = EXTRA_CLUB_JA_MAP[key];
  if (exact) return exact;

  for (const [k, v] of Object.entries(EXTRA_CLUB_JA_MAP)) {
    if (key.includes(k) || k.includes(key)) {
      return v;
    }
  }
  return {};
}

/**
 * タイトルタグ表示のON/OFF設定を既存 user_settings.default_color_id カラムで安全に永続化するためのヘルパー
 * （デフォルトON: "default" 等 / OFF: "default:notags"）
 */
export const NO_TAGS_SETTING_VALUE = "default:notags";

export function decodeShowTitleTags(defaultColorId?: string | null): boolean {
  return defaultColorId !== NO_TAGS_SETTING_VALUE;
}

export function encodeShowTitleTags(showTitleTags: boolean): string {
  return showTitleTags ? "default" : NO_TAGS_SETTING_VALUE;
}

function fdCrest(id: number): string {
  return `https://crests.football-data.org/${id}.png`;
}

export const MASTER_CLUBS: MasterClub[] = [
  // 🇮🇹 イタリア
  {
    footballDataId: 98,
    shortCode: "ACM",
    shortName: "Milan",
    enName: "AC Milan",
    jaName: "ACミラン",
    kana: "エーシーミラン ミラン",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(98),
  },
  {
    footballDataId: 108,
    shortCode: "INT",
    shortName: "Inter",
    enName: "Inter",
    jaName: "インテル",
    kana: "インテル インテルミラノ インテルナツィオナーレ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(108),
  },
  {
    footballDataId: 109,
    shortCode: "JUV",
    shortName: "Juventus",
    enName: "Juventus",
    jaName: "ユヴェントス",
    kana: "ユヴェントス ユベントス ユーベ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(109),
  },
  {
    footballDataId: 113,
    shortCode: "NAP",
    shortName: "Napoli",
    enName: "Napoli",
    jaName: "ナポリ",
    kana: "ナポリ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(113),
  },
  {
    footballDataId: 100,
    shortCode: "ROM",
    shortName: "Roma",
    enName: "AS Roma",
    jaName: "ASローマ",
    kana: "エーエスローマ ローマ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(100),
  },
  {
    footballDataId: 110,
    shortCode: "LAZ",
    shortName: "Lazio",
    enName: "Lazio",
    jaName: "ラツィオ",
    kana: "ラツィオ ラチオ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(110),
  },
  {
    footballDataId: 102,
    shortCode: "ATA",
    shortName: "Atalanta",
    enName: "Atalanta",
    jaName: "アタランタ",
    kana: "アタランタ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(102),
  },
  {
    footballDataId: 99,
    shortCode: "FIO",
    shortName: "Fiorentina",
    enName: "Fiorentina",
    jaName: "フィオレンティーナ",
    kana: "フィオレンティーナ フィオレンティナ ビオラ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(99),
  },
  {
    footballDataId: 103,
    shortCode: "BOL",
    shortName: "Bologna",
    enName: "Bologna",
    jaName: "ボローニャ",
    kana: "ボローニャ ボロニャ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(103),
  },
  {
    footballDataId: 112,
    shortCode: "PAR",
    shortName: "Parma",
    enName: "Parma",
    jaName: "パルマ",
    kana: "パルマ",
    country: "IT",
    countryEn: "Italy",
    logo: fdCrest(112),
  },

  // 🏴 イングランド
  {
    footballDataId: 57,
    shortCode: "ARS",
    shortName: "Arsenal",
    enName: "Arsenal",
    jaName: "アーセナル",
    kana: "アーセナル アーセナルエフシー ガナーズ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(57),
  },
  {
    footballDataId: 64,
    shortCode: "LIV",
    shortName: "Liverpool",
    enName: "Liverpool",
    jaName: "リヴァプール",
    kana: "リヴァプール リバプール レッズ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(64),
  },
  {
    footballDataId: 65,
    shortCode: "MCI",
    shortName: "Man City",
    enName: "Manchester City",
    jaName: "マンチェスター・シティ",
    kana: "マンチェスターシティ マンシティ シティ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(65),
  },
  {
    footballDataId: 66,
    shortCode: "MUN",
    shortName: "Man United",
    enName: "Manchester United",
    jaName: "マンチェスター・ユナイテッド",
    kana: "マンチェスターユナイテッド マンユー ユナイテッド",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(66),
  },
  {
    footballDataId: 61,
    shortCode: "CHE",
    shortName: "Chelsea",
    enName: "Chelsea",
    jaName: "チェルシー",
    kana: "チェルシー ブルーズ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(61),
  },
  {
    footballDataId: 73,
    shortCode: "TOT",
    shortName: "Tottenham",
    enName: "Tottenham Hotspur",
    jaName: "トッテナム",
    kana: "トッテナム トッテナムホットスパー スパーズ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(73),
  },
  {
    footballDataId: 58,
    shortCode: "AVL",
    shortName: "Aston Villa",
    enName: "Aston Villa",
    jaName: "アストン・ヴィラ",
    kana: "アストンヴィラ アストンビラ ヴィラ ビラ",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(58),
  },
  {
    footballDataId: 397,
    shortCode: "BHA",
    shortName: "Brighton",
    enName: "Brighton",
    jaName: "ブライトン",
    kana: "ブライトン ブライトンアンドホーヴアルビオン",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(397),
  },
  {
    footballDataId: 354,
    shortCode: "CRY",
    shortName: "Crystal Palace",
    enName: "Crystal Palace",
    jaName: "クリスタル・パレス",
    kana: "クリスタルパレス パレス",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(354),
  },
  {
    footballDataId: 67,
    shortCode: "NEW",
    shortName: "Newcastle",
    enName: "Newcastle United",
    jaName: "ニューカッスル",
    kana: "ニューカッスル ニューキャッスル ニューカッスルユナイテッド",
    country: "GB",
    countryEn: "England",
    logo: fdCrest(67),
  },

  // 🇪🇸 スペイン
  {
    footballDataId: 86,
    shortCode: "RMA",
    shortName: "Real Madrid",
    enName: "Real Madrid",
    jaName: "レアル・マドリード",
    kana: "レアルマドリード レアルマドリー レアル マドリー",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(86),
  },
  {
    footballDataId: 81,
    shortCode: "BAR",
    shortName: "Barcelona",
    enName: "FC Barcelona",
    jaName: "バルセロナ",
    kana: "バルセロナ バルサ エフシーバルセロナ",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(81),
  },
  {
    footballDataId: 78,
    shortCode: "ATM",
    shortName: "Atletico Madrid",
    enName: "Atletico Madrid",
    jaName: "アトレティコ・マドリード",
    kana: "アトレティコマドリード アトレティコマドリー アトレティコ アトレチコ",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(78),
  },
  {
    footballDataId: 92,
    shortCode: "RSO",
    shortName: "Real Sociedad",
    enName: "Real Sociedad",
    jaName: "レアル・ソシエダ",
    kana: "レアルソシエダ ソシエダ ラレアル",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(92),
  },
  {
    footballDataId: 77,
    shortCode: "ATH",
    shortName: "Athletic Club",
    enName: "Athletic Club",
    jaName: "アスレティック・ビルバオ",
    kana: "アスレティックビルバオ アスレティッククラブ ビルバオ",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(77),
  },
  {
    footballDataId: 94,
    shortCode: "VIL",
    shortName: "Villarreal",
    enName: "Villarreal",
    jaName: "ビジャレアル",
    kana: "ビジャレアル ビヤレアル",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(94),
  },
  {
    footballDataId: 95,
    shortCode: "VAL",
    shortName: "Valencia",
    enName: "Valencia",
    jaName: "バレンシア",
    kana: "バレンシア ヴァレンシア",
    country: "ES",
    countryEn: "Spain",
    logo: fdCrest(95),
  },

  // 🇩🇪 ドイツ
  {
    footballDataId: 5,
    shortCode: "BAY",
    shortName: "Bayern",
    enName: "Bayern Munich",
    jaName: "バイエルン・ミュンヘン",
    kana: "バイエルン バイエルンミュンヘン",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(5),
  },
  {
    footballDataId: 4,
    shortCode: "BVB",
    shortName: "Dortmund",
    enName: "Borussia Dortmund",
    jaName: "ドルトムント",
    kana: "ドルトムント ボルシアドルトムント ビーブイビー",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(4),
  },
  {
    footballDataId: 3,
    shortCode: "B04",
    shortName: "Leverkusen",
    enName: "Bayer Leverkusen",
    jaName: "レバークーゼン",
    kana: "レバークーゼン レヴァークーゼン バイヤーレバークーゼン",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(3),
  },
  {
    footballDataId: 19,
    shortCode: "SGE",
    shortName: "Frankfurt",
    enName: "Eintracht Frankfurt",
    jaName: "フランクフルト",
    kana: "フランクフルト アイントラハトフランクフルト",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(19),
  },
  {
    footballDataId: 17,
    shortCode: "SCF",
    shortName: "Freiburg",
    enName: "SC Freiburg",
    jaName: "フライブルク",
    kana: "フライブルク フライブルグ",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(17),
  },
  {
    footballDataId: 15,
    shortCode: "M05",
    shortName: "Mainz",
    enName: "Mainz 05",
    jaName: "マインツ",
    kana: "マインツ マインツ05",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(15),
  },
  {
    footballDataId: 2,
    shortCode: "TSG",
    shortName: "Hoffenheim",
    enName: "Hoffenheim",
    jaName: "ホッフェンハイム",
    kana: "ホッフェンハイム",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(2),
  },
  {
    footballDataId: 18,
    shortCode: "BMG",
    shortName: "Borussia MG",
    enName: "Borussia Monchengladbach",
    jaName: "ボルシアMG",
    kana: "ボルシアエムジー ボルシアメンヒェングラートバッハ グラードバッハ",
    country: "DE",
    countryEn: "Germany",
    logo: fdCrest(18),
  },

  // 🇫🇷 フランス
  {
    footballDataId: 524,
    shortCode: "PSG",
    shortName: "PSG",
    enName: "Paris Saint-Germain",
    jaName: "パリ・サンジェルマン",
    kana: "パリサンジェルマン パリ ピーエスジー",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(524),
  },
  {
    footballDataId: 548,
    shortCode: "ASM",
    shortName: "Monaco",
    enName: "AS Monaco",
    jaName: "ASモナコ",
    kana: "モナコ エーエスモナコ",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(548),
  },
  {
    footballDataId: 516,
    shortCode: "OM",
    shortName: "Marseille",
    enName: "Olympique de Marseille",
    jaName: "マルセイユ",
    kana: "マルセイユ オリンピックマルセイユ",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(516),
  },
  {
    footballDataId: 523,
    shortCode: "OL",
    shortName: "Lyon",
    enName: "Olympique Lyonnais",
    jaName: "リヨン",
    kana: "リヨン オリンピックリヨン",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(523),
  },
  {
    footballDataId: 521,
    shortCode: "LOSC",
    shortName: "Lille",
    enName: "LOSC Lille",
    jaName: "リール",
    kana: "リール ロスク",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(521),
  },
  {
    footballDataId: 547,
    shortCode: "SDR",
    shortName: "Reims",
    enName: "Stade de Reims",
    jaName: "スタッド・ランス",
    kana: "スタッドランス ランス",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(547),
  },
  {
    footballDataId: 533,
    shortCode: "HAC",
    shortName: "Le Havre",
    enName: "Le Havre",
    jaName: "ル・アーヴル",
    kana: "ルアーヴル ルアーブル アーヴル",
    country: "FR",
    countryEn: "France",
    logo: fdCrest(533),
  },
];

/**
 * 日本語クラブ検索から外部API用の英語クエリへ変換する補助辞書
 */
const JA_TO_EN_CLUB_HINTS: Array<{ keywords: string[]; en: string }> = [
  { keywords: ["セビージャ", "セビリヤ"], en: "Sevilla" },
  { keywords: ["ベティス"], en: "Betis" },
  { keywords: ["ジローナ"], en: "Girona" },
  { keywords: ["マジョルカ", "マヨルカ"], en: "Mallorca" },
  { keywords: ["セルタ"], en: "Celta" },
  { keywords: ["オサスナ"], en: "Osasuna" },
  { keywords: ["ヘタフェ"], en: "Getafe" },
  { keywords: ["エスパニョール"], en: "Espanyol" },
  { keywords: ["トリノ"], en: "Torino" },
  { keywords: ["ウディネーゼ"], en: "Udinese" },
  { keywords: ["ジェノア"], en: "Genoa" },
  { keywords: ["カリアリ"], en: "Cagliari" },
  { keywords: ["コモ"], en: "Como" },
  { keywords: ["ヴェローナ", "ベローナ"], en: "Verona" },
  { keywords: ["ウェストハム", "ウエストハム"], en: "West Ham" },
  { keywords: ["ウルブズ", "ウルヴス", "ウォルバーハンプトン"], en: "Wolverhampton" },
  { keywords: ["フラム", "フルハム"], en: "Fulham" },
  { keywords: ["ブレントフォード"], en: "Brentford" },
  { keywords: ["エヴァートン", "エバートン"], en: "Everton" },
  { keywords: ["ボーンマス"], en: "Bournemouth" },
  { keywords: ["ノッティンガム"], en: "Nottingham" },
  { keywords: ["リーズ"], en: "Leeds" },
  { keywords: ["イプスウィッチ"], en: "Ipswich" },
  { keywords: ["レスター"], en: "Leicester" },
  { keywords: ["サウサンプトン"], en: "Southampton" },
  { keywords: ["ハルシティ"], en: "Hull City" },
  { keywords: ["コヴェントリー", "コベントリー"], en: "Coventry" },
  { keywords: ["ライプツィヒ"], en: "Leipzig" },
  { keywords: ["シュトゥットガルト", "シュツットガルト"], en: "Stuttgart" },
  { keywords: ["ヴォルフスブルク", "ボルフスブルク"], en: "Wolfsburg" },
  { keywords: ["ブレーメン"], en: "Bremen" },
  { keywords: ["ウニオンベルリン"], en: "Union Berlin" },
  { keywords: ["アウクスブルク"], en: "Augsburg" },
  { keywords: ["シャルケ"], en: "Schalke" },
  { keywords: ["ニース"], en: "Nice" },
  { keywords: ["ランス"], en: "Lens" },
  { keywords: ["レンヌ"], en: "Rennes" },
  { keywords: ["ストラスブール"], en: "Strasbourg" },
  { keywords: ["ナント"], en: "Nantes" },
  { keywords: ["トゥールーズ"], en: "Toulouse" },
  { keywords: ["ブレスト"], en: "Brest" },
  { keywords: ["スポルティング"], en: "Sporting" },
  { keywords: ["ベンフィカ"], en: "Benfica" },
  { keywords: ["ポルト"], en: "Porto" },
  { keywords: ["アヤックス"], en: "Ajax" },
  { keywords: ["フェイエノールト"], en: "Feyenoord" },
  { keywords: ["セルティック"], en: "Celtic" },
];

export function translateJaClubQueryToEn(query: string): string {
  const norm = normalizeSearchText(query);
  if (!norm) return query;

  // まず MASTER_CLUBS から探す
  for (const club of MASTER_CLUBS) {
    if (
      matchesSearchQuery(query, [club.jaName, club.kana, club.shortName, club.enName])
    ) {
      return club.enName;
    }
  }

  // 補助辞書から探す
  for (const hint of JA_TO_EN_CLUB_HINTS) {
    if (hint.keywords.some((kw) => normalizeSearchText(kw).includes(norm) || norm.includes(normalizeSearchText(kw)))) {
      return hint.en;
    }
  }

  return query;
}

// =========================================================
// 3. 2026-27シーズン 欧州5大リーグ日本人選手マスターデータ
// =========================================================

export type PlayerLeagueCode = "PL" | "PD" | "SA" | "BL1" | "FL1";

export interface PlayerLeagueTab {
  code: PlayerLeagueCode;
  flagCode: "ENG" | "ES" | "IT" | "DE" | "FR";
  label: string;
}

export const PLAYER_LEAGUE_TABS: PlayerLeagueTab[] = [
  { code: "PL", flagCode: "ENG", label: "プレミア" },
  { code: "PD", flagCode: "ES", label: "ラ・リーガ" },
  { code: "SA", flagCode: "IT", label: "セリエA" },
  { code: "BL1", flagCode: "DE", label: "ブンデス" },
  { code: "FL1", flagCode: "FR", label: "リーグ・アン" },
];

export interface MasterJapanesePlayer {
  id: number;
  name: string;
  kana: string;
  enName: string;
  teamName: string;
  teamJaName: string;
  teamKana: string;
  footballDataTeamId: number;
  league: PlayerLeagueCode;
}

export const JAPANESE_PLAYERS_2026_27: MasterJapanesePlayer[] = [
  // 🏴 プレミアリーグ
  {
    id: 26001,
    name: "遠藤航",
    kana: "エンドウ ワタル",
    enName: "Wataru Endo",
    teamName: "Liverpool",
    teamJaName: "リヴァプール",
    teamKana: "リヴァプール リバプール",
    footballDataTeamId: 64,
    league: "PL",
  },
  {
    id: 26002,
    name: "三笘薫",
    kana: "ミトマ カオル",
    enName: "Kaoru Mitoma",
    teamName: "Brighton",
    teamJaName: "ブライトン",
    teamKana: "ブライトン",
    footballDataTeamId: 397,
    league: "PL",
  },
  {
    id: 26003,
    name: "鎌田大地",
    kana: "カマダ ダイチ",
    enName: "Daichi Kamada",
    teamName: "Crystal Palace",
    teamJaName: "クリスタル・パレス",
    teamKana: "クリスタルパレス パレス",
    footballDataTeamId: 354,
    league: "PL",
  },
  {
    id: 26004,
    name: "冨安健洋",
    kana: "トミヤス タケヒロ",
    enName: "Takehiro Tomiyasu",
    teamName: "Crystal Palace",
    teamJaName: "クリスタル・パレス",
    teamKana: "クリスタルパレス パレス",
    footballDataTeamId: 354,
    league: "PL",
  },
  {
    id: 26005,
    name: "鈴木彩艶",
    kana: "スズキ ザイオン",
    enName: "Zion Suzuki",
    teamName: "Aston Villa",
    teamJaName: "アストン・ヴィラ",
    teamKana: "アストンヴィラ アストンビラ",
    footballDataTeamId: 58,
    league: "PL",
  },
  {
    id: 26006,
    name: "田中碧",
    kana: "タナカ アオ",
    enName: "Ao Tanaka",
    teamName: "Leeds United",
    teamJaName: "リーズ・ユナイテッド",
    teamKana: "リーズ リーズユナイテッド",
    footballDataTeamId: 341,
    league: "PL",
  },
  {
    id: 26007,
    name: "高井幸大",
    kana: "タカイ コウタ",
    enName: "Kota Takai",
    teamName: "Tottenham",
    teamJaName: "トッテナム",
    teamKana: "トッテナム スパーズ",
    footballDataTeamId: 73,
    league: "PL",
  },
  {
    id: 26008,
    name: "前田大然",
    kana: "マエダ ダイゼン",
    enName: "Daizen Maeda",
    teamName: "Ipswich Town",
    teamJaName: "イプスウィッチ",
    teamKana: "イプスウィッチ イプスウィッチタウン",
    footballDataTeamId: 349,
    league: "PL",
  },
  {
    id: 26009,
    name: "守田英正",
    kana: "モリタ ヒデマサ",
    enName: "Hidemasa Morita",
    teamName: "Hull City",
    teamJaName: "ハル・シティ",
    teamKana: "ハルシティ ハル",
    footballDataTeamId: 322,
    league: "PL",
  },
  {
    id: 26010,
    name: "坂元達裕",
    kana: "サカモト タツヒロ",
    enName: "Tatsuhiro Sakamoto",
    teamName: "Coventry City",
    teamJaName: "コヴェントリー",
    teamKana: "コヴェントリー コベントリー コヴェントリーシティ",
    footballDataTeamId: 1076,
    league: "PL",
  },

  // 🇪🇸 ラ・リーガ
  {
    id: 26011,
    name: "久保建英",
    kana: "クボ タケフサ",
    enName: "Takefusa Kubo",
    teamName: "Real Sociedad",
    teamJaName: "レアル・ソシエダ",
    teamKana: "レアルソシエダ ソシエダ",
    footballDataTeamId: 92,
    league: "PD",
  },
  {
    id: 26012,
    name: "喜多壱也",
    kana: "キタ カズヤ",
    enName: "Kazuya Kita",
    teamName: "Real Sociedad",
    teamJaName: "レアル・ソシエダ",
    teamKana: "レアルソシエダ ソシエダ",
    footballDataTeamId: 92,
    league: "PD",
  },
  {
    id: 26013,
    name: "佐藤龍之介",
    kana: "サトウ リュウノスケ",
    enName: "Ryunosuke Sato",
    teamName: "Valencia",
    teamJaName: "バレンシア",
    teamKana: "バレンシア ヴァレンシア",
    footballDataTeamId: 95,
    league: "PD",
  },

  // 🇮🇹 セリエA
  {
    id: 26014,
    name: "菅原由勢",
    kana: "スガワラ ユキナリ",
    enName: "Yukinari Sugawara",
    teamName: "Cagliari",
    teamJaName: "カリアリ",
    teamKana: "カリアリ",
    footballDataTeamId: 104,
    league: "SA",
  },

  // 🇩🇪 ブンデスリーガ
  {
    id: 26015,
    name: "伊藤洋輝",
    kana: "イトウ ヒロキ",
    enName: "Hiroki Ito",
    teamName: "Bayern Munich",
    teamJaName: "バイエルン・ミュンヘン",
    teamKana: "バイエルン バイエルンミュンヘン",
    footballDataTeamId: 5,
    league: "BL1",
  },
  {
    id: 26016,
    name: "堂安律",
    kana: "ドウアン リツ",
    enName: "Ritsu Doan",
    teamName: "Eintracht Frankfurt",
    teamJaName: "フランクフルト",
    teamKana: "フランクフルト アイントラハトフランクフルト",
    footballDataTeamId: 19,
    league: "BL1",
  },
  {
    id: 26017,
    name: "小杉啓太",
    kana: "コスギ ケイタ",
    enName: "Keita Kosugi",
    teamName: "Eintracht Frankfurt",
    teamJaName: "フランクフルト",
    teamKana: "フランクフルト アイントラハトフランクフルト",
    footballDataTeamId: 19,
    league: "BL1",
  },
  {
    id: 26018,
    name: "鈴木唯人",
    kana: "スズキ ユイト",
    enName: "Yuito Suzuki",
    teamName: "SC Freiburg",
    teamJaName: "フライブルク",
    teamKana: "フライブルク フライブルグ",
    footballDataTeamId: 17,
    league: "BL1",
  },
  {
    id: 26019,
    name: "山本理仁",
    kana: "ヤマモト リヒト",
    enName: "Rihito Yamamoto",
    teamName: "SC Freiburg",
    teamJaName: "フライブルク",
    teamKana: "フライブルク フライブルグ",
    footballDataTeamId: 17,
    league: "BL1",
  },
  {
    id: 26020,
    name: "後藤啓介",
    kana: "ゴトウ ケイスケ",
    enName: "Keisuke Goto",
    teamName: "SC Freiburg",
    teamJaName: "フライブルク",
    teamKana: "フライブルク フライブルグ",
    footballDataTeamId: 17,
    league: "BL1",
  },
  {
    id: 26021,
    name: "長田澪",
    kana: "ナガタ ミオ バックハウス ミオ",
    enName: "Mio Backhaus",
    teamName: "SC Freiburg",
    teamJaName: "フライブルク",
    teamKana: "フライブルク フライブルグ",
    footballDataTeamId: 17,
    league: "BL1",
  },
  {
    id: 26022,
    name: "佐野海舟",
    kana: "サノ カイシュウ",
    enName: "Kaishu Sano",
    teamName: "Mainz 05",
    teamJaName: "マインツ",
    teamKana: "マインツ マインツ05",
    footballDataTeamId: 15,
    league: "BL1",
  },
  {
    id: 26023,
    name: "川﨑颯太",
    kana: "カワサキ ソウタ カワザキ",
    enName: "Sota Kawasaki",
    teamName: "Mainz 05",
    teamJaName: "マインツ",
    teamKana: "マインツ マインツ05",
    footballDataTeamId: 15,
    league: "BL1",
  },
  {
    id: 26024,
    name: "町田浩樹",
    kana: "マチダ コウキ",
    enName: "Koki Machida",
    teamName: "Hoffenheim",
    teamJaName: "ホッフェンハイム",
    teamKana: "ホッフェンハイム",
    footballDataTeamId: 2,
    league: "BL1",
  },
  {
    id: 26025,
    name: "板倉滉",
    kana: "イタクラ コウ",
    enName: "Ko Itakura",
    teamName: "Borussia MG",
    teamJaName: "ボルシアMG",
    teamKana: "ボルシアエムジー ボルシアメンヒェングラートバッハ",
    footballDataTeamId: 18,
    league: "BL1",
  },
  {
    id: 26026,
    name: "町野修斗",
    kana: "マチノ シュウト",
    enName: "Shuto Machino",
    teamName: "Borussia MG",
    teamJaName: "ボルシアMG",
    teamKana: "ボルシアエムジー ボルシアメンヒェングラートバッハ",
    footballDataTeamId: 18,
    league: "BL1",
  },
  {
    id: 26027,
    name: "橋岡大樹",
    kana: "ハシオカ ダイキ",
    enName: "Daiki Hashioka",
    teamName: "Borussia MG",
    teamJaName: "ボルシアMG",
    teamKana: "ボルシアエムジー ボルシアメンヒェングラートバッハ",
    footballDataTeamId: 18,
    league: "BL1",
  },
  {
    id: 26028,
    name: "宇野禅斗",
    kana: "ウノ ゼント",
    enName: "Zento Uno",
    teamName: "Borussia MG",
    teamJaName: "ボルシアMG",
    teamKana: "ボルシアエムジー ボルシアメンヒェングラートバッハ",
    footballDataTeamId: 18,
    league: "BL1",
  },
  {
    id: 26029,
    name: "田中聡",
    kana: "タナカ サトシ",
    enName: "Satoshi Tanaka",
    teamName: "Schalke 04",
    teamJaName: "シャルケ04",
    teamKana: "シャルケ シャルケ04",
    footballDataTeamId: 6,
    league: "BL1",
  },
  {
    id: 26030,
    name: "塩貝健人",
    kana: "シオガイ ケント",
    enName: "Kento Shiogai",
    teamName: "VfL Wolfsburg",
    teamJaName: "ヴォルフスブルク",
    teamKana: "ヴォルフスブルク ボルフスブルク",
    footballDataTeamId: 11,
    league: "BL1",
  },

  // 🇫🇷 リーグ・アン
  {
    id: 26031,
    name: "南野拓実",
    kana: "ミナミノ タクミ",
    enName: "Takumi Minamino",
    teamName: "AS Monaco",
    teamJaName: "ASモナコ",
    teamKana: "モナコ エーエスモナコ",
    footballDataTeamId: 548,
    league: "FL1",
  },
  {
    id: 26032,
    name: "上田綺世",
    kana: "ウエダ アヤセ",
    enName: "Ayase Ueda",
    teamName: "LOSC Lille",
    teamJaName: "リール",
    teamKana: "リール",
    footballDataTeamId: 521,
    league: "FL1",
  },
  {
    id: 26033,
    name: "中村敬斗",
    kana: "ナカムラ ケイト",
    enName: "Keito Nakamura",
    teamName: "Olympique Lyonnais",
    teamJaName: "リヨン",
    teamKana: "リヨン オリンピックリヨン",
    footballDataTeamId: 523,
    league: "FL1",
  },
  {
    id: 26034,
    name: "瀬古歩夢",
    kana: "セコ アユム",
    enName: "Ayumu Seko",
    teamName: "Le Havre",
    teamJaName: "ル・アーヴル",
    teamKana: "ルアーヴル ルアーブル",
    footballDataTeamId: 533,
    league: "FL1",
  },
  {
    id: 26035,
    name: "中村草太",
    kana: "ナカムラ ソウタ",
    enName: "Sota Nakamura",
    teamName: "Le Havre",
    teamJaName: "ル・アーヴル",
    teamKana: "ルアーヴル ルアーブル",
    footballDataTeamId: 533,
    league: "FL1",
  },
  {
    id: 26036,
    name: "水多海斗",
    kana: "ミズタ カイト",
    enName: "Kaito Mizuta",
    teamName: "Le Havre",
    teamJaName: "ル・アーヴル",
    teamKana: "ルアーヴル ルアーブル",
    footballDataTeamId: 533,
    league: "FL1",
  },
];
