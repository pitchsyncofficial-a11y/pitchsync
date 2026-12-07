import type { SupabaseClient } from "@supabase/supabase-js";
import { getClubJaInfo, getClubShortCode, shortenClubName } from "./master-data";
import type { ApiFootballFixture, StandingRow } from "./types";

const FOOTBALL_DATA_BASE_URL = "https://api.football-data.org/v4";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6時間キャッシュ
const COMPETITION_CODES = ["SA", "PL", "PD", "BL1", "FL1", "CL"] as const;

/**
 * 文字列の正規化（小文字化・アクセント記号除去・記号除去）
 */
function normalizeClubName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 主要欧州クラブ名 -> football-data.org チームID マップ
 * （正規化後のキーで参照）
 */
const RAW_TEAM_ID_MAP: Record<string, number> = {
  // Serie A (SA)
  "AC Milan": 98,
  Milan: 98,
  Inter: 108,
  "Inter Milan": 108,
  "FC Internazionale Milano": 108,
  Juventus: 109,
  "Juventus FC": 109,
  Napoli: 113,
  "SSC Napoli": 113,
  "AS Roma": 100,
  Roma: 100,
  Lazio: 110,
  "SS Lazio": 110,
  Atalanta: 102,
  "Atalanta BC": 102,
  Fiorentina: 99,
  "ACF Fiorentina": 99,
  Bologna: 103,
  "Bologna FC 1909": 103,
  Torino: 586,
  Udinese: 115,
  Genoa: 107,
  Parma: 112,
  Cagliari: 104,
  Como: 7397,

  // La Liga (PD)
  "Real Madrid": 86,
  "Real Madrid CF": 86,
  "FC Barcelona": 81,
  Barcelona: 81,
  "Atletico Madrid": 78,
  "Atlético Madrid": 78,
  "Club Atlético de Madrid": 78,
  "Real Sociedad": 92,
  "Real Sociedad de Fútbol": 92,
  Sevilla: 559,
  "Sevilla FC": 559,
  Villarreal: 94,
  "Villarreal CF": 94,
  "Real Betis": 90,
  "Athletic Club": 77,
  "Athletic Bilbao": 77,
  Valencia: 95,
  "Valencia CF": 95,
  Girona: 298,
  "Girona FC": 298,
  Mallorca: 89,
  "RCD Mallorca": 89,
  "Celta Vigo": 558,
  Osasuna: 79,
  Getafe: 82,

  // Premier League (PL)
  "Manchester City": 65,
  "Manchester City FC": 65,
  Arsenal: 57,
  "Arsenal FC": 57,
  Liverpool: 64,
  "Liverpool FC": 64,
  "Manchester United": 66,
  "Manchester United FC": 66,
  Chelsea: 61,
  "Chelsea FC": 61,
  Tottenham: 73,
  "Tottenham Hotspur": 73,
  "Tottenham Hotspur FC": 73,
  Brighton: 397,
  "Brighton & Hove Albion": 397,
  "Brighton & Hove Albion FC": 397,
  "Crystal Palace": 354,
  "Crystal Palace FC": 354,
  "Newcastle United": 67,
  Newcastle: 67,
  "Aston Villa": 58,
  "West Ham": 563,
  "West Ham United": 563,
  Fulham: 63,
  Brentford: 402,
  Everton: 62,
  Bournemouth: 1044,
  "AFC Bournemouth": 1044,
  "Nottingham Forest": 351,
  Wolves: 76,
  "Wolverhampton Wanderers": 76,
  Southampton: 340,
  "Leicester City": 338,
  "Leeds United": 341,
  Leeds: 341,
  "Ipswich Town": 349,
  Ipswich: 349,
  "Hull City": 322,
  "Coventry City": 1076,
  Coventry: 1076,

  // Bundesliga (BL1)
  "Bayern Munich": 5,
  "FC Bayern München": 5,
  "Bayern Munchen": 5,
  "Borussia Dortmund": 4,
  Dortmund: 4,
  "Bayer Leverkusen": 3,
  "Bayer 04 Leverkusen": 3,
  "SC Freiburg": 17,
  Freiburg: 17,
  "RB Leipzig": 721,
  "Eintracht Frankfurt": 19,
  "VfB Stuttgart": 10,
  Stuttgart: 10,
  "Borussia Monchengladbach": 18,
  "Borussia Mönchengladbach": 18,
  "1. FSV Mainz 05": 15,
  Mainz: 15,
  "Mainz 05": 15,
  "Werder Bremen": 12,
  "VfL Wolfsburg": 11,
  "TSG Hoffenheim": 2,
  "Union Berlin": 28,
  "FC Augsburg": 16,
  "VfL Bochum": 36,
  "FC St. Pauli": 20,
  "Schalke 04": 6,
  "FC Schalke 04": 6,
  Schalke: 6,

  // Ligue 1 (FL1)
  "Paris Saint-Germain": 524,
  "Paris Saint Germain": 524,
  PSG: 524,
  "AS Monaco": 548,
  Monaco: 548,
  "Stade de Reims": 547,
  Reims: 547,
  Marseille: 516,
  "Olympique de Marseille": 516,
  Lyon: 523,
  "Olympique Lyonnais": 523,
  Lille: 521,
  "LOSC Lille": 521,
  Nice: 522,
  "OGC Nice": 522,
  Lens: 546,
  "RC Lens": 546,
  Rennes: 529,
  "Stade Rennais": 529,
  Strasbourg: 576,
  "Le Havre": 533,
  "Le Havre AC": 533,

  // Other European Clubs (CL 等で登場しやすい主要クラブ)
  "Sporting CP": 498,
  "Sporting Lisbon": 498,
  Benfica: 1903,
  "SL Benfica": 1903,
  Porto: 503,
  "FC Porto": 503,
  PSV: 674,
  "PSV Eindhoven": 674,
  Feyenoord: 675,
  Ajax: 678,
  "AFC Ajax": 678,
  Celtic: 732,
  "Club Brugge": 851,
};

