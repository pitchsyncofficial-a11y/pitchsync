import { JAPANESE_PLAYERS_2026_27, shortenClubName } from "./master-data";

export type MatchGuideLeagueKey =
  | "premier"
  | "serie_a"
  | "la_liga"
  | "bundesliga"
  | "uefa";

export type MatchGuideAudioType = "jp" | "local" | "tbd";

export interface MatchGuideRecord {
  id: string;
  fixture_id: number | null;
  league_key: MatchGuideLeagueKey;
  league_name: string;
  kickoff_at: string;
  home_team: string;
  away_team: string;
  japanese_players: string[];
  broadcasters: string[];
  audio_type: MatchGuideAudioType;
  commentator: string | null;
  analyst: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MatchGuideLeagueTab {
  key: "all" | MatchGuideLeagueKey;
  label: string;
  shortLabel: string;
  flagCode?: string;
}

export const MATCH_GUIDE_LEAGUE_TABS: MatchGuideLeagueTab[] = [
  { key: "all", label: "すべて", shortLabel: "すべて" },
  {
    key: "premier",
    label: "プレミアリーグ",
    shortLabel: "プレミア",
    flagCode: "ENG",
  },
  { key: "serie_a", label: "セリエA", shortLabel: "セリエA", flagCode: "IT" },
  {
    key: "la_liga",
    label: "ラ・リーガ",
    shortLabel: "ラ・リーガ",
    flagCode: "ES",
  },
  {
    key: "bundesliga",
    label: "ブンデスリーガ",
    shortLabel: "ブンデス",
    flagCode: "DE",
  },
  { key: "uefa", label: "CL・EL", shortLabel: "CL・EL", flagCode: "EU" },
];

export const API_FOOTBALL_GUIDE_LEAGUES: Array<{
  leagueId: number;
  leagueKey: MatchGuideLeagueKey;
  leagueNameJa: string;
  defaultBroadcasters: string[];
}> = [
  {
    leagueId: 39,
    leagueKey: "premier",
    leagueNameJa: "プレミアリーグ",
    defaultBroadcasters: ["U-NEXT"],
  },
  {
    leagueId: 135,
    leagueKey: "serie_a",
    leagueNameJa: "セリエA",
    defaultBroadcasters: ["DAZN"],
  },
  {
    leagueId: 140,
    leagueKey: "la_liga",
    leagueNameJa: "ラ・リーガ",
    defaultBroadcasters: ["DAZN", "U-NEXT"],
  },
  {
    leagueId: 78,
    leagueKey: "bundesliga",
    leagueNameJa: "ブンデスリーガ",
    defaultBroadcasters: ["スカパー！", "ABEMA"],
  },
  {
    leagueId: 2,
    leagueKey: "uefa",
    leagueNameJa: "UEFAチャンピオンズリーグ",
    defaultBroadcasters: ["WOWOW", "Lemino"],
  },
  {
    leagueId: 3,
    leagueKey: "uefa",
    leagueNameJa: "UEFAヨーロッパリーグ",
    defaultBroadcasters: ["WOWOW", "Lemino"],
  },
];

export const BROADCASTER_OPTIONS = [
  "U-NEXT",
  "DAZN",
  "WOWOW",
  "Lemino",
  "ABEMA",
  "スカパー！",
  "Amazon DAZN視聴パス",
] as const;

export type BroadcasterBrandStyle =
  | "unext"
  | "dazn"
  | "wowow"
  | "lemino"
  | "abema"
  | "skyperfectv"
  | "dazn_pass"
  | "other";

export interface ResolvedBroadcasterButton {
  name: string;
  buttonLabel: string;
  url: string;
  brand: BroadcasterBrandStyle;
}

function resolveEnvUrl(envVal: string | undefined, fallback: string): string {
  const trimmed = envVal?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

/**
 * 配信サービス名から、既存のアフィリエイト環境変数（未設定時は公式URL）を優先したリンク情報を返す
 */
export function resolveBroadcasterButton(
  broadcasterName: string
): ResolvedBroadcasterButton {
  const raw = broadcasterName.trim();
  const lower = raw.toLowerCase();

  if (lower.includes("u-next") || lower.includes("unext")) {
    return {
      name: raw,
      buttonLabel: "U-NEXTで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_UNEXT_URL,
        "https://video.unext.jp/"
      ),
      brand: "unext",
    };
  }

  if (lower.includes("amazon") || lower.includes("視聴パス")) {
    return {
      name: raw,
      buttonLabel: "AmazonでDAZN視聴パスを見る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_DAZN_PASS_URL,
        "https://www.amazon.co.jp/s?k=DAZN+プリペイドカード"
      ),
      brand: "dazn_pass",
    };
  }

