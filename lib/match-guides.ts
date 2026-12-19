import { JAPANESE_PLAYERS_2026_27, shortenClubName } from "./master-data";

export type MatchGuideLeagueKey =
  | "serie_a"
  | "coppa_italia"
  | "uefa"
  | "premier"
  | "la_liga"
  | "bundesliga";

export type MatchGuideAudioType = "jp" | "local" | "tbd";

export interface MatchGuideRecord {
  id: string;
  fixture_id: number | null;
  league_key: MatchGuideLeagueKey;
  league_name: string;
  kickoff_at: string;
  home_team: string;
  away_team: string;
  home_logo: string | null;
  away_logo: string | null;
  is_italian_club: boolean;
  round_label: string | null;
  japanese_players: string[];
  broadcasters: string[];
  audio_type: MatchGuideAudioType;
  commentator: string | null;
  analyst: string | null;
  created_at?: string;
  updated_at?: string;
}

export const SITE_BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://pitchsync-ebon.vercel.app"
).replace(/\/+$/, "");

export interface MatchGuideLeagueTab {
  key: "all" | MatchGuideLeagueKey;
  label: string;
  shortLabel: string;
  flagCode?: string;
}

export const MATCH_GUIDE_LEAGUE_TABS: MatchGuideLeagueTab[] = [
  { key: "all", label: "すべて", shortLabel: "すべて" },
  { key: "serie_a", label: "セリエA", shortLabel: "セリエA", flagCode: "IT" },
  {
    key: "coppa_italia",
    label: "コッパ・イタリア",
    shortLabel: "イタリア杯",
    flagCode: "IT",
  },
  { key: "uefa", label: "CL・EL・UECL", shortLabel: "CL・EL", flagCode: "EU" },
  {
    key: "premier",
    label: "プレミアリーグ",
    shortLabel: "プレミア",
    flagCode: "ENG",
  },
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
];

export const API_FOOTBALL_GUIDE_LEAGUES: Array<{
  leagueId: number;
  leagueKey: MatchGuideLeagueKey;
  leagueNameJa: string;
  defaultBroadcasters: string[];
  alwaysItalian?: boolean;
}> = [
  {
    leagueId: 135,
    leagueKey: "serie_a",
    leagueNameJa: "セリエA",
    defaultBroadcasters: ["DAZN"],
    alwaysItalian: true,
  },
  {
    leagueId: 137,
    leagueKey: "coppa_italia",
    leagueNameJa: "コッパ・イタリア",
    defaultBroadcasters: ["DAZN"],
    alwaysItalian: true,
  },
  {
    leagueId: 547,
    leagueKey: "coppa_italia",
    leagueNameJa: "スーペルコッパ",
    defaultBroadcasters: ["DAZN"],
    alwaysItalian: true,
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
  {
    leagueId: 848,
    leagueKey: "uefa",
    leagueNameJa: "UEFAカンファレンスリーグ",
    defaultBroadcasters: ["WOWOW", "Lemino"],
  },
  {
    leagueId: 39,
    leagueKey: "premier",
    leagueNameJa: "プレミアリーグ",
    defaultBroadcasters: ["U-NEXT"],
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
];

/**
 * API-Football における主要セリエA・イタリアクラブのチームIDフォールバック辞書
 * （リーグ135からの動的取得に加えて照合する）
 */
export const KNOWN_ITALIAN_API_FOOTBALL_TEAM_IDS = new Set<number>([
  487, // Lazio
  488, // Sassuolo
  489, // AC Milan
  490, // Cagliari
  492, // Napoli
  494, // Udinese
  495, // Genoa
  496, // Juventus
  497, // AS Roma
  498, // Sampdoria
  499, // Atalanta
  500, // Bologna
  502, // Fiorentina
  503, // Torino
  504, // Hellas Verona
  505, // Inter
  511, // Empoli
  512, // Frosinone
  514, // Salernitana
  515, // Spezia
  517, // Venezia
  520, // Cremonese
  523, // Parma
  801, // Pisa
  867, // Lecce
  895, // Como
  1579, // Monza
]);

export const BROADCASTER_OPTIONS = [
  "DAZN",
  "U-NEXT",
  "WOWOW",
  "Lemino",
  "ABEMA",
  "スカパー！",
  "Amazon DAZN視聴パス",
] as const;

export interface ResolvedBroadcasterButton {
  name: string;
  buttonLabel: string;
  url: string;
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
    };
  }

  if (lower.includes("amazon") || lower.includes("視聴パス")) {
    return {
      name: raw,
      buttonLabel: "Amazonで視聴パスを見る",
      url: resolveEnvUrl(
        process.env.NEXT_PUBLIC_AFFILIATE_DAZN_PASS_URL,
        "https://www.amazon.co.jp/s?k=DAZN+プリペイドカード"
      ),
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
    };
  }

  return {
    name: raw,
    buttonLabel: `${raw}で観る`,
    url: resolveEnvUrl(
      process.env.NEXT_PUBLIC_AFFILIATE_DAZN_URL,
      "https://www.dazn.com/ja-JP/"
    ),
  };
}

