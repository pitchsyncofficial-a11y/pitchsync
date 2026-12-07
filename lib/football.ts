import type { SupabaseClient } from "@supabase/supabase-js";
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

  if (cached?.fetched_at && Array.isArray(cached.data)) {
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

  await adminSupabase.from("fixtures_cache").upsert(
    {
      cache_key: cacheKey,
      data: fixtures,
      fetched_at: new Date().toISOString(),
    },
    { onConflict: "cache_key" }
  );

  return fixtures;
}
