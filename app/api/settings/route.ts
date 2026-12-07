import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { decodeShowTitleTags, encodeShowTitleTags } from "@/lib/master-data";
import type { FavoritePlayer, FavoriteTeam } from "@/lib/types";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "認証が必要です。" }, { status: 401 });
  }

  const adminSupabase = createAdminClient();
  const { data, error } = await adminSupabase
    .from("user_settings")
    .select(
      "user_id, email, google_calendar_id, favorite_teams, favorite_players, default_color_id, last_synced_at, google_refresh_token"
    )
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    settings: {
      user_id: user.id,
      email: data?.email ?? user.email ?? null,
      google_calendar_id: data?.google_calendar_id ?? null,
      favorite_teams: Array.isArray(data?.favorite_teams)
        ? data.favorite_teams
        : [],
      favorite_players: Array.isArray(data?.favorite_players)
        ? data.favorite_players
        : [],
      default_color_id: data?.default_color_id ?? "default",
      show_title_tags: decodeShowTitleTags(data?.default_color_id),
      last_synced_at: data?.last_synced_at ?? null,
      has_google_refresh_token: Boolean(data?.google_refresh_token),
    },
  });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "認証が必要です。" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      favorite_teams?: FavoriteTeam[];
      favorite_players?: FavoritePlayer[];
      show_title_tags?: boolean;
      default_color_id?: string;
    };

    const favoriteTeams = Array.isArray(body.favorite_teams)
      ? body.favorite_teams
      : [];
    const favoritePlayers = Array.isArray(body.favorite_players)
      ? body.favorite_players
      : [];

    const defaultColorId =
      typeof body.show_title_tags === "boolean"
        ? encodeShowTitleTags(body.show_title_tags)
        : typeof body.default_color_id === "string" && body.default_color_id
        ? body.default_color_id
        : "default";

    const adminSupabase = createAdminClient();
    const { error } = await adminSupabase.from("user_settings").upsert(
      {
        user_id: user.id,
        email: user.email ?? null,
        favorite_teams: favoriteTeams,
        favorite_players: favoritePlayers,
        default_color_id: defaultColorId,
      },
      { onConflict: "user_id" }
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "設定の保存に失敗しました。",
      },
      { status: 400 }
    );
  }
}
