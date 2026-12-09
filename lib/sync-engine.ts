import { createAdminClient } from "./supabase/admin";
import {
  getApiFootballCupFixtures,
  getCurrentFootballSeason,
  resolveApiFootballTeamId,
} from "./football";
import {
  getFootballDataTeamMatches,
  resolveFootballDataTeamId,
} from "./football-data";
import { decodeCalendarTemplateSettings } from "./calendar-template";
import { getClubShortCode, shortenClubName } from "./master-data";
import {
  buildCalendarEventPayload,
  deleteCalendarEvent,
  ensurePitchSyncCalendar,
  listFutureCalendarEventIds,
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
  key: string;
  fdTeamId: number | null;
  apiTeamId: number | null;
  teamName: string;
  colorId: string;
  hasDirectTeamColor: boolean;
  tags: string[];
  playerNames: string[];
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

function appendUnique(list: string[], value: string): void {
  const clean = value.trim();
  if (clean && !list.includes(clean)) {
    list.push(clean);
  }
}

/**
 * Football-Data.org と API-Football の間で同一試合の重複登録を防ぐためのマッチキー
 * （UTC日付 + ホーム短縮名 + アウェイ短縮名）
 */
function buildMatchDedupKey(fixture: ApiFootballFixture): string {
  const utcDay = (fixture.fixture.date ?? "").slice(0, 10);
  const home = shortenClubName(fixture.teams.home.name).toLowerCase();
  const away = shortenClubName(fixture.teams.away.name).toLowerCase();
  return `${utcDay}__${home}__${away}`;
}

/**
 * 指定ユーザーの Google カレンダー同期を実行するコアエンジン
 * - リーグ戦・CL は football-data.org API v4 から取得
 * - EL・UECL・各国国内カップ戦・スーパー杯は API-Football で補完取得
 * - チェック解除された対象の「今後の試合予定」のみ差分削除（過去試合＆残存対象との対戦は保護）
 * - ユーザーごとのカスタム文言テンプレートを反映（手動同期・毎朝4:00 Cron 共通）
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

  const settings = settingsRow as UserSettings & {
    calendar_template?: unknown;
  };

  if (!settings.google_refresh_token) {
    throw new Error(
      "Googleリフレッシュトークンが保存されていません。一度ログアウトして再度「Googleでログイン」を実行し、カレンダー権限を許可してください。"
    );
  }

  const templateSettings = decodeCalendarTemplateSettings(
    settings.default_color_id,
    settings.calendar_template
  );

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
  const now = new Date();

  // 3. 既存の synced_events を取得（重複防止＆チェック解除時の差分削除に使用）
  const { data: syncedRows } = await adminSupabase
    .from("synced_events")
    .select("id, user_id, fixture_id, google_event_id, updated_at")
    .eq("user_id", userId);

  const syncedRecords = (syncedRows ?? []) as SyncedEventRecord[];
  const syncedMap = new Map<number, SyncedEventRecord>();
  for (const row of syncedRecords) {
    syncedMap.set(row.fixture_id, row);
  }

  // 4. 対象クラブ・選手から Football-Data ID および API-Football ID を解決
  const trackedTeams = new Map<string, TrackedTeamMeta>();
  const unresolvedTeams: string[] = [];

  for (const team of favoriteTeams) {
    const fdTeamId =
      team.footballDataId ??
      (await resolveFootballDataTeamId(team.name, adminSupabase));
    const apiTeamId = await resolveApiFootballTeamId(
      team.name,
      fdTeamId,
      adminSupabase
    );

    if (!fdTeamId && !apiTeamId) {
      unresolvedTeams.push(team.jaName || team.name);
      console.warn(`[sync] クラブを特定できませんでした: ${team.name}`);
      continue;
    }

    const key = fdTeamId ? `fd:${fdTeamId}` : `apifb:${apiTeamId}`;
    const clubTag = getClubShortCode(team.name, team.shortCode, fdTeamId);
    const teamColor = team.colorId || "default";
    const existing = trackedTeams.get(key);

    if (existing) {
      appendUnique(existing.tags, clubTag);
      if (!existing.apiTeamId && apiTeamId) {
        existing.apiTeamId = apiTeamId;
      }
      if (!existing.hasDirectTeamColor && isCustomColor(teamColor)) {
        existing.colorId = teamColor;
        existing.hasDirectTeamColor = true;
      }
    } else {
      trackedTeams.set(key, {
        key,
        fdTeamId,
        apiTeamId,
        teamName: team.name,
        colorId: teamColor,
        hasDirectTeamColor: isCustomColor(teamColor),
        tags: [clubTag],
        playerNames: [],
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

    if (!fdTeamId && !apiTeamId) {
      unresolvedTeams.push(`${player.name} (${player.teamName})`);
      console.warn(
        `[sync] 選手の所属クラブを特定できませんでした: ${player.name} / ${player.teamName}`
      );
      continue;
    }

    const key = fdTeamId ? `fd:${fdTeamId}` : `apifb:${apiTeamId}`;
    const playerTag = player.name.trim();
    const playerColor = player.colorId || "default";
    const existing = trackedTeams.get(key);

    if (existing) {
      appendUnique(existing.tags, playerTag);
      appendUnique(existing.playerNames, playerTag);
      if (!existing.apiTeamId && apiTeamId) {
        existing.apiTeamId = apiTeamId;
      }
      if (!isCustomColor(existing.colorId) && isCustomColor(playerColor)) {
        existing.colorId = playerColor;
      }
    } else {
      trackedTeams.set(key, {
        key,
        fdTeamId,
        apiTeamId,
        teamName: player.teamName,
        colorId: playerColor,
        hasDirectTeamColor: false,
        tags: playerTag ? [playerTag] : [],
        playerNames: playerTag ? [playerTag] : [],
      });
    }
  }

  // 5. 各追跡クラブの全公式戦を取得（Football-Data.org ＋ API-Football カップ戦/EL補完）
  interface MergedFixtureEntry {
    fixture: ApiFootballFixture;
    colorId: string;
    hasDirectTeamColor: boolean;
    tags: string[];
    playerNames: string[];
    followedTeamNames: string[];
  }

  const fixtureMap = new Map<number, MergedFixtureEntry>();
  const dedupKeyToFixtureId = new Map<string, number>();

  const mergeFixture = (fixture: ApiFootballFixture, meta: TrackedTeamMeta) => {
    const dedupKey = buildMatchDedupKey(fixture);
    const existingFixtureId =
      fixtureMap.has(fixture.fixture.id)
        ? fixture.fixture.id
        : dedupKeyToFixtureId.get(dedupKey);

    if (existingFixtureId !== undefined) {
      const existing = fixtureMap.get(existingFixtureId);
      if (existing) {
        for (const tag of meta.tags) appendUnique(existing.tags, tag);
        for (const p of meta.playerNames) appendUnique(existing.playerNames, p);
        appendUnique(existing.followedTeamNames, meta.teamName);
        // 会場情報が片方にしか無い場合は補完
        if (!existing.fixture.fixture.venue?.name && fixture.fixture.venue?.name) {
          existing.fixture = {
            ...existing.fixture,
            fixture: {
              ...existing.fixture.fixture,
              venue: fixture.fixture.venue,
            },
          };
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
        return;
      }
    }

    fixtureMap.set(fixture.fixture.id, {
      fixture,
      colorId: meta.colorId,
      hasDirectTeamColor: meta.hasDirectTeamColor,
      tags: [...meta.tags],
      playerNames: [...meta.playerNames],
      followedTeamNames: [meta.teamName],
    });
    dedupKeyToFixtureId.set(dedupKey, fixture.fixture.id);
  };

  for (const meta of trackedTeams.values()) {
    let fdFixtures: ApiFootballFixture[] = [];
    if (meta.fdTeamId) {
      try {
        fdFixtures = await getFootballDataTeamMatches(
          meta.fdTeamId,
          season,
          adminSupabase
        );
      } catch (err) {
        console.warn(
          `[sync] football-data.org 取得エラー (${meta.teamName}):`,
          err
        );
      }
    }

    for (const f of fdFixtures) {
      mergeFixture(f, meta);
    }

    // API-Football による EL / UECL / 各国国内カップ戦・スーパー杯の補完取得
    if (meta.apiTeamId) {
      const includeAllOfficial = fdFixtures.length === 0;
      const cupFixtures = await getApiFootballCupFixtures(
        meta.apiTeamId,
        season,
        includeAllOfficial,
        adminSupabase
      );
      for (const f of cupFixtures) {
        mergeFixture(f, meta);
      }
    }
  }

  // 6. 確定試合（登録・更新対象）と削除対象（チェック解除された今後の予定 ＋ 仮日程）を算出
  const allEntries = Array.from(fixtureMap.values()).sort(
    (a, b) => a.fixture.fixture.timestamp - b.fixture.fixture.timestamp
  );

  const confirmedEntries = allEntries.filter((e) =>
    isSyncAllowedStatus(e.fixture)
  );
  const confirmedFixtureIds = new Set<number>(
    confirmedEntries.map((e) => e.fixture.fixture.id)
  );
  const unconfirmedFixtureIds = new Set<number>(
    allEntries
      .filter((e) => !isSyncAllowedStatus(e.fixture))
      .map((e) => e.fixture.fixture.id)
  );

  // チェック解除された対象、または今回対象外になった synced_events があるか確認
  const orphanSyncedRecords = syncedRecords.filter(
    (row) => !confirmedFixtureIds.has(row.fixture_id)
  );

  let recordsToDelete: SyncedEventRecord[] = [];
  if (orphanSyncedRecords.length > 0) {
    // Googleカレンダー上で「現在時刻以降の今後の予定」のイベントID一覧を1回だけ取得
    let futureEventIds: Set<string>;
    try {
      futureEventIds = await listFutureCalendarEventIds(
        accessToken,
        calendarId,
        now
      );
    } catch (err) {
      console.warn(
        "[sync] 今後の予定一覧取得に失敗したため、未定日程のみ掃除します:",
        err
      );
      futureEventIds = new Set<string>();
    }

    recordsToDelete = orphanSyncedRecords.filter((row) => {
      // 1. 今回 SCHEDULED / POSTPONED / CANCELLED になった仮日程は掃除対象
      if (unconfirmedFixtureIds.has(row.fixture_id)) {
        return true;
      }
      // 2. チェック解除された対象の試合は「現在時刻以降の今後の予定」のみ削除（過去の試合は残す）
      return futureEventIds.has(row.google_event_id);
    });
  }

  let created = 0;
  let updated = 0;
  let deleted = 0;
  let failed = 0;

  const CONCURRENCY = 4;

  // 6-a. 差分削除（チェック解除された今後の試合予定 ＆ 仮日程）
  for (let i = 0; i < recordsToDelete.length; i += CONCURRENCY) {
    const batch = recordsToDelete.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (record) => {
        try {
          await deleteCalendarEvent(
            accessToken,
            calendarId,
            record.google_event_id
          );
          await adminSupabase
            .from("synced_events")
            .delete()
            .eq("id", record.id);
          deleted += 1;
        } catch (err) {
          failed += 1;
          console.error(
            `[sync] 差分削除エラー (fixture=${record.fixture_id}):`,
            err
          );
        }
      })
    );
  }

  // 6-b. 確定試合（TIMED / IN_PLAY / PAUSED / FINISHED）の登録・PATCH更新
  for (let i = 0; i < confirmedEntries.length; i += CONCURRENCY) {
    const batch = confirmedEntries.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (entry) => {
        const fixtureId = entry.fixture.fixture.id;
        const existingSync = syncedMap.get(fixtureId);

        try {
          const payload = buildCalendarEventPayload({
            fixture: entry.fixture,
            colorId: entry.colorId,
            titleTags: entry.tags,
            followedPlayerNames: entry.playerNames,
            followedTeamNames: entry.followedTeamNames,
            templateSettings,
          });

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

  const summaryCountsText = `${created}件追加 / ${updated}件更新 / ${deleted}件削除${
    failed > 0 ? ` / ${failed}件失敗` : ""
  }`;

  let message: string | undefined;
  if (favoriteTeams.length === 0 && favoritePlayers.length === 0) {
    message =
      deleted > 0
        ? `同期完了（${summaryCountsText}）。チェックが外れた今後の試合予定を削除しました（過去の試合は保持されています）。`
        : "同期対象のクラブ・選手が登録されていません（0件追加 / 0件更新 / 0件削除）。";
  } else if (unresolvedTeams.length > 0) {
    message = `${summaryCountsText}（※一部未対応クラブ: ${unresolvedTeams.join(", ")}）`;
  }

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
    message,
  };
}
