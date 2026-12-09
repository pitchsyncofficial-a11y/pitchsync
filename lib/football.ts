import type { SupabaseClient } from "@supabase/supabase-js";
import { isSamuraiBlueTeamId, shortenClubName } from "./master-data";
import type {
  ApiFootballFixture,
  PlayerSearchResult,
  TeamSearchResult,
} from "./types";

const API_FOOTBALL_BASE_URL = "https://v3.football.api-sports.io";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6時間キャッシュ

/**
 * 欧州サッカーの現在シーズンを返す
 * 例: 2026年8月〜2027年7月は 2026、7月以前なら前年
 */
export function getCurrentFootballSeason(now: Date = new Date()): number {
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12
  return month >= 8 ? year : year - 1;
}

/**
 * 大会ID・大会コード・大会名に応じた日本の主な配信先目安を返す
 * （API-Football / football-data.org v4 両対応）
 */
export function getBroadcastInfo(
  leagueId: number,
  leagueName: string,
  competitionCode?: string
): string {
  const code = (competitionCode ?? "").toUpperCase();

  // UEFA 主催大会 (CL / EL / ECL / UEFA Super Cup)
  if (
    [2, 3, 848, 531, 2001, 2146, 2154].includes(leagueId) ||
    ["CL", "EL", "ECL"].includes(code)
  ) {
    return "WOWOW / WOWOWオンデマンド 等";
  }
  // プレミアリーグ・FAカップ
  if ([39, 45, 2021].includes(leagueId) || code === "PL") {
    return "U-NEXT (サッカーパック) / DAZN 等";
  }
  // ラ・リーガ (football-data.org では Primera Division / PD)・コパ・デル・レイ
  if ([140, 143, 2014].includes(leagueId) || code === "PD") {
    return "DAZN / U-NEXT 等";
  }
  // セリエA・コッパ・イタリア・リーグアン・ポルトガル・ベルギー・EFLカップ等
  if (
    [135, 137, 61, 66, 48, 94, 144, 2019, 2015, 2017, 2016].includes(
      leagueId
    ) ||
    ["SA", "FL1", "PPL", "ELC"].includes(code)
  ) {
    return "DAZN 等";
  }
  // ブンデスリーガ・DFBポカール
  if ([78, 81, 2002].includes(leagueId) || code === "BL1") {
    return "DAZN / ABEMA / スカパー！ 等";
  }
  // エールディビジ
  if ([88, 2003].includes(leagueId) || code === "DED") {
    return "U-NEXT / DAZN 等";
  }

  const lower = leagueName.toLowerCase();
  if (
    lower.includes("champions league") ||
    lower.includes("europa league") ||
    lower.includes("conference league")
  ) {
    return "WOWOW / WOWOWオンデマンド 等";
  }
  if (
    lower.includes("premier") ||
    lower.includes("liga") ||
    lower.includes("primera division") ||
    lower.includes("serie a") ||
    lower.includes("ligue 1")
  ) {
    return "DAZN / U-NEXT 等";
  }
  if (lower.includes("bundesliga")) {
    return "DAZN / ABEMA / スカパー！ 等";
  }

  return "DAZN / U-NEXT / WOWOW 等（最新情報は各配信サービスをご確認ください）";
}

interface ApiFootballResponse<T> {
  errors?: Record<string, string> | string[];
  results?: number;
  response?: T[];
}

async function fetchApiFootball<T>(
  path: string
): Promise<ApiFootballResponse<T>> {
  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    throw new Error("API_FOOTBALL_KEY が環境変数に設定されていません。");
  }

  const res = await fetch(`${API_FOOTBALL_BASE_URL}${path}`, {
    method: "GET",
    headers: {
      "x-apisports-key": apiKey,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `API-Football リクエストエラー (${res.status}): ${body.slice(0, 200)}`
    );
  }

  return (await res.json()) as ApiFootballResponse<T>;
}

interface RawTeamItem {
  team: {
    id: number;
    name: string;
    country: string | null;
    logo: string | null;
    national?: boolean;
  };
  venue?: {
    name: string | null;
  };
}

/**
 * クラブ（チーム）検索
 */
