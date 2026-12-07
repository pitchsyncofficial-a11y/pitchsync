import { createAdminClient } from "./supabase/admin";
import { getCurrentFootballSeason } from "./football";
import {
  getFootballDataTeamMatches,
  resolveFootballDataTeamId,
} from "./football-data";
import { decodeShowTitleTags, getClubShortCode } from "./master-data";
import {
  buildCalendarEventPayload,
  deleteCalendarEvent,
  ensurePitchSyncCalendar,
  refreshGoogleAccessToken,
  upsertCalendarEvent,
} from "./google-calendar";
import type {
  ApiFootballFixture,
  FavoritePlayer,
  FavoriteTeam,
  SyncedEventRecord,
  SyncResultSummary,
  UserSettings,
} from "./types";

interface TrackedTeamMeta {
  fdTeamId: number;
  teamName: string;
  colorId: string;
  hasDirectTeamColor: boolean;
  tags: string[];
}

// 公式に日時が確定した試合、および進行中・終了済み試合のみを登録・更新対象とする
const ALLOWED_MATCH_STATUSES = new Set([
  "TIMED",
  "IN_PLAY",
  "PAUSED",
  "FINISHED",
]);

function isSyncAllowedStatus(fixture: ApiFootballFixture): boolean {
  const raw = (fixture.fixture.status.rawStatus ?? "").toUpperCase();
  return ALLOWED_MATCH_STATUSES.has(raw);
}

function isCustomColor(colorId?: string | null): boolean {
  return Boolean(colorId && colorId !== "default");
}

function appendUniqueTag(tags: string[], tag: string): void {
  const clean = tag.trim();
  if (clean && !tags.includes(clean)) {
    tags.push(clean);
  }
}

/**
 * 指定ユーザーの Google カレンダー同期を実行するコアエンジン
 * （試合日程は football-data.org API v4 から取得）
 */