  if (lower.includes("dazn")) {
    return {
      name: raw,
      buttonLabel: "DAZNで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_DAZN_URL,
        "https://www.dazn.com/ja-JP/"
      ),
      brand: "dazn",
    };
  }

  if (lower.includes("wowow")) {
    return {
      name: raw,
      buttonLabel: "WOWOWで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_WOWOW_URL,
        "https://wod.wowow.co.jp/"
      ),
      brand: "wowow",
    };
  }

  if (lower.includes("lemino")) {
    return {
      name: raw,
      buttonLabel: "Leminoで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_LEMINO_URL,
        "https://lemino.docomo.ne.jp/"
      ),
      brand: "lemino",
    };
  }

  if (lower.includes("abema")) {
    return {
      name: raw,
      buttonLabel: "ABEMAで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_ABEMA_URL,
        "https://abema.tv/"
      ),
      brand: "abema",
    };
  }

  if (lower.includes("スカパー") || lower.includes("skyper")) {
    return {
      name: raw,
      buttonLabel: "スカパー！で観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_SKYPERFECTV_URL,
        "https://soccer.skyperfectv.co.jp/"
      ),
      brand: "skyperfectv",
    };
  }

  if (lower.includes("gaora")) {
    return {
      name: raw,
      buttonLabel: "GAORAで観る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_GAORA_URL,
        "https://vod.gaora.co.jp/"
      ),
      brand: "other",
    };
  }

  return {
    name: raw,
    buttonLabel: `${raw}で観る`,
    url: resolveEnvUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_DAZN_URL,
      "https://www.dazn.com/ja-JP/"
    ),
    brand: "other",
  };
}

/**
 * CL / EL 等の欧州大会出場クラブ向けの追加日本人選手マッピング
 */
const EXTRA_EUROPEAN_JAPANESE_PLAYERS: Record<string, string[]> = {
  celtic: ["旗手怜央", "前田大然"],
  "sporting cp": ["守田英正"],
  feyenoord: ["上田綺世"],
  psv: [],
  "club brugge": [],
};

// クラブ短縮名(小文字) -> 所属日本人選手フルネーム一覧マップを構築
const CLUB_TO_JAPANESE_PLAYERS = (() => {
  const map = new Map<string, string[]>();

  const add = (clubName: string, playerName: string) => {
    const key = shortenClubName(clubName).toLowerCase();
    if (!key) return;
    const list = map.get(key) ?? [];
    if (!list.includes(playerName)) {
      list.push(playerName);
      map.set(key, list);
    }
  };

  for (const player of JAPANESE_PLAYERS_2026_27) {
    add(player.teamName, player.name);
  }

  for (const [clubKey, names] of Object.entries(
    EXTRA_EUROPEAN_JAPANESE_PLAYERS
  )) {
    for (const name of names) {
      add(clubKey, name);
    }
  }

  return map;
})();

/**
 * ホーム・アウェイのクラブ名から注目日本人選手名（フルネーム）を自動抽出する
 */
export function findJapanesePlayersForMatch(
  homeTeam: string,
  awayTeam: string
): string[] {
  const result: string[] = [];
  const homeKey = shortenClubName(homeTeam).toLowerCase();
  const awayKey = shortenClubName(awayTeam).toLowerCase();

  for (const name of CLUB_TO_JAPANESE_PLAYERS.get(homeKey) ?? []) {
    if (!result.includes(name)) result.push(name);
  }
  for (const name of CLUB_TO_JAPANESE_PLAYERS.get(awayKey) ?? []) {
    if (!result.includes(name)) result.push(name);
  }

  return result;
}

