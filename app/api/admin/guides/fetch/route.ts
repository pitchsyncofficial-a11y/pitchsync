import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentFootballSeason } from "@/lib/football";
import { shortenClubName } from "@/lib/master-data";
import {
  API_FOOTBALL_GUIDE_LEAGUES,
  KNOWN_ITALIAN_API_FOOTBALL_TEAM_IDS,
  findJapanesePlayersForMatch,
  formatApiFootballRoundJa,
} from "@/lib/match-guides";
import type { ApiFootballFixture } from "@/lib/types";

const API_FOOTBALL_BASE_URL = "https://v3.football.api-sports.io";

function formatJstYmd(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/**
 * API-Football リーグ135（セリエA）の所属チームIDを動的取得し、
 * 既知のイタリアクラブ辞書と合算した Set を返す
 */
async function resolveItalianTeamIds(
  apiKey: string,
  season: number
): Promise<Set<number>> {
  const ids = new Set<number>(KNOWN_ITALIAN_API_FOOTBALL_TEAM_IDS);

  try {
    const res = await fetch(
      `${API_FOOTBALL_BASE_URL}/teams?league=135&season=${season}`,
      {
        method: "GET",
        headers: { "x-apisports-key": apiKey },
        cache: "no-store",
      }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        response?: Array<{ team?: { id?: number } }>;
      };
      for (const entry of json.response ?? []) {
        if (typeof entry?.team?.id === "number") {
          ids.add(entry.team.id);
        }
      }
    }
  } catch {
    // 失敗時は既知のイタリアクラブ辞書にフォールバック
  }

  return ids;
}