const NORMALIZED_TEAM_ID_MAP = new Map<string, number>(
  Object.entries(RAW_TEAM_ID_MAP).map(([name, id]) => [
    normalizeClubName(name),
    id,
  ])
);

/**
 * football-data.org API へリクエスト（429レート制限時のリトライ対応）
 */
async function fetchFootballData<T>(path: string): Promise<T> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) {
    throw new Error(
      "FOOTBALL_DATA_API_KEY が環境変数に設定されていません。"
    );
  }

  let attempt = 0;
  const maxRetries = 2;

  while (true) {
    const res = await fetch(`${FOOTBALL_DATA_BASE_URL}${path}`, {
      method: "GET",
      headers: {
        "X-Auth-Token": apiKey,
      },
      cache: "no-store",
    });

    if (res.status === 429 && attempt < maxRetries) {
      attempt += 1;
      const resetHeader = res.headers.get("X-RequestCounter-Reset");
      const waitSec = resetHeader
        ? Math.min(Math.max(Number(resetHeader) || 5, 2), 15)
        : 6;
      await new Promise((resolve) => setTimeout(resolve, waitSec * 1000));
      continue;
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(
        `football-data.org API エラー (${res.status}): ${text.slice(0, 200)}`
      );
    }

    return (await res.json()) as T;
  }
}

interface FootballDataCompetitionTeam {
  id: number;
  name: string;
  shortName?: string | null;
  tla?: string | null;
  crest?: string | null;
}

interface FootballDataCompetitionTeamsResponse {
  teams?: FootballDataCompetitionTeam[];
}

/**
 * 指定リーグのチーム一覧をキャッシュ付き（6時間・0件はキャッシュしない）で取得
 */
async function getCompetitionTeams(
  code: string,
  adminSupabase: SupabaseClient
): Promise<FootballDataCompetitionTeam[]> {
  const cacheKey = `fd_competition_teams_${code}`;

  const { data: cached } = await adminSupabase
    .from("fixtures_cache")
    .select("data, fetched_at")
    .eq("cache_key", cacheKey)
    .maybeSingle();

  if (
    cached?.fetched_at &&
    Array.isArray(cached.data) &&
    cached.data.length > 0
  ) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < CACHE_TTL_MS) {
      return cached.data as FootballDataCompetitionTeam[];
    }
  }

  try {
    const res = await fetchFootballData<FootballDataCompetitionTeamsResponse>(
      `/competitions/${code}/teams`
    );
    const teams = res.teams ?? [];

    if (teams.length > 0) {
      await adminSupabase.from("fixtures_cache").upsert(
        {
          cache_key: cacheKey,
          data: teams,
          fetched_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" }
      );
    }

    return teams;
  } catch (err) {
    console.warn(`[football-data] リーグ ${code} のチーム一覧取得に失敗:`, err);
    return [];
  }
}