/**
 * 日本語クラブ通称（X告知文や表示補助用）
 */
const CLUB_JA_SHORT_MAP: Record<string, string> = {
  milan: "ミラン",
  inter: "インテル",
  juventus: "ユヴェントス",
  napoli: "ナポリ",
  roma: "ローマ",
  lazio: "ラツィオ",
  atalanta: "アタランタ",
  fiorentina: "フィオレンティーナ",
  bologna: "ボローニャ",
  parma: "パルマ",
  cagliari: "カリアリ",
  arsenal: "アーセナル",
  liverpool: "リヴァプール",
  "man city": "マンC",
  "man united": "マンU",
  chelsea: "チェルシー",
  tottenham: "トッテナム",
  "aston villa": "アストンヴィラ",
  brighton: "ブライトン",
  "crystal palace": "パレス",
  newcastle: "ニューカッスル",
  leeds: "リーズ",
  "real madrid": "レアル",
  barcelona: "バルセロナ",
  "atletico madrid": "アトレティコ",
  "real sociedad": "ソシエダ",
  valencia: "バレンシア",
  villarreal: "ビジャレアル",
  "athletic club": "ビルバオ",
  bayern: "バイエルン",
  dortmund: "ドルトムント",
  leverkusen: "レバークーゼン",
  frankfurt: "フランクフルト",
  freiburg: "フライブルク",
  mainz: "マインツ",
  hoffenheim: "ホッフェンハイム",
  "borussia mg": "ボルシアMG",
  wolfsburg: "ヴォルフスブルク",
  psg: "PSG",
  monaco: "モナコ",
  marseille: "マルセイユ",
  lyon: "リヨン",
  lille: "リール",
  "le havre": "ル・アーヴル",
};

export function toJaClubShortName(teamName: string): string {
  const shortEn = shortenClubName(teamName);
  return CLUB_JA_SHORT_MAP[shortEn.toLowerCase()] ?? shortEn;
}

/**
 * JST の日付キー（YYYY-MM-DD）を返す
 */
export function getJstDateKey(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/**
 * JST の日付見出し（例: 12月19日（土））を返す
 */
export function formatJstDateHeading(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).format(new Date(iso));
}

/**
 * JST のキックオフ時刻（例: 04:00）を返す
 */