/**
 * API-Football の league.round 文字列を日本語ラベルへ変換
 * 例: "Regular Season - 16" -> "第16節" / "League Stage - 6" -> "リーグフェーズ第6節"
 */
export function formatApiFootballRoundJa(rawRound?: string | null): string | null {
  const raw = (rawRound ?? "").trim();
  if (!raw) return null;

  const leagueStageMatch = raw.match(/League Stage\s*[-–]\s*(\d+)/i);
  if (leagueStageMatch?.[1]) {
    return `リーグフェーズ第${leagueStageMatch[1]}節`;
  }

  const groupStageMatch = raw.match(/Group Stage\s*[-–]\s*(\d+)/i);
  if (groupStageMatch?.[1]) {
    return `グループステージ第${groupStageMatch[1]}節`;
  }

  const regularMatch = raw.match(/(?:Regular Season|Matchday)\s*[-–]\s*(\d+)/i);
  if (regularMatch?.[1]) {
    return `第${regularMatch[1]}節`;
  }

  const lower = raw.toLowerCase();
  if (lower.includes("round of 16") || lower.includes("1/8")) return "ラウンド16";
  if (lower.includes("round of 32") || lower.includes("1/16")) return "ラウンド32";
  if (lower.includes("quarter")) return "準々決勝";
  if (lower.includes("semi")) return "準決勝";
  if (lower === "final" || lower.endsWith(" final")) return "決勝";
  if (lower.includes("play-off") || lower.includes("playoff")) return "プレーオフ";
  if (lower.includes("1st round")) return "1回戦";
  if (lower.includes("2nd round")) return "2回戦";
  if (lower.includes("3rd round")) return "3回戦";

  return raw;
}

const EXTRA_EUROPEAN_JAPANESE_PLAYERS: Record<string, string[]> = {
  celtic: ["旗手怜央", "前田大然"],
  "sporting cp": ["守田英正"],
  feyenoord: ["上田綺世"],
};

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
  torino: "トリノ",
  udinese: "ウディネーゼ",
  genoa: "ジェノア",
  como: "コモ",
  verona: "ヴェローナ",
  lecce: "レッチェ",
  empoli: "エンポリ",
  monza: "モンツァ",
  venezia: "ヴェネツィア",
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

export function formatJstDateHeading(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).format(new Date(iso));
}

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
    case "serie_a":
    case "coppa_italia":
      return "IT";
    case "premier":
      return "ENG";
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

// =========================================================
// ログイン不要・1試合単体カレンダー登録（Google Calendar URL / .ics）
// =========================================================