/**
 * クラブ名から football-data.org のチームIDを特定
 * 1. 主要クラブ対応マップを優先参照
 * 2. マップになければ SA / PL / PD / BL1 / FL1 / CL のチーム一覧から部分一致検索
 */
export async function resolveFootballDataTeamId(
  teamName: string,
  adminSupabase: SupabaseClient
): Promise<number | null> {
  const normalized = normalizeClubName(teamName);
  if (!normalized) return null;

  // 1. 完全一致（正規化）
  const exactId = NORMALIZED_TEAM_ID_MAP.get(normalized);
  if (exactId) return exactId;

  // 2. マップ内の部分一致（例: "FC Bayern" / "Brighton Hove" など）
  for (const [key, id] of NORMALIZED_TEAM_ID_MAP.entries()) {
    if (
      key.length >= 4 &&
      normalized.length >= 4 &&
      (normalized.includes(key) || key.includes(normalized))
    ) {
      return id;
    }
  }

  // 3. 主要リーグの /v4/competitions/{code}/teams から部分一致検索
  const strippedTarget = normalized
    .replace(/\b(fc|cf|sc|ac|as|ss|ssc|afc|rcd|ud|cd|sv|vfl|vfb|fsv|tsg|rb|ogc|rc|losc|olympique|stade|de|du)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  for (const code of COMPETITION_CODES) {
    const teams = await getCompetitionTeams(code, adminSupabase);
    for (const team of teams) {
      const candidates = [team.name, team.shortName, team.tla]
        .filter((v): v is string => Boolean(v))
        .map(normalizeClubName);

      for (const candidate of candidates) {
        if (!candidate) continue;
        if (
          candidate === normalized ||
          (candidate.length >= 4 &&
            (candidate.includes(normalized) || normalized.includes(candidate))) ||
          (strippedTarget.length >= 4 &&
            (candidate.includes(strippedTarget) ||
              strippedTarget.includes(candidate)))
        ) {
          return team.id;
        }
      }
    }
  }

  return null;
}

interface FootballDataMatch {
  id: number;
  utcDate: string;
  status: string;
  matchday?: number | null;
  stage?: string | null;
  group?: string | null;
  venue?: string | null;
  competition: {
    id: number;
    name: string;
    code?: string | null;
    emblem?: string | null;
  };
  season?: {
    id: number;
    startDate?: string;
    endDate?: string;
  };
  homeTeam: {
    id: number | null;
    name: string | null;
    shortName?: string | null;
    crest?: string | null;
  };
  awayTeam: {
    id: number | null;
    name: string | null;
    shortName?: string | null;
    crest?: string | null;
  };
  score?: {
    winner?: string | null;
    duration?: string | null;
    fullTime?: {
      home: number | null;
      away: number | null;
    };
    extraTime?: {
      home: number | null;
      away: number | null;
    };
    penalties?: {
      home: number | null;
      away: number | null;
    };
  };
}

interface FootballDataMatchesResponse {
  matches?: FootballDataMatch[];
}

function formatStageLabel(
  stage?: string | null,
  matchday?: number | null
): string {
  const stageMap: Record<string, string> = {
    REGULAR_SEASON: "Regular Season",
    LEAGUE_STAGE: "League Stage",
    GROUP_STAGE: "Group Stage",
    PLAYOFFS: "Playoffs",
    LAST_16: "Round of 16",
    QUARTER_FINALS: "Quarter-Finals",
    SEMI_FINALS: "Semi-Finals",
    FINAL: "Final",
    THIRD_PLACE: "Third Place",
  };

  const readableStage = stage
    ? stageMap[stage] ??
      stage
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
    : "";

  if (readableStage && matchday) {
    return `${readableStage} - Matchday ${matchday}`;
  }
  if (matchday) {
    return `Matchday ${matchday}`;
  }
  return readableStage || "未定";
}

function mapFootballDataStatus(
  status: string,
  duration?: string | null
): { short: string; long: string } {
  if (status === "FINISHED") {
    if (duration === "PENALTY_SHOOTOUT") {
      return { short: "PEN", long: "Match Finished (After Penalties)" };
    }
    if (duration === "EXTRA_TIME") {
      return { short: "AET", long: "Match Finished (After Extra Time)" };
    }
    return { short: "FT", long: "Match Finished" };
  }
  switch (status) {
    case "IN_PLAY":
    case "LIVE":
      return { short: "LIVE", long: "In Play" };
    case "PAUSED":
      return { short: "HT", long: "Halftime" };
    case "POSTPONED":
      return { short: "PST", long: "Match Postponed" };
    case "SUSPENDED":
      return { short: "SUSP", long: "Match Suspended" };
    case "CANCELLED":
      return { short: "CANC", long: "Match Cancelled" };
    case "TIMED":
    case "SCHEDULED":
    default:
      return { short: "NS", long: "Scheduled" };
  }
}

/**
 * football-data.org の match オブジェクトを共通 Fixture 形式へ変換
 */
function convertMatchToFixture(
  match: FootballDataMatch,
  fallbackSeason: number
): ApiFootballFixture {
  const statusMapped = mapFootballDataStatus(
    match.status,
    match.score?.duration
  );
  const seasonYear = match.season?.startDate
    ? Number(match.season.startDate.slice(0, 4)) || fallbackSeason
    : fallbackSeason;

  const fullTimeHome = match.score?.fullTime?.home ?? null;
  const fullTimeAway = match.score?.fullTime?.away ?? null;

  const timestamp = Math.floor(new Date(match.utcDate).getTime() / 1000);

  return {
    fixture: {
      id: match.id,
      date: match.utcDate,
      timestamp: Number.isFinite(timestamp) ? timestamp : 0,
      venue: {
        id: null,
        name: match.venue ?? null,
        city: null,
      },
      status: {
        short: statusMapped.short,
        long: statusMapped.long,
        rawStatus: match.status,
        elapsed: null,
      },
    },
    league: {
      id: match.competition.id,
      name: match.competition.name,
      country: match.competition.code ?? "",
      code: match.competition.code ?? null,
      logo: match.competition.emblem ?? "",
      round: formatStageLabel(match.stage, match.matchday),
      matchday: match.matchday ?? null,
      stage: match.stage ?? null,
      season: seasonYear,
    },
    teams: {
      home: {
        id: match.homeTeam.id ?? 0,
        name: match.homeTeam.name ?? match.homeTeam.shortName ?? "TBD",
        logo: match.homeTeam.crest ?? "",
        winner:
          match.score?.winner === "HOME_TEAM"
            ? true
            : match.score?.winner === "AWAY_TEAM"
            ? false
            : null,
      },
      away: {
        id: match.awayTeam.id ?? 0,
        name: match.awayTeam.name ?? match.awayTeam.shortName ?? "TBD",
        logo: match.awayTeam.crest ?? "",
        winner:
          match.score?.winner === "AWAY_TEAM"
            ? true
            : match.score?.winner === "HOME_TEAM"
            ? false
            : null,
      },
    },
    goals: {
      home: fullTimeHome,
      away: fullTimeAway,
    },
    score: {
      fulltime: {
        home: fullTimeHome,
        away: fullTimeAway,
      },
      extratime: {
        home: match.score?.extraTime?.home ?? null,
        away: match.score?.extraTime?.away ?? null,
      },
      penalty: {
        home: match.score?.penalties?.home ?? null,
        away: match.score?.penalties?.away ?? null,
      },
    },
  };
}

/**
 * football-data.org から指定チームの試合一覧を取得（fixtures_cache に6時間キャッシュ）
 * ※ 試合数が0件の結果は絶対にキャッシュせず、すでにキャッシュされている0件データも無視して再取得する
 */
export async function getFootballDataTeamMatches(
  fdTeamId: number,
  season: number,
  adminSupabase: SupabaseClient
): Promise<ApiFootballFixture[]> {
  const cacheKey = `fd_matches_v3_team_${fdTeamId}_season_${season}`;

  const { data: cached } = await adminSupabase
    .from("fixtures_cache")
    .select("data, fetched_at")
    .eq("cache_key", cacheKey)
    .maybeSingle();

  // キャッシュが有効（6時間以内）かつ 1件以上存在する場合のみキャッシュを利用（0件キャッシュは無視）
  if (
    cached?.fetched_at &&
    Array.isArray(cached.data) &&
    cached.data.length > 0
  ) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < CACHE_TTL_MS) {
      return cached.data as ApiFootballFixture[];
    }
  }

  const res = await fetchFootballData<FootballDataMatchesResponse>(
    `/teams/${fdTeamId}/matches`
  );

  const rawMatches = res.matches ?? [];
  const fixtures = rawMatches
    .filter((m) => Boolean(m?.id && m?.utcDate))
    .map((m) => convertMatchToFixture(m, season));

  // 試合数が0件の場合は絶対にキャッシュしない
  if (fixtures.length > 0) {
    await adminSupabase.from("fixtures_cache").upsert(
      {
        cache_key: cacheKey,
        data: fixtures,
        fetched_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  }

  return fixtures;
}

interface FootballDataStandingTableEntry {
  position: number;
  team: {
    id: number;
    name: string;
    shortName?: string | null;
    tla?: string | null;
    crest?: string | null;
  };
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalDifference: number;
}

interface FootballDataStandingsResponse {
  standings?: Array<{
    type: string;
    table?: FootballDataStandingTableEntry[];
  }>;
}

export const SUPPORTED_STANDING_LEAGUES = [
  "SA",
  "PL",
  "PD",
  "BL1",
  "FL1",
] as const;

export type StandingLeagueCode = (typeof SUPPORTED_STANDING_LEAGUES)[number];

/**
 * 指定リーグの現在の順位表（type === "TOTAL"）を football-data.org から取得
 * fixtures_cache に cache_key: "standings_{code}" で6時間キャッシュ（空配列はキャッシュしない）
 */
export async function getCompetitionStandings(
  code: StandingLeagueCode,
  adminSupabase: SupabaseClient
): Promise<StandingRow[]> {
  const cacheKey = `standings_${code}`;

  const { data: cached } = await adminSupabase
    .from("fixtures_cache")
    .select("data, fetched_at")
    .eq("cache_key", cacheKey)
    .maybeSingle();

  if (
    cached?.fetched_at &&
    Array.isArray(cached.data) &&
    cached.data.length > 0
  ) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < CACHE_TTL_MS) {
      return cached.data as StandingRow[];
    }
  }

  const res = await fetchFootballData<FootballDataStandingsResponse>(
    `/competitions/${code}/standings`
  );

  const totalStanding = res.standings?.find((s) => s.type === "TOTAL");
  const rawTable = totalStanding?.table ?? [];

  const rows: StandingRow[] = rawTable.map((entry) => {
    const shortName = shortenClubName(entry.team.name);
    const jaInfo = getClubJaInfo(entry.team.id, entry.team.name);
    const shortCode = getClubShortCode(
      entry.team.name,
      undefined,
      entry.team.id,
      entry.team.tla
    );

    return {
      position: entry.position,
      teamId: entry.team.id,
      teamName: entry.team.name,
      shortName,
      jaName: jaInfo.jaName,
      kana: jaInfo.kana,
      shortCode,
      crest:
        entry.team.crest ||
        `https://crests.football-data.org/${entry.team.id}.png`,
      playedGames: entry.playedGames ?? 0,
      won: entry.won ?? 0,
      draw: entry.draw ?? 0,
      lost: entry.lost ?? 0,
      points: entry.points ?? 0,
      goalDifference: entry.goalDifference ?? 0,
    };
  });

  // 空配列は絶対にキャッシュしない
  if (rows.length > 0) {
    await adminSupabase.from("fixtures_cache").upsert(
      {
        cache_key: cacheKey,
        data: rows,
        fetched_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  }

  return rows;
}