export async function searchTeams(query: string): Promise<TeamSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const data = await fetchApiFootball<RawTeamItem>(
    `/teams?search=${encodeURIComponent(trimmed)}`
  );

  const items = data.response ?? [];
  return items
    .filter((item) => item.team && !item.team.national)
    .slice(0, 15)
    .map((item) => ({
      id: item.team.id,
      name: item.team.name,
      logo:
        item.team.logo ||
        `https://media.api-sports.io/football/teams/${item.team.id}.png`,
      country: item.team.country ?? "Unknown",
      venueName: item.venue?.name ?? undefined,
    }));
}

interface RawPlayerProfileItem {
  player: {
    id: number;
    name: string;
    firstname?: string;
    lastname?: string;
    nationality?: string | null;
    photo?: string | null;
    position?: string | null;
  };
}

interface RawPlayerStatItem {
  player: {
    id: number;
    name: string;
    nationality?: string | null;
    photo?: string | null;
  };
  statistics?: Array<{
    team?: {
      id: number;
      name: string;
      logo: string | null;
    };
    league?: {
      id: number;
      name: string;
      season: number;
    };
    games?: {
      appearences?: number | null;
      position?: string | null;
    };
  }>;
}

interface RawPlayerTeamsItem {
  team: {
    id: number;
    name: string;
    logo: string | null;
  };
  seasons: number[];
}

export interface ResolvedPlayerTeam {
  teamId: number;
  teamName: string;
  teamLogo: string;
  position?: string;
  nationality?: string;
  photo?: string;
}

/**
 * 単一選手の最新所属クラブを API-Football から取得（クラブチーム優先）
 */
async function fetchPlayerLatestClub(
  playerId: number,
  season: number,
  onlyCurrentSeason = false
): Promise<ResolvedPlayerTeam | null> {
  // 1. 現在シーズンの選手統計から所属クラブを取得（無料プラン制限時は無理に過去シーズンで上書きしないオプション対応）
  const seasonsToTry = onlyCurrentSeason ? [season] : [season, season - 1];
  for (const targetSeason of seasonsToTry) {
    try {
      const statRes = await fetchApiFootball<RawPlayerStatItem>(
        `/players?id=${playerId}&season=${targetSeason}`
      );
      const record = statRes.response?.[0];
      if (record?.statistics && record.statistics.length > 0) {
        // 代表戦(World Cup等)よりクラブチームを優先し、出場数の多いチームを選択
        const clubStats = record.statistics.filter((s) => s.team?.id);
        if (clubStats.length > 0) {
          // リーグ名に "World", "Friendly", "Asian", "Olympics" が含まれないクラブ統計を優先
          const nonNational = clubStats.filter((s) => {
            const lName = (s.league?.name ?? "").toLowerCase();
            return (
              !lName.includes("world cup") &&
              !lName.includes("friendlies") &&
              !lName.includes("asian cup") &&
              !lName.includes("olympics") &&
              !lName.includes("nations league")
            );
          });
          const candidates = nonNational.length > 0 ? nonNational : clubStats;
          candidates.sort(
            (a, b) => (b.games?.appearences ?? 0) - (a.games?.appearences ?? 0)
          );
          const best = candidates[0];
          if (best?.team?.id) {
            return {
              teamId: best.team.id,
              teamName: best.team.name,
              teamLogo:
                best.team.logo ||
                `https://media.api-sports.io/football/teams/${best.team.id}.png`,
              position: best.games?.position ?? undefined,
              nationality: record.player.nationality ?? undefined,
              photo: record.player.photo ?? undefined,
            };
          }
        }
      }
    } catch {
      // 次のフォールバックへ
    }
  }

  // 2. フォールバック: /players/teams から最新シーズンの所属チームを取得（検索時のみ）
  if (!onlyCurrentSeason) {
    try {
      const teamsRes = await fetchApiFootball<RawPlayerTeamsItem>(
        `/players/teams?player=${playerId}`
      );
      const teamEntries = teamsRes.response ?? [];
      if (teamEntries.length > 0) {
        teamEntries.sort((a, b) => {
          const maxA = Math.max(...(a.seasons ?? [0]));
          const maxB = Math.max(...(b.seasons ?? [0]));
          return maxB - maxA;
        });
        const latest = teamEntries[0];
        if (latest?.team?.id) {
          return {
            teamId: latest.team.id,
            teamName: latest.team.name,
            teamLogo:
              latest.team.logo ||
              `https://media.api-sports.io/football/teams/${latest.team.id}.png`,
          };
        }
      }
    } catch {
      // 解決不可
    }
  }

  return null;
}

/**
 * 選手検索（日本人選手を優先表示しつつ、最新所属クラブIDを解決）
 */
