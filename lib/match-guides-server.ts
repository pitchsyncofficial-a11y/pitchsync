import { createClient } from "@/lib/supabase/server";
import type {
  MatchGuideAudioType,
  MatchGuideLeagueKey,
  MatchGuideRecord,
} from "@/lib/match-guides";

export function normalizeMatchGuideRow(
  raw: Record<string, unknown>
): MatchGuideRecord {
  const leagueKey = (raw.league_key as MatchGuideLeagueKey) || "serie_a";
  const isItalianRaw = raw.is_italian_club;
  const isItalian =
    typeof isItalianRaw === "boolean"
      ? isItalianRaw
      : leagueKey === "serie_a" || leagueKey === "coppa_italia";

  return {
    id: String(raw.id ?? ""),
    fixture_id:
      typeof raw.fixture_id === "number" ? raw.fixture_id : null,
    league_key: leagueKey,
    league_name: String(raw.league_name ?? ""),
    kickoff_at: String(raw.kickoff_at ?? ""),
    home_team: String(raw.home_team ?? ""),
    away_team: String(raw.away_team ?? ""),
    home_logo: typeof raw.home_logo === "string" ? raw.home_logo : null,
    away_logo: typeof raw.away_logo === "string" ? raw.away_logo : null,
    is_italian_club: isItalian,
    round_label: typeof raw.round_label === "string" ? raw.round_label : null,
    japanese_players: Array.isArray(raw.japanese_players)
      ? (raw.japanese_players as string[])
      : [],
    broadcasters: Array.isArray(raw.broadcasters)
      ? (raw.broadcasters as string[])
      : [],
    audio_type: (raw.audio_type as MatchGuideAudioType) || "tbd",
    commentator:
      typeof raw.commentator === "string" ? raw.commentator : null,
    analyst: typeof raw.analyst === "string" ? raw.analyst : null,
    created_at:
      typeof raw.created_at === "string" ? raw.created_at : undefined,
    updated_at:
      typeof raw.updated_at === "string" ? raw.updated_at : undefined,
  };
}

/**
 * 公開ページ（`/`・`/schedule`）向けに今後の match_guides を安全に取得
 */
export async function fetchPublicMatchGuides(
  daysAhead = 14
): Promise<MatchGuideRecord[]> {
  try {
    const supabase = await createClient();
    const fromIso = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
    const toIso = new Date(
      Date.now() + daysAhead * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data, error } = await supabase
      .from("match_guides")
      .select("*")
      .gte("kickoff_at", fromIso)
      .lte("kickoff_at", toIso)
      .order("kickoff_at", { ascending: true })
      .limit(180);

    if (error || !Array.isArray(data)) {
      return [];
    }

    return data.map((row) =>
      normalizeMatchGuideRow(row as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export async function getOptionalLoggedInUser(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return Boolean(user);
  } catch {
    return false;
  }
}