export async function syncUserCalendar(
  userId: string
): Promise<SyncResultSummary> {
  const adminSupabase = createAdminClient();

  const { data: settingsRow, error: settingsError } = await adminSupabase
    .from("user_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (settingsError || !settingsRow) {
    throw new Error(
      "ユーザー設定が見つかりません。一度ログアウトして再度ログインしてください。"
    );
  }

  const settings = settingsRow as UserSettings;

  if (!settings.google_refresh_token) {
    throw new Error(
      "Googleリフレッシュトークンが保存されていません。一度ログアウトして再度「Googleでログイン」を実行し、カレンダー権限を許可してください。"
    );
  }

  const showTitleTags = decodeShowTitleTags(settings.default_color_id);
  const favoriteTeams: FavoriteTeam[] = Array.isArray(settings.favorite_teams)
    ? settings.favorite_teams
    : [];
  const favoritePlayers: FavoritePlayer[] = Array.isArray(
    settings.favorite_players
  )
    ? settings.favorite_players
    : [];

  // 1. Google OAuth2 から最新の access_token を取得
  const accessToken = await refreshGoogleAccessToken(
    settings.google_refresh_token
  );

  // 2. 専用サブカレンダー「PitchSync」を確認または新規作成
  const calendarId = await ensurePitchSyncCalendar(
    accessToken,
    settings.google_calendar_id
  );

  if (calendarId !== settings.google_calendar_id) {
    await adminSupabase
      .from("user_settings")
      .update({ google_calendar_id: calendarId })
      .eq("user_id", userId);
  }

  const season = getCurrentFootballSeason();

  if (favoriteTeams.length === 0 && favoritePlayers.length === 0) {
    const syncedAt = new Date().toISOString();
    await adminSupabase
      .from("user_settings")
      .update({ last_synced_at: syncedAt })
      .eq("user_id", userId);

    return {
      success: true,
      calendarId,
      season,
      totalFixtures: 0,
      created: 0,
      updated: 0,
      failed: 0,
      syncedAt,
      trackedTeamsCount: 0,
      trackedPlayersCount: 0,
      playerTransfersUpdated: [],
      message:
        "同期対象のクラブ・選手が登録されていません。クラブまたは選手を追加してから再度同期してください。",
    };
  }

  // 3. 対象クラブ・選手から football-data.org のチームIDとタグ（クラブ略称 / 選手日本語名）を収集
  const trackedTeams = new Map<number, TrackedTeamMeta>();
  const unresolvedTeams: string[] = [];

  for (const team of favoriteTeams) {
    const fdTeamId =
      team.footballDataId ??
      (await resolveFootballDataTeamId(team.name, adminSupabase));

    if (!fdTeamId) {
      unresolvedTeams.push(team.jaName || team.name);
      console.warn(
        `[sync] football-data.org でクラブを特定できませんでした: ${team.name}`
      );
      continue;
    }

    const clubTag = getClubShortCode(team.name, team.shortCode, fdTeamId);
    const teamColor = team.colorId || "default";
    const existing = trackedTeams.get(fdTeamId);

    if (existing) {
      appendUniqueTag(existing.tags, clubTag);
      if (!existing.hasDirectTeamColor && isCustomColor(teamColor)) {
        existing.colorId = teamColor;
        existing.hasDirectTeamColor = true;
      }
    } else {
      trackedTeams.set(fdTeamId, {
        fdTeamId,
        teamName: team.name,
        colorId: teamColor,
        hasDirectTeamColor: isCustomColor(teamColor),
        tags: [clubTag],
      });
    }
  }

  for (const player of favoritePlayers) {
    const fdTeamId =
      player.footballDataTeamId ??
      (player.teamName
        ? await resolveFootballDataTeamId(player.teamName, adminSupabase)
        : null);

    if (!fdTeamId) {
      unresolvedTeams.push(`${player.name} (${player.teamName})`);
      console.warn(
        `[sync] football-data.org で選手の所属クラブを特定できませんでした: ${player.name} / ${player.teamName}`
      );
      continue;
    }

    const playerTag = player.name.trim();
    const playerColor = player.colorId || "default";
    const existing = trackedTeams.get(fdTeamId);

    if (existing) {
      appendUniqueTag(existing.tags, playerTag);
      if (!isCustomColor(existing.colorId) && isCustomColor(playerColor)) {
        existing.colorId = playerColor;
      }
    } else {
      trackedTeams.set(fdTeamId, {
        fdTeamId,
        teamName: player.teamName,
        colorId: playerColor,
        hasDirectTeamColor: false,
        tags: playerTag ? [playerTag] : [],
      });
    }
  }

  if (trackedTeams.size === 0) {
    const syncedAt = new Date().toISOString();
    await adminSupabase
      .from("user_settings")
      .update({ last_synced_at: syncedAt })
      .eq("user_id", userId);

    return {
      success: true,
      calendarId,
      season,
      totalFixtures: 0,
      created: 0,
      updated: 0,
      failed: 0,
      syncedAt,
      trackedTeamsCount: favoriteTeams.length,
      trackedPlayersCount: favoritePlayers.length,
      playerTransfersUpdated: [],
      message:
        unresolvedTeams.length > 0
          ? `対象クラブ（${unresolvedTeams.join(", ")}）が football-data.org で見つかりませんでした。`
          : "同期対象の試合が見つかりませんでした。",
    };
  }

  // 4. ユニークな football-data.org チームID ごとに試合一覧を取得し、同一 fixture_id のタグを "/" 結合用にマージ
  const fixtureMap = new Map<
    number,
    {
      fixture: ApiFootballFixture;
      colorId: string;
      hasDirectTeamColor: boolean;
      tags: string[];
    }
  >();

  for (const [fdTeamId, meta] of trackedTeams.entries()) {
    const fixtures = await getFootballDataTeamMatches(
      fdTeamId,
      season,
      adminSupabase
    );
    for (const fixture of fixtures) {
      const fixtureId = fixture.fixture.id;
      const existing = fixtureMap.get(fixtureId);
      if (existing) {
        for (const tag of meta.tags) {
          appendUniqueTag(existing.tags, tag);
        }
        if (
          (!isCustomColor(existing.colorId) && isCustomColor(meta.colorId)) ||
          (!existing.hasDirectTeamColor &&
            meta.hasDirectTeamColor &&
            isCustomColor(meta.colorId))
        ) {
          existing.colorId = meta.colorId;
          existing.hasDirectTeamColor = meta.hasDirectTeamColor;
        }
      } else {
        fixtureMap.set(fixtureId, {
          fixture,
          colorId: meta.colorId,
          hasDirectTeamColor: meta.hasDirectTeamColor,
          tags: [...meta.tags],
        });
      }
    }
  }

  // 5. 既存の synced_events を取得して重複防止マップを作成
  const { data: syncedRows } = await adminSupabase
    .from("synced_events")
    .select("id, user_id, fixture_id, google_event_id, updated_at")
    .eq("user_id", userId);

  const syncedMap = new Map<number, SyncedEventRecord>();
  for (const row of (syncedRows ?? []) as SyncedEventRecord[]) {
    syncedMap.set(row.fixture_id, row);
  }

  // 6. 確定試合のみ Google カレンダーへ登録・更新し、仮日程(SCHEDULED等)の既存予定は掃除する
  const allEntries = Array.from(fixtureMap.values()).sort(
    (a, b) => a.fixture.fixture.timestamp - b.fixture.fixture.timestamp
  );

  const confirmedEntries = allEntries.filter((e) =>
    isSyncAllowedStatus(e.fixture)
  );
  const cleanupEntries = allEntries.filter(
    (e) =>
      !isSyncAllowedStatus(e.fixture) && syncedMap.has(e.fixture.fixture.id)
  );

  let created = 0;
  let updated = 0;
  let deleted = 0;
  let failed = 0;

  const CONCURRENCY = 4;

  // 6-a. 既存の仮日程（SCHEDULED / POSTPONED / CANCELLED 等）をカレンダーと synced_events から削除
  for (let i = 0; i < cleanupEntries.length; i += CONCURRENCY) {
    const batch = cleanupEntries.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (entry) => {
        const fixtureId = entry.fixture.fixture.id;
        const existingSync = syncedMap.get(fixtureId);
        if (!existingSync) return;

        try {
          await deleteCalendarEvent(
            accessToken,
            calendarId,
            existingSync.google_event_id
          );
          await adminSupabase
            .from("synced_events")
            .delete()
            .eq("id", existingSync.id);
          deleted += 1;
        } catch (err) {
          failed += 1;
          console.error(`[sync] 仮日程 fixture ${fixtureId} 削除エラー:`, err);
        }
      })
    );
  }

  // 6-b. 確定試合（TIMED / IN_PLAY / PAUSED / FINISHED）のみ登録・PATCH更新
  for (let i = 0; i < confirmedEntries.length; i += CONCURRENCY) {
    const batch = confirmedEntries.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (entry) => {
        const fixtureId = entry.fixture.fixture.id;
        const existingSync = syncedMap.get(fixtureId);

        try {
          const payload = buildCalendarEventPayload(
            entry.fixture,
            entry.colorId,
            showTitleTags ? entry.tags : []
          );

          const result = await upsertCalendarEvent(
            accessToken,
            calendarId,
            existingSync?.google_event_id ?? null,
            payload
          );

          const nowIso = new Date().toISOString();

          if (existingSync) {
            await adminSupabase
              .from("synced_events")
              .update({
                google_event_id: result.googleEventId,
                updated_at: nowIso,
              })
              .eq("id", existingSync.id);
          } else {
            await adminSupabase.from("synced_events").insert({
              user_id: userId,
              fixture_id: fixtureId,
              google_event_id: result.googleEventId,
              updated_at: nowIso,
            });
          }

          if (result.action === "created") {
            created += 1;
          } else {
            updated += 1;
          }
        } catch (err) {
          failed += 1;
          console.error(`[sync] fixture ${fixtureId} 同期エラー:`, err);
        }
      })
    );
  }

  // 7. 最終同期日時を更新
  const syncedAt = new Date().toISOString();
  await adminSupabase
    .from("user_settings")
    .update({ last_synced_at: syncedAt })
    .eq("user_id", userId);

  return {
    success: true,
    calendarId,
    season,
    totalFixtures: confirmedEntries.length,
    created,
    updated,
    deleted,
    failed,
    syncedAt,
    trackedTeamsCount: favoriteTeams.length,
    trackedPlayersCount: favoritePlayers.length,
    playerTransfersUpdated: [],
    message:
      unresolvedTeams.length > 0 && confirmedEntries.length > 0
        ? `確定済みの全 ${confirmedEntries.length} 試合を同期しました（新規: ${created}件 / 更新: ${updated}件${
            deleted > 0 ? ` / 未定日程削除: ${deleted}件` : ""
          }）。※一部未対応クラブ: ${unresolvedTeams.join(", ")}`
        : undefined,
  };
}
