import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentFootballSeason } from "@/lib/football";
import { decodeCalendarTemplateSettings } from "@/lib/calendar-template";
import { DashboardClient } from "@/components/DashboardClient";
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
        lastSyncedAt: data?.last_synced_at ?? null,
        season,
      }}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#060913] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="h-14 animate-pulse rounded-2xl bg-slate-900/80" />
        <div className="h-36 animate-pulse rounded-2xl bg-slate-900/70" />
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-900/60" />
          <div className="h-96 animate-pulse rounded-2xl bg-slate-900/60" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardLoader />
    </Suspense>
  );
}