export async function searchPlayers(
  query: string
): Promise<PlayerSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const season = getCurrentFootballSeason();

  // /players/profiles はリーグID不要で選手名検索が可能
  const profileRes = await fetchApiFootball<RawPlayerProfileItem>(
    `/players/profiles?search=${encodeURIComponent(trimmed)}`
  );

  let profiles = profileRes.response ?? [];

  // 日本人選手を先頭にソート
  profiles = [...profiles].sort((a, b) => {
    const aJp = a.player.nationality?.toLowerCase() === "japan" ? 1 : 0;
    const bJp = b.player.nationality?.toLowerCase() === "japan" ? 1 : 0;
    return bJp - aJp;
  });

  const topProfiles = profiles.slice(0, 6);

  if (topProfiles.length > 0) {
    const resolved = await Promise.all(
      topProfiles.map(async (item): Promise<PlayerSearchResult | null> => {
        const club = await fetchPlayerLatestClub(item.player.id, season);
        if (!club) return null;
        return {
          id: item.player.id,
          name: item.player.name,
          photo:
            item.player.photo ||
            club.photo ||
            `https://media.api-sports.io/football/players/${item.player.id}.png`,
          nationality: item.player.nationality ?? club.nationality ?? "Unknown",
          teamId: club.teamId,
          teamName: club.teamName,
          teamLogo: club.teamLogo,
          position: item.player.position ?? club.position,
        };
      })
    );

    const filtered = resolved.filter(
      (r): r is PlayerSearchResult => r !== null
    );
    if (filtered.length > 0) {
      return filtered;
    }
  }

  // フォールバック: 欧州主要5リーグ横断で /players?search=... を検索
  const majorLeagueIds = [39, 140, 135, 78, 61];
  const leagueResults = await Promise.all(
    majorLeagueIds.map(async (leagueId) => {
      try {
        const res = await fetchApiFootball<RawPlayerStatItem>(
          `/players?search=${encodeURIComponent(trimmed)}&league=${leagueId}&season=${season}`
        );
        return res.response ?? [];
      } catch {
        return [];
      }
    })
  );

  const seenIds = new Set<number>();
  const fallbackPlayers: PlayerSearchResult[] = [];

  for (const list of leagueResults) {
    for (const item of list) {
      if (!item.player?.id || seenIds.has(item.player.id)) continue;
      const stat = item.statistics?.[0];
      if (!stat?.team?.id) continue;
      seenIds.add(item.player.id);
      fallbackPlayers.push({
        id: item.player.id,
        name: item.player.name,
        photo:
          item.player.photo ||
          `https://media.api-sports.io/football/players/${item.player.id}.png`,
        nationality: item.player.nationality ?? "Unknown",
        teamId: stat.team.id,
        teamName: stat.team.name,
        teamLogo:
          stat.team.logo ||
          `https://media.api-sports.io/football/teams/${stat.team.id}.png`,
        position: stat.games?.position ?? undefined,
      });
    }
  }

  // 日本人選手優先
  fallbackPlayers.sort((a, b) => {
    const aJp = a.nationality.toLowerCase() === "japan" ? 1 : 0;
    const bJp = b.nationality.toLowerCase() === "japan" ? 1 : 0;
    return bJp - aJp;
  });

  return fallbackPlayers.slice(0, 10);
}

/**
 * 同期時の「移籍自動追従」用：選手の最新所属クラブをキャッシュ付き（6時間）で解決
 */
export async function resolveLatestPlayerTeam(
  playerId: number,
  season: number,
  adminSupabase: SupabaseClient
): Promise<ResolvedPlayerTeam | null> {
  const cacheKey = `player_team_${playerId}_season_${season}`;

  const { data: cached } = await adminSupabase
    .from("fixtures_cache")
    .select("data, fetched_at")
    .eq("cache_key", cacheKey)
    .maybeSingle();

  if (cached?.fetched_at && cached?.data) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < CACHE_TTL_MS) {
      return cached.data as ResolvedPlayerTeam;
    }
  }

  const latestClub = await fetchPlayerLatestClub(playerId, season, true);
  if (latestClub) {
    await adminSupabase.from("fixtures_cache").upsert(
      {
        cache_key: cacheKey,
        data: latestClub,
        fetched_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );
  }

  return latestClub;
}

/**
 * 指定チームの現在シーズン全大会の試合日程を取得（fixtures_cache に6時間キャッシュ）
 * ※ 0件の結果は絶対にキャッシュせず、既存の0件キャッシュも無視して再取得する
 */