function formatUtcCompact(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

export function buildSingleMatchCalendarTitle(match: MatchGuideRecord): string {
  const base = `⚽️ [${match.league_name}] ${match.home_team} vs ${match.away_team}`;
  if (match.japanese_players && match.japanese_players.length > 0) {
    return `${base}（${match.japanese_players.join("・")}）`;
  }
  return base;
}

export function buildSingleMatchCalendarDetails(
  match: MatchGuideRecord
): string {
  const lines: string[] = [];
  const compLine = match.round_label
    ? `${match.league_name} ${match.round_label}`
    : match.league_name;
  lines.push(`大会：${compLine}`);

  const commentary = formatCommentaryStatus(match);
  lines.push(`実況・解説：${commentary.text}`);

  const buttons = (match.broadcasters ?? []).map((b) =>
    resolveBroadcasterButton(b)
  );
  if (buttons.length > 0) {
    lines.push(`配信先：${match.broadcasters.join(" / ")}`);
    for (const btn of buttons) {
      lines.push(`視聴リンク（${btn.name}）：${btn.url}`);
    }
  }

  lines.push("");
  lines.push(`CalcioNote（カルチョノート）：${SITE_BASE_URL}/schedule`);
  lines.push("※配信状況・実況解説は変更される場合があります");
  return lines.join("\n");
}

export function buildSingleMatchGoogleCalendarUrl(
  match: MatchGuideRecord
): string {
  const start = new Date(match.kickoff_at);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: buildSingleMatchCalendarTitle(match),
    dates: `${formatUtcCompact(start)}/${formatUtcCompact(end)}`,
    details: buildSingleMatchCalendarDetails(match),
    ctz: "Asia/Tokyo",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function buildSingleMatchIcsContent(match: MatchGuideRecord): string {
  const start = new Date(match.kickoff_at);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const now = new Date();
  const uid = `calcionote-${match.fixture_id ?? match.id}@calcionote`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CalcioNote//Match Schedule//JA",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${formatUtcCompact(now)}`,
    `DTSTART:${formatUtcCompact(start)}`,
    `DTEND:${formatUtcCompact(end)}`,
    `SUMMARY:${escapeIcsText(buildSingleMatchCalendarTitle(match))}`,
    `DESCRIPTION:${escapeIcsText(buildSingleMatchCalendarDetails(match))}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

/**
 * 選択した試合リストから 140 文字以内の X（Twitter）告知ポスト案を自動生成する（CalcioNote表記）
 */
export function buildXPostDraft(
  matches: MatchGuideRecord[],
  headerLabel: string,
  siteUrl = SITE_BASE_URL
): string {
  if (matches.length === 0) {
    return `⚽ ${headerLabel}のセリエA・欧州サッカー実況＆配信ガイドを更新しました！\n▼CalcioNoteで見る\n${siteUrl}/schedule`;
  }

  const sorted = [...matches].sort(
    (a, b) =>
      new Date(a.kickoff_at).getTime() - new Date(b.kickoff_at).getTime()
  );

  // イタリア勢・日本語実況あり・日本人選手出場試合を優先
  const prioritized = [...sorted].sort((a, b) => {
    const scoreA =
      (a.is_italian_club ? 3 : 0) +
      (a.audio_type === "jp" ? 3 : 0) +
      (a.japanese_players.length > 0 ? 2 : 0);
    const scoreB =
      (b.is_italian_club ? 3 : 0) +
      (b.audio_type === "jp" ? 3 : 0) +
      (b.japanese_players.length > 0 ? 2 : 0);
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
      audio = m.commentator?.trim()
        ? ` 🎙️${m.commentator.trim()}`
        : " 🎙️日実況";
    }

    const tvSuffix = tv ? ` [${tv}]` : "";
    return `${time} ${matchup}${audio}${tvSuffix}`;
  };

  const header = `⚽${headerLabel} 実況・配信ガイド`;
  const footer = `▼CalcioNote\n${siteUrl}/schedule`;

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
      const budget = Math.max(20, 140 - header.length - footer.length - 3);
      lines.push(candidateCompact.slice(0, budget));
      break;
    } else {
      break;
    }
  }

  return [header, ...lines, footer].join("\n");
}
