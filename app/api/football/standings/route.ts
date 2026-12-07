import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  SUPPORTED_STANDING_LEAGUES,
  getCompetitionStandings,
  type StandingLeagueCode,
} from "@/lib/football-data";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "認証が必要です。ログインしてください。" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const leagueParam = (searchParams.get("league") ?? "SA").toUpperCase();

  if (
    !SUPPORTED_STANDING_LEAGUES.includes(leagueParam as StandingLeagueCode)
  ) {
    return NextResponse.json(
      {
        error: `無効なリーグコードです。指定可能: ${SUPPORTED_STANDING_LEAGUES.join(", ")}`,
      },
      { status: 400 }
    );
  }

  try {
    const adminSupabase = createAdminClient();
    const table = await getCompetitionStandings(
      leagueParam as StandingLeagueCode,
      adminSupabase
    );
    return NextResponse.json({ league: leagueParam, table });
  } catch (err) {
    console.error("[api/football/standings] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "順位表データの取得に失敗しました。",
      },
      { status: 500 }
    );
  }
}