export async function getTeamFixtures(
  teamId: number,
  season: number,
  adminSupabase: SupabaseClient
): Promise<ApiFootballFixture[]> {
  const cacheKey = `fixtures_team_${teamId}_season_${season}`;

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
      return cached.data as ApiFootballFixture[];
    }
  }

  // league を指定しないことでリーグ戦・CL・EL・ECL・国内カップ戦すべてを取得
  const apiRes = await fetchApiFootball<ApiFootballFixture>(
    `/fixtures?team=${teamId}&season=${season}`
  );

  const fixtures = apiRes.response ?? [];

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

/**
 * Football-Data.org Team ID -> API-Football Team ID 対応マップ
 * （EL / UECL / コッパ・イタリア / FAカップ / DFBポカール等の補完取得用）
 */
const FD_TO_APIFB_TEAM_ID_MAP: Record<number, number> = {
  // Italy
  98: 489, // AC Milan
  108: 505, // Inter
  109: 496, // Juventus
  113: 492, // Napoli
  100: 497, // AS Roma
  110: 487, // Lazio
  102: 499, // Atalanta
  99: 502, // Fiorentina
  103: 500, // Bologna
  112: 523, // Parma
  104: 490, // Cagliari
  586: 503, // Torino
  115: 494, // Udinese
  107: 495, // Genoa

  // England
  57: 42, // Arsenal
  64: 40, // Liverpool
  65: 50, // Man City
  66: 33, // Man United
  61: 49, // Chelsea
  73: 47, // Tottenham
  58: 66, // Aston Villa
  397: 51, // Brighton
  354: 52, // Crystal Palace
  67: 34, // Newcastle
  341: 63, // Leeds United
  349: 57, // Ipswich Town
  322: 64, // Hull City
  1076: 1346, // Coventry City
  563: 48, // West Ham
  76: 39, // Wolves
  63: 36, // Fulham
  402: 55, // Brentford
  62: 45, // Everton
  1044: 35, // Bournemouth
  351: 65, // Nottingham Forest

  // Spain
  86: 541, // Real Madrid
  81: 529, // Barcelona
  78: 530, // Atletico Madrid
  92: 548, // Real Sociedad
  77: 531, // Athletic Club
  94: 533, // Villarreal
  95: 532, // Valencia
  559: 536, // Sevilla
  90: 543, // Real Betis
  298: 547, // Girona
  89: 798, // Mallorca

  // Germany
  5: 157, // Bayern Munich
  4: 165, // Borussia Dortmund
  3: 168, // Bayer Leverkusen
  19: 169, // Eintracht Frankfurt
  17: 160, // SC Freiburg
  15: 164, // Mainz 05
  2: 167, // Hoffenheim
  18: 163, // Borussia MG
  11: 161, // Wolfsburg
  6: 174, // Schalke 04
  721: 173, // RB Leipzig
  10: 172, // VfB Stuttgart
  12: 162, // Werder Bremen
  28: 182, // Union Berlin

  // France
  524: 85, // PSG
  548: 91, // AS Monaco
  516: 81, // Marseille
  523: 80, // Lyon
  521: 79, // Lille
  547: 93, // Reims
  533: 111, // Le Havre
  522: 84, // Nice
  546: 116, // Lens
  529: 94, // Rennes
  576: 95, // Strasbourg

  // Netherlands / Portugal / Belgium / Scotland
  674: 197, // PSV
  675: 209, // Feyenoord
  678: 194, // Ajax
  498: 228, // Sporting CP
  1903: 211, // Benfica
  503: 212, // Porto
  732: 247, // Celtic
  851: 569, // Club Brugge

  // National Teams
  766: 12, // Japan (SAMURAI BLUE)
};

/**
 * UEFA大会（CL・EL・UECL・スーパー杯）・各国国内カップ戦・スーパー杯の API-Football League IDs
 * （API-Football Pro で取りこぼしなく取得する対象一覧）
 */
