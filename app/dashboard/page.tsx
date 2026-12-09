import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentFootballSeason } from "@/lib/football";
import { decodeCalendarTemplateSettings } from "@/lib/calendar-template";
import { DashboardClient } from "@/components/DashboardClient";
import { SplashScreen } from "@/components/SplashScreen";
import type { FavoritePlayer, FavoriteTeam } from "@/lib/types";

async function DashboardLoader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const adminSupabase = createAdminClient();
  const { data } = await adminSupabase
    .from("user_settings")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const season = getCurrentFootballSeason();
  const templateSettings = decodeCalendarTemplateSettings(
    data?.default_color_id,
    data?.calendar_template
  );

  return (
    <DashboardClient
      initialSettings={{
        userId: user.id,
        email: data?.email ?? user.email ?? null,
        googleCalendarId: data?.google_calendar_id ?? null,
        hasGoogleRefreshToken: Boolean(data?.google_refresh_token),
        favoriteTeams: Array.isArray(data?.favorite_teams)
          ? (data.favorite_teams as FavoriteTeam[])
          : [],
        favoritePlayers: Array.isArray(data?.favorite_players)
          ? (data.favorite_players as FavoritePlayer[])
          : [],
        showTitleTags: templateSettings.showTitleTags,
        titleTemplate: templateSettings.titleTemplate,
        descriptionTemplate: templateSettings.descriptionTemplate,
        reminderMinutes: templateSettings.reminderMinutes,
        lastSyncedAt: data?.last_synced_at ?? null,
        season,
      }}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<SplashScreen />}>
      <DashboardLoader />
    </Suspense>
  );
}
