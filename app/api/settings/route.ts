import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TITLE_TEMPLATE,
  decodeCalendarTemplateSettings,
  encodeCalendarTemplateSettings,
} from "@/lib/calendar-template";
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
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const templateSettings = decodeCalendarTemplateSettings(
    data?.default_color_id,
    data?.calendar_template
  );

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
      show_title_tags: templateSettings.showTitleTags,
      title_template: templateSettings.titleTemplate,
      description_template: templateSettings.descriptionTemplate,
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
      title_template?: string;
      description_template?: string;
      default_color_id?: string;
    };

    const favoriteTeams = Array.isArray(body.favorite_teams)
      ? body.favorite_teams
      : [];
    const favoritePlayers = Array.isArray(body.favorite_players)
      ? body.favorite_players
      : [];

    const hasTemplatePayload =
      typeof body.show_title_tags === "boolean" ||
      typeof body.title_template === "string" ||
      typeof body.description_template === "string";

    const defaultColorId = hasTemplatePayload
      ? encodeCalendarTemplateSettings({
          showTitleTags:
            typeof body.show_title_tags === "boolean"
              ? body.show_title_tags
              : true,
          titleTemplate:
            typeof body.title_template === "string"
              ? body.title_template
              : DEFAULT_TITLE_TEMPLATE,
          descriptionTemplate:
            typeof body.description_template === "string"
              ? body.description_template
              : DEFAULT_DESCRIPTION_TEMPLATE,
        })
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