const CUP_AND_EUROPEAN_LEAGUE_IDS = new Set<number>([
  2, // UEFA Champions League (CL)
  3, // UEFA Europa League (EL)
  848, // UEFA Conference League (UECL)
  531, // UEFA Super Cup
  15, // FIFA Club World Cup
  137, // Coppa Italia
  547, // Supercoppa Italiana
  45, // FA Cup
  48, // EFL Cup (Carabao Cup)
  528, // Community Shield
  81, // DFB Pokal
  529, // DFL-Supercup
  143, // Copa del Rey
  556, // Supercopa de España
  66, // Coupe de France
  526, // Trophée des Champions
  90, // KNVB Beker
  543, // Johan Cruijff Schaal
  96, // Taça de Portugal
  147, // Belgian Cup
]);

/**
 * Football-Data.org の match.id と衝突しない API-Football 由来 fixture_id オフセット
 * (PostgreSQL integer 上限 2,147,483,647 以内)
 */
export const API_FOOTBALL_FIXTURE_ID_OFFSET = 1_000_000_000;

function isCupOrEuropeanCompetition(fixture: ApiFootballFixture): boolean {
  const id = fixture.league.id;
  const lower = (fixture.league.name ?? "").toLowerCase();

  // 親善試合は除外
  if (lower.includes("friendl")) {
    return false;
  }

  if (CUP_AND_EUROPEAN_LEAGUE_IDS.has(id)) {
    return true;
  }

  return (
    lower.includes("champions league") ||
    lower.includes("europa league") ||
    lower.includes("conference league") ||
    lower.includes("club world cup") ||
    lower.includes("coppa italia") ||
    lower.includes("supercoppa") ||
    lower.includes("fa cup") ||
    lower.includes("efl cup") ||
    lower.includes("carabao") ||
    lower.includes("community shield") ||
    lower.includes("dfb pokal") ||
    lower.includes("dfb-pokal") ||
    lower.includes("dfl-supercup") ||
    lower.includes("copa del rey") ||
    lower.includes("supercopa") ||
    lower.includes("coupe de france") ||
    lower.includes("trophée des champions") ||
    lower.includes("trophee des champions") ||
    lower.includes("knvb beker") ||
    lower.includes("uefa super cup")
  );
}

function normalizeApiFootballStatus(shortStatus: string): string {
  const s = (shortStatus ?? "").toUpperCase();
  if (s === "NS") return "TIMED";
  if (["1H", "2H", "ET", "BT", "P", "LIVE"].includes(s)) return "IN_PLAY";
  if (s === "HT") return "PAUSED";
  if (["FT", "AET", "PEN"].includes(s)) return "FINISHED";
  if (s === "TBD") return "SCHEDULED";
  if (s === "PST") return "POSTPONED";
  if (["CANC", "ABD", "AWD", "WO"].includes(s)) return "CANCELLED";
  if (["SUSP", "INT"].includes(s)) return "SUSPENDED";
  return "SCHEDULED";
}

/**
 * クラブ名 / Football-Data ID から API-Football の Team ID を解決（キャッシュ付き）
 */
export async function resolveApiFootballTeamId(
  teamName: string,
  fdTeamId: number | null,
  adminSupabase: SupabaseClient
): Promise<number | null> {
  if (isSamuraiBlueTeamId(fdTeamId, null, teamName)) {
    return 12;
  }

  if (fdTeamId && FD_TO_APIFB_TEAM_ID_MAP[fdTeamId]) {
    return FD_TO_APIFB_TEAM_ID_MAP[fdTeamId];
  }

  const normalizedKey = teamName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  if (!normalizedKey) return null;

  const cacheKey = `apifb_teamid_${normalizedKey}`;
  const { data: cached } = await adminSupabase
    .from("fixtures_cache")
    .select("data, fetched_at")
    .eq("cache_key", cacheKey)
    .maybeSingle();

  if (
    cached?.fetched_at &&
    cached.data &&
    typeof (cached.data as { id?: number }).id === "number"
  ) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < CACHE_TTL_MS * 4) {
      return (cached.data as { id: number }).id;
    }
  }

  try {
    let teams = await searchTeams(teamName);
    if (teams.length === 0) {
      const shortened = shortenClubName(teamName);
      if (shortened && shortened.toLowerCase() !== teamName.toLowerCase()) {
        teams = await searchTeams(shortened);
      }
    }
    const matched = teams[0];
    if (matched?.id) {
      await adminSupabase.from("fixtures_cache").upsert(
        {
          cache_key: cacheKey,
          data: { id: matched.id, name: matched.name },
          fetched_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" }
      );
      return matched.id;
    }
  } catch (err) {
    console.warn(`[api-football] チームID解決をスキップ (${teamName}):`, err);
  }

  return null;
}