export function formatJstTime(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function getLeagueFlagCode(leagueKey: MatchGuideLeagueKey): string {
  switch (leagueKey) {
    case "premier":
      return "ENG";
    case "serie_a":
      return "IT";
    case "la_liga":
      return "ES";
    case "bundesliga":
      return "DE";
    case "uefa":
    default:
      return "EU";
  }
}

export function formatCommentaryStatus(match: MatchGuideRecord): {
  type: MatchGuideAudioType;
  text: string;
} {
  if (match.audio_type === "jp") {
    const c = match.commentator?.trim();
    const a = match.analyst?.trim();
    if (c && a) {
      return { type: "jp", text: `🎙️ 実況：${c} / 解説：${a}` };
    }
    if (c) {
      return { type: "jp", text: `🎙️ 実況：${c}` };
    }
    if (a) {
      return { type: "jp", text: `🎙️ 解説：${a}` };
    }
    return { type: "jp", text: "🎙️ 日本語実況あり" };
  }

  if (match.audio_type === "local") {
    return { type: "local", text: "現地音声のみ（日本語実況なし）" };
  }

  return { type: "tbd", text: "放送・実況確認中" };
}

/**
 * 選択した試合リストから 140 文字以内の X（Twitter）告知ポスト案を自動生成する
 */
export function buildXPostDraft(
  matches: MatchGuideRecord[],
  headerLabel: string,
  siteUrl = "https://pitchsync-ebon.vercel.app"
): string {
  if (matches.length === 0) {
    return `⚽ ${headerLabel}の欧州サッカー実況・配信ガイドを更新しました！\n▼一覧＆カレンダー自動同期\n${siteUrl}`;
  }

  const sorted = [...matches].sort(
    (a, b) =>
      new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime()
  );

  // 日本人選手出場試合・日本語実況ありの試合を優先的にピックアップ
  const prioritized = [...sorted].sort((a, b) => {
    const scoreA =
      (a.japanese_players.length > 0 ? 4 : 0) +
      (a.audio_type === "jp" ? 2 : 0);
    const scoreB =
      (b.japanese_players.length > 0 ? 4 : 0) +
      (b.audio_type === "jp" ? 2 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return (
      new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime()
    );
  });

  const formatClubWithPlayers = (
    teamName: string,
    matchPlayers: string[]
  ): string => {
    const jaClub = toJaClubShortName(teamName);
    const shortKey = shortenClubName(teamName).toLowerCase();
    const clubPlayers = (CLUB_TO_JAPANESE_PLAYERS.get(shortKey) ?? []).filter(
      (p) => matchPlayers.includes(p)
    );
    if (clubPlayers.length > 0) {
      return `${jaClub}(${clubPlayers.slice(0, 2).join("・")})`;
    }
    return jaClub;
  };

  const formatMatchLine = (m: MatchGuideRecord, compact: boolean): string => {
    const time = formatJstTime(m.kickoff_at);
    const homeLabel = formatClubWithPlayers(m.home_team, m.japanese_players);
    const awayLabel = formatClubWithPlayers(m.away_team, m.japanese_players);

    // マップ外で手動入力された日本人選手がいれば後ろに補完
    const attached = `${homeLabel}${awayLabel}`;
    const remainingPlayers = m.japanese_players.filter(
      (p) => !attached.includes(p)
    );
    const matchup =
      remainingPlayers.length > 0
        ? `${homeLabel}vs${awayLabel}(${remainingPlayers.join("・")})`
        : `${homeLabel}vs${awayLabel}`;

    const tv = m.broadcasters.slice(0, 2).join("/");
    let audio = "";
    if (!compact) {
      if (m.audio_type === "jp") {
        const parts: string[] = [];
        if (m.commentator?.trim()) parts.push(`実況:${m.commentator.trim()}`);
        if (m.analyst?.trim()) parts.push(`解説:${m.analyst.trim()}`);
        audio = parts.length > 0 ? ` ${parts.join(" ")}` : " 日本語実況";
      } else if (m.audio_type === "local") {
        audio = " 現地音";
      }
    } else if (m.audio_type === "jp") {
      if (m.commentator?.trim()) {
        audio = ` 🎙️${m.commentator.trim()}`;
      } else {
        audio = " 🎙️日実況";
      }
    }

    const tvSuffix = tv ? ` [${tv}]` : "";
    return `${time} ${matchup}${audio}${tvSuffix}`;
  };

  const header = `⚽${headerLabel} 欧州サッカー実況・配信`;
  const footer = `▼一覧&カレンダー同期\n${siteUrl}`;

  // 140文字に収まる最大試合数まで詳細行を積む
  const lines: string[] = [];
  for (const m of prioritized.slice(0, 4)) {
    const candidateDetail = formatMatchLine(m, false);
    const candidateCompact = formatMatchLine(m, true);
    const tryDetail = [header, ...lines, candidateDetail, footer].join("\n");
    if (tryDetail.length <= 140) {
      lines.push(candidateDetail);
      continue;
    }
    const tryCompact = [header, ...lines, candidateCompact, footer].join("\n");
    if (tryCompact.length <= 140) {
      lines.push(candidateCompact);
    } else if (lines.length === 0) {
      // 1試合目だけで140字超えの場合はトリム
      const budget = Math.max(20, 140 - header.length - footer.length - 3);
      lines.push(candidateCompact.slice(0, budget));
      break;
    } else {
      break;
    }
  }

  return [header, ...lines, footer].join("\n");
}
