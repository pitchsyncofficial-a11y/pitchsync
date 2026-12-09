import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getApiFootballCupFixtures,
  getCurrentFootballSeason,
  resolveApiFootballTeamId,
} from "@/lib/football";
import {
  getFootballDataTeamMatches,
  resolveFootballDataTeamId,
} from "@/lib/football-data";
import {
  getBroadcastInfo,
  type BroadcastServiceLink,
} from "@/lib/broadcast-links";
import {
  formatCompetitionNameJa,
  formatRoundLabelJa,
} from "@/lib/calendar-template";
import {
  getClubShortCode,
  isSamuraiBlueTeamId,
  shortenClubName,
} from "@/lib/master-data";
import type {
  ApiFootballFixture,
  FavoritePlayer,
  FavoriteTeam,
} from "@/lib/types";

export interface UpcomingMatchItem {
  id: number;
  date: string;
  timestamp: number;
  homeName: string;
  awayName: string;
  homeLogo: string;
  awayLogo: string;
  homeGoals: number | null;
  awayGoals: number | null;
  status: string;
  competition: string;
  round: string;
  broadcast: string;
  broadcastLinks: BroadcastServiceLink[];
  tags: string[];
  colorId: string;
}

const ALLOWED_STATUSES = new Set(["TIMED", "IN_PLAY", "PAUSED", "FINISHED"]);

function appendUnique(list: string[], value: string) {
  const clean = value.trim();
  if (clean && !list.includes(clean)) list.push(clean);
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "認証が必要です。" }, { status: 401 });
  }

  try {
    const adminSupabase = createAdminClient();
    const { data: settings } = await adminSupabase
      .from("user_settings")
      .select("favorite_teams, favorite_players")
      .eq("user_id", user.id)
      .maybeSingle();

    const favoriteTeams: FavoriteTeam[] = Array.isArray(
      settings?.favorite_teams
    )
      ? (settings.favorite_teams as FavoriteTeam[])
      : [];
    const favoritePlayers: FavoritePlayer[] = Array.isArray(
      settings?.favorite_players
    )
      ? (settings.favorite_players as FavoritePlayer[])
      : [];

    if (favoriteTeams.length === 0 && favoritePlayers.length === 0) {
      return NextResponse.json({ upcoming: [], recent: [] });
    }

    const season = getCurrentFootballSeason();

    interface Meta {
      fdTeamId: number | null;
      apiTeamId: number | null;
      teamName: string;
      colorId: string;
      tags: string[];
    }

    const tracked = new Map<string, Meta>();

    for (const team of favoriteTeams) {
      const fdTeamId =
        team.footballDataId ??
        (await resolveFootballDataTeamId(team.name, adminSupabase));
      const apiTeamId = await resolveApiFootballTeamId(
        team.name,
        fdTeamId,
        adminSupabase
      );
      if (!fdTeamId && !apiTeamId) continue;

      const key = fdTeamId ? `fd:${fdTeamId}` : `apifb:${apiTeamId}`;
      const tag = getClubShortCode(team.name, team.shortCode, fdTeamId);
      const existing = tracked.get(key);
      if (existing) {
        appendUnique(existing.tags, tag);
      } else {
        tracked.set(key, {
          fdTeamId,
          apiTeamId,
          teamName: team.name,
          colorId: team.colorId || "default",
          tags: [tag],
        });
      }
    }

    for (const player of favoritePlayers) {
      const fdTeamId =
        player.footballDataTeamId ??
        (player.teamName
          ? await resolveFootballDataTeamId(player.teamName, adminSupabase)
          : null);
      const apiTeamId = player.teamName
        ? await resolveApiFootballTeamId(
            player.teamName,
            fdTeamId,
            adminSupabase
          )
        : null;
      if (!fdTeamId && !apiTeamId) continue;

      const key = fdTeamId ? `fd:${fdTeamId}` : `apifb:${apiTeamId}`;
      const existing = tracked.get(key);
      if (existing) {
        appendUnique(existing.tags, player.name);
      } else {
        tracked.set(key, {
          fdTeamId,
          apiTeamId,
          teamName: player.teamName,
          colorId: player.colorId || "default",
          tags: [player.name],
        });
      }
    }

    const merged = new Map<
      string,
      { fixture: ApiFootballFixture; tags: string[]; colorId: string }
    >();

    for (const meta of tracked.values()) {
      let fdList: ApiFootballFixture[] = [];
      if (meta.fdTeamId) {
        try {
          fdList = await getFootballDataTeamMatches(
            meta.fdTeamId,
            season,
            adminSupabase
          );
        } catch {
          fdList = [];
        }
      }
      const isJapanNational = isSamuraiBlueTeamId(
        meta.fdTeamId,
        meta.apiTeamId,
        meta.teamName
      );
      const cupList = meta.apiTeamId
        ? await getApiFootballCupFixtures(
            meta.apiTeamId,
            season,
            fdList.length === 0 || isJapanNational,
            adminSupabase,
            isJapanNational
          )
        : [];

      for (const f of [...fdList, ...cupList]) {
        const raw = (f.fixture.status.rawStatus ?? "").toUpperCase();
        if (!ALLOWED_STATUSES.has(raw)) continue;

        const dedupKey = `${(f.fixture.date ?? "").slice(0, 10)}__${shortenClubName(
          f.teams.home.name
        ).toLowerCase()}__${shortenClubName(f.teams.away.name).toLowerCase()}`;

        const existing = merged.get(dedupKey);
        if (existing) {
          for (const t of meta.tags) appendUnique(existing.tags, t);
        } else {
          merged.set(dedupKey, {
            fixture: f,
            tags: [...meta.tags],
            colorId: meta.colorId,
          });
        }
      }
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const allItems: UpcomingMatchItem[] = Array.from(merged.values()).map(
      ({ fixture, tags, colorId }) => {
        const broadcastInfo = getBroadcastInfo(
          fixture.league.id,
          fixture.league.name,
          fixture.league.code ?? fixture.league.country
        );
        return {
          id: fixture.fixture.id,
          date: fixture.fixture.date,
          timestamp: fixture.fixture.timestamp,
          homeName: shortenClubName(fixture.teams.home.name),
          awayName: shortenClubName(fixture.teams.away.name),
          homeLogo: fixture.teams.home.logo,
          awayLogo: fixture.teams.away.logo,
          homeGoals: fixture.goals.home,
          awayGoals: fixture.goals.away,
          status: (fixture.fixture.status.rawStatus ?? "TIMED").toUpperCase(),
          competition: formatCompetitionNameJa(fixture),
          round: formatRoundLabelJa(fixture),
          broadcast: broadcastInfo.serviceName,
          broadcastLinks: broadcastInfo.links,
          tags,
          colorId,
        };
      }
    );

    const upcoming = allItems
      .filter((m) => m.status !== "FINISHED" && m.timestamp >= nowSec - 7200)
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(0, 15);

    const recent = allItems
      .filter((m) => m.status === "FINISHED")
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 8);

    return NextResponse.json({ upcoming, recent });
  } catch (err) {
    console.error("[api/football/upcoming] error:", err);
    return NextResponse.json(
      { error: "直近試合の読み込みに失敗しました。" },
      { status: 500 }
    );
  }
}