/**
 * API-Football から CL・EL・UECL・各国国内カップ戦・スーパー杯、および日本代表の国際試合を取得
 * （6時間キャッシュ・0件は絶対にキャッシュしない・2026/2027 跨ぎシーズンやカレンダー年制大会にも対応）
 */
export async function getApiFootballCupFixtures(
  apiTeamId: number,
  season: number,
  includeAllOfficialCompetitions: boolean,
  adminSupabase: SupabaseClient,
  includeFriendlies = false
): Promise<ApiFootballFixture[]> {
  if (!process.env.API_FOOTBALL_KEY) {
    return [];
  }

  // Proプラン移行後の再取得を確実にするためキャッシュキーを v2 へ更新
  const cacheKey = includeFriendlies
    ? `apifb_intl_v2_team_${apiTeamId}_season_${season}`
    : `apifb_pro_v2_team_${apiTeamId}_season_${season}`;
  let rawFixtures: ApiFootballFixture[] | null = null;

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
      rawFixtures = cached.data as ApiFootballFixture[];
    }
  }

  if (!rawFixtures) {
    try {
      // 1. 現在シーズン（例: 2026-27 は season=2026）に加え、
      //    国際大会・スーパー杯・カレンダー年制大会の取りこぼしを防ぐため season+1（例: 2027）も確認
      const currentYear = new Date().getFullYear();
      const seasonsToTry = includeFriendlies
        ? Array.from(new Set([season, season + 1, currentYear]))
        : Array.from(new Set([season, season + 1]));

      // クラブ戦の season+1 取得時は今シーズン期間内（翌年7月末まで）の試合のみ採用し、来季開幕戦の混入を防止
      const currentSeasonEndTs = Math.floor(
        Date.UTC(season + 1, 7, 1, 0, 0, 0) / 1000
      );

      const collectedMap = new Map<number, ApiFootballFixture>();

      for (const targetSeason of seasonsToTry) {
        try {
          const res = await fetchApiFootball<ApiFootballFixture>(
            `/fixtures?team=${apiTeamId}&season=${targetSeason}`
          );
          for (const item of res.response ?? []) {
            if (!item?.fixture?.id) continue;
            if (
              !includeFriendlies &&
              targetSeason > season &&
              item.fixture.timestamp >= currentSeasonEndTs
            ) {
              continue;
            }
            collectedMap.set(item.fixture.id, item);
          }
        } catch {
          // 次の候補へ
        }
      }

      // 2. もしプラン制限等でシーズン指定が0件だった場合、直近予定試合 (next=20) でフォールバック試行
      if (collectedMap.size === 0) {
        try {
          const nextRes = await fetchApiFootball<ApiFootballFixture>(
            `/fixtures?team=${apiTeamId}&next=20`
          );
          for (const item of nextRes.response ?? []) {
            if (item?.fixture?.id) {
              collectedMap.set(item.fixture.id, item);
            }
          }
        } catch {
          // フォールバック不可時は安全にスキップ
        }
      }

      rawFixtures = Array.from(collectedMap.values());

      // 0件は絶対にキャッシュしない
      if (rawFixtures.length > 0) {
        await adminSupabase.from("fixtures_cache").upsert(
          {
            cache_key: cacheKey,
            data: rawFixtures,
            fetched_at: new Date().toISOString(),
          },
          { onConflict: "cache_key" }
        );
      }
    } catch (err) {
      console.warn(
        `[api-football] 補完試合取得をスキップ (team=${apiTeamId}, season=${season}):`,
        err
      );
      return [];
    }
  }

  const filtered = rawFixtures.filter((f) => {
    const lowerName = (f.league?.name ?? "").toLowerCase();
    if (!includeFriendlies && lowerName.includes("friendl")) return false;
    if (includeAllOfficialCompetitions || includeFriendlies) return true;
    return isCupOrEuropeanCompetition(f);
  });

  // 共通フォーマットへ正規化（rawStatus 付与 + 衝突しない fixture_id オフセット）
  return filtered.map((f) => ({
    ...f,
    fixture: {
      ...f.fixture,
      id:
        f.fixture.id >= API_FOOTBALL_FIXTURE_ID_OFFSET
          ? f.fixture.id
          : API_FOOTBALL_FIXTURE_ID_OFFSET + f.fixture.id,
      status: {
        ...f.fixture.status,
        rawStatus: normalizeApiFootballStatus(f.fixture.status.short),
      },
    },
  }));
}