export async function POST() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "管理者認証が必要です。" }, { status: 401 });
  }

  const apiKey = process.env.API_FOOTBALL_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "環境変数 API_FOOTBALL_KEY が設定されていません。" },
      { status: 500 }
    );
  }

  try {
    const now = new Date();
    const fromDate = formatJstYmd(now);
    const toDate = formatJstYmd(
      new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000)
    );
    const season = getCurrentFootballSeason(now);

    const italianTeamIds = await resolveItalianTeamIds(apiKey, season);

    const fetchedRows: Array<{
      fixture_id: number;
      league_key: (typeof API_FOOTBALL_GUIDE_LEAGUES)[number]["leagueKey"];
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
    }> = [];

    const leagueErrors: string[] = [];

    await Promise.all(
      API_FOOTBALL_GUIDE_LEAGUES.map(async (league) => {
        const url = `${API_FOOTBALL_BASE_URL}/fixtures?league=${league.leagueId}&season=${season}&from=${fromDate}&to=${toDate}&timezone=Asia/Tokyo`;
        try {
          const res = await fetch(url, {
            method: "GET",
            headers: {
              "x-apisports-key": apiKey,
            },
            cache: "no-store",
          });

          if (!res.ok) {
            leagueErrors.push(`${league.leagueNameJa} (HTTP ${res.status})`);
            return;
          }

          const json = (await res.json()) as {
            response?: ApiFootballFixture[];
          };

          const fixtures = json.response ?? [];
          for (const item of fixtures) {
            if (!item?.fixture?.id || !item.fixture.date) continue;
            const statusShort = (item.fixture.status?.short ?? "").toUpperCase();
            if (["CANC", "ABD"].includes(statusShort)) continue;

            const homeShort = shortenClubName(item.teams.home.name);
            const awayShort = shortenClubName(item.teams.away.name);

            const homeLogo =
              item.teams.home.logo ||
              (item.teams.home.id
                ? `https://media.api-sports.io/football/teams/${item.teams.home.id}.png`
                : null);
            const awayLogo =
              item.teams.away.logo ||
              (item.teams.away.id
                ? `https://media.api-sports.io/football/teams/${item.teams.away.id}.png`
                : null);

            const isItalianClub =
              Boolean(league.alwaysItalian) ||
              italianTeamIds.has(item.teams.home.id) ||
              italianTeamIds.has(item.teams.away.id);

            fetchedRows.push({
              fixture_id: item.fixture.id,
              league_key: league.leagueKey,
              league_name: league.leagueNameJa,
              kickoff_at: item.fixture.date,
              home_team: homeShort,
              away_team: awayShort,
              home_logo: homeLogo,
              away_logo: awayLogo,
              is_italian_club: isItalianClub,
              round_label: formatApiFootballRoundJa(item.league?.round),
              japanese_players: findJapanesePlayersForMatch(
                item.teams.home.name,
                item.teams.away.name
              ),
              broadcasters: [...league.defaultBroadcasters],
            });
          }
        } catch (err) {
          leagueErrors.push(
            `${league.leagueNameJa} (${
              err instanceof Error ? err.message : "取得失敗"
            })`
          );
        }
      })
    );

    if (fetchedRows.length === 0) {
      return NextResponse.json({
        success: true,
        inserted: 0,
        updated: 0,
        totalFetched: 0,
        dateRange: { from: fromDate, to: toDate },
        warnings: leagueErrors,
        message:
          leagueErrors.length > 0
            ? `試合を取得できませんでした（${leagueErrors.join(", ")}）`
            : `${fromDate}〜${toDate} の期間に該当試合はありませんでした。`,
      });
    }

    const uniqueByFixtureId = new Map<number, (typeof fetchedRows)[number]>();
    for (const row of fetchedRows) {
      uniqueByFixtureId.set(row.fixture_id, row);
    }
    const uniqueRows = Array.from(uniqueByFixtureId.values());
    const fixtureIds = uniqueRows.map((r) => r.fixture_id);

    const adminSupabase = createAdminClient();

    const { data: existingRows, error: selectError } = await adminSupabase
      .from("match_guides")
      .select("id, fixture_id")
      .in("fixture_id", fixtureIds);

    if (selectError) {
      return NextResponse.json(
        {
          error: `match_guides の参照に失敗しました（テーブル未作成・カラム未追加の場合はSQLを実行してください）: ${selectError.message}`,
        },
        { status: 500 }
      );
    }

    const existingMap = new Map<number, string>();
    for (const row of existingRows ?? []) {
      if (typeof row.fixture_id === "number") {
        existingMap.set(row.fixture_id, row.id as string);
      }
    }

    const toInsert = uniqueRows
      .filter((r) => !existingMap.has(r.fixture_id))
      .map((r) => ({
        fixture_id: r.fixture_id,
        league_key: r.league_key,
        league_name: r.league_name,
        kickoff_at: r.kickoff_at,
        home_team: r.home_team,
        away_team: r.away_team,
        home_logo: r.home_logo,
        away_logo: r.away_logo,
        is_italian_club: r.is_italian_club,
        round_label: r.round_label,
        japanese_players: r.japanese_players,
        broadcasters: r.broadcasters,
        audio_type: "tbd" as const,
        commentator: null,
        analyst: null,
      }));

    const toUpdate = uniqueRows.filter((r) => existingMap.has(r.fixture_id));

    let inserted = 0;
    let updated = 0;

    if (toInsert.length > 0) {
      const { error: insertError } = await adminSupabase
        .from("match_guides")
        .insert(toInsert);

      if (insertError) {
        return NextResponse.json(
          { error: `新規試合の登録に失敗しました: ${insertError.message}` },
          { status: 500 }
        );
      }
      inserted = toInsert.length;
    }

    // 既存レコードは kickoff_at・ロゴ・is_italian_club・round_label のみ最新化し、
    // 手動入力済みの commentator・analyst・audio_type・broadcasters・japanese_players は絶対に上書きしない
    for (const row of toUpdate) {
      const existingId = existingMap.get(row.fixture_id);
      if (!existingId) continue;

      const { error: updateError } = await adminSupabase
        .from("match_guides")
        .update({
          kickoff_at: row.kickoff_at,
          home_logo: row.home_logo,
          away_logo: row.away_logo,
          is_italian_club: row.is_italian_club,
          round_label: row.round_label,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingId);

      if (!updateError) {
        updated += 1;
      }
    }

    return NextResponse.json({
      success: true,
      inserted,
      updated,
      totalFetched: uniqueRows.length,
      dateRange: { from: fromDate, to: toDate },
      warnings: leagueErrors,
      message: `${fromDate}〜${toDate} の試合を同期しました（新規 ${inserted}件 / 日時・ロゴ最新化 ${updated}件）`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "API-Football からの一括取得中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
