import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TITLE_TEMPLATE,
  encodeCalendarTemplateSettings,
  normalizeReminderMinutes,
} from "@/lib/calendar-template";
import { syncUserCalendar } from "@/lib/sync-engine";
import type { FavoritePlayer, FavoriteTeam } from "@/lib/types";

export async function POST(request: Request) {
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

  try {
    let body: {
      favorite_teams?: FavoriteTeam[];
      favorite_players?: FavoritePlayer[];
      show_title_tags?: boolean;
      title_template?: string;
      description_template?: string;
      reminder_minutes?: number | null;
      default_color_id?: string;
    } | null = null;

    try {
      const text = await request.text();
      if (text) {
        body = JSON.parse(text);
      }
    } catch {
      body = null;
    }

    if (body) {
      const adminSupabase = createAdminClient();
      const upsertPayload: Record<string, unknown> = {
        user_id: user.id,
        email: user.email ?? null,
      };
      if (Array.isArray(body.favorite_teams)) {
        upsertPayload.favorite_teams = body.favorite_teams;
      }
      if (Array.isArray(body.favorite_players)) {
        upsertPayload.favorite_players = body.favorite_players;
      }

      const hasTemplatePayload =
        typeof body.show_title_tags === "boolean" ||
        typeof body.title_template === "string" ||
        typeof body.description_template === "string" ||
        body.reminder_minutes !== undefined;

      if (hasTemplatePayload) {
        upsertPayload.default_color_id = encodeCalendarTemplateSettings({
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
          reminderMinutes: normalizeReminderMinutes(body.reminder_minutes),
        });
      } else if (
        typeof body.default_color_id === "string" &&
        body.default_color_id
      ) {
        upsertPayload.default_color_id = body.default_color_id;
      }

      const { error: saveError } = await adminSupabase
        .from("user_settings")
        .upsert(upsertPayload, { onConflict: "user_id" });

      if (saveError) {
        return NextResponse.json(
          { error: `設定の保存に失敗しました: ${saveError.message}` },
          { status: 500 }
        );
      }
    }

    const summary = await syncUserCalendar(user.id);
    return NextResponse.json(summary);
  } catch (err) {
    console.error("[api/sync] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Googleカレンダーの同期中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
