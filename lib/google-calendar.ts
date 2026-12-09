import {
  DEFAULT_CALENDAR_TEMPLATE_SETTINGS,
  renderCalendarText,
  type CalendarTemplateSettings,
} from "./calendar-template";
import type { ApiFootballFixture } from "./types";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_CALENDAR_API = "https://www.googleapis.com/calendar/v3";
const PITCHSYNC_CALENDAR_NAME = "PitchSync";
const TIMEZONE = "Asia/Tokyo";

/**
 * リフレッシュトークンを使って最新の Google access_token を取得
 */
export async function refreshGoogleAccessToken(
  refreshToken: string
): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "GOOGLE_CLIENT_ID または GOOGLE_CLIENT_SECRET が設定されていません。"
    );
  }

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
    cache: "no-store",
  });

  const data = (await res.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!res.ok || !data.access_token) {
    throw new Error(
      `Googleアクセストークンの更新に失敗しました (${data.error ?? res.status}): ${
        data.error_description ?? "一度ログアウトして再度Googleログインをお試しください。"
      }`
    );
  }

  return data.access_token;
}

interface CalendarListEntry {
  id: string;
  summary?: string;
}

/**
 * ユーザーのGoogleカレンダー一覧を確認し、「PitchSync」サブカレンダーを取得または新規作成
 */
export async function ensurePitchSyncCalendar(
  accessToken: string,
  savedCalendarId: string | null
): Promise<string> {
  if (savedCalendarId) {
    const checkRes = await fetch(
      `${GOOGLE_CALENDAR_API}/users/me/calendarList/${encodeURIComponent(
        savedCalendarId
      )}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (checkRes.ok) {
      return savedCalendarId;
    }
  }

  const listRes = await fetch(
    `${GOOGLE_CALENDAR_API}/users/me/calendarList?minAccessRole=owner`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );

  if (!listRes.ok) {
    const errText = await listRes.text().catch(() => "");
    throw new Error(
      `Googleカレンダー一覧の取得に失敗しました (${listRes.status}): ${errText.slice(0, 200)}`
    );
  }

  const listData = (await listRes.json()) as { items?: CalendarListEntry[] };
  const existing = listData.items?.find(
    (cal) => cal.summary === PITCHSYNC_CALENDAR_NAME
  );

  if (existing?.id) {
    return existing.id;
  }

  const createRes = await fetch(`${GOOGLE_CALENDAR_API}/calendars`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      summary: PITCHSYNC_CALENDAR_NAME,
      description:
        "PitchSync によって自動同期された欧州サッカーの試合日程カレンダーです。",
      timeZone: TIMEZONE,
    }),
    cache: "no-store",
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => "");
    throw new Error(
      `PitchSyncカレンダーの作成に失敗しました (${createRes.status}): ${errText.slice(0, 200)}`
    );
  }

  const created = (await createRes.json()) as { id: string };
  return created.id;
}

/**
 * Date を Asia/Tokyo (+09:00) の RFC3339 文字列へ変換
 */
function formatJstIso(date: Date): string {
  const jstMs = date.getTime() + 9 * 60 * 60 * 1000;
  const jst = new Date(jstMs);
  const pad = (n: number) => String(n).padStart(2, "0");

  const y = jst.getUTCFullYear();
  const m = pad(jst.getUTCMonth() + 1);
  const d = pad(jst.getUTCDate());
  const hh = pad(jst.getUTCHours());
  const mm = pad(jst.getUTCMinutes());
  const ss = pad(jst.getUTCSeconds());

  return `${y}-${m}-${d}T${hh}:${mm}:${ss}+09:00`;
}

export interface GoogleCalendarEventBody {
  summary: string;
  description: string;
  location?: string | null;
  colorId?: string | null;
  reminders: {
    useDefault: boolean;
    overrides: Array<{
      method: "popup";
      minutes: number;
    }>;
  };
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
}

export interface BuildEventOptions {
  fixture: ApiFootballFixture;
  colorId?: string | null;
  titleTags?: string[];
  followedPlayerNames?: string[];
  followedTeamNames?: string[];
  templateSettings?: CalendarTemplateSettings;
}

/**
 * 試合データとユーザーテンプレート設定から Google カレンダーイベントのペイロードを生成
 */
export function buildCalendarEventPayload(
  options: BuildEventOptions
): GoogleCalendarEventBody {
  const {
    fixture,
    colorId,
    titleTags = [],
    followedPlayerNames = [],
    followedTeamNames = [],
    templateSettings = DEFAULT_CALENDAR_TEMPLATE_SETTINGS,
  } = options;

  const { summary, description } = renderCalendarText({
    fixture,
    titleTags,
    followedPlayerNames,
    followedTeamNames,
    settings: templateSettings,
  });

  const kickoffDate = new Date(fixture.fixture.date);
  const endDate = new Date(kickoffDate.getTime() + 2 * 60 * 60 * 1000);

  const isCustomColor = Boolean(
    colorId && colorId !== "default" && /^([1-9]|1[01])$/.test(colorId)
  );

  const reminderMinutes = templateSettings.reminderMinutes;
  const reminders: GoogleCalendarEventBody["reminders"] =
    typeof reminderMinutes === "number" && reminderMinutes > 0
      ? {
          useDefault: false,
          overrides: [{ method: "popup", minutes: reminderMinutes }],
        }
      : {
          useDefault: false,
          overrides: [],
        };

  return {
    summary,
    description,
    location: null,
    colorId: isCustomColor ? colorId! : null,
    reminders,
    start: {
      dateTime: formatJstIso(kickoffDate),
      timeZone: TIMEZONE,
    },
    end: {
      dateTime: formatJstIso(endDate),
      timeZone: TIMEZONE,
    },
  };
}

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let attempt = 0;
  while (true) {
    const res = await fetch(url, init);
    if (res.status !== 429 && res.status !== 503 && res.status !== 500) {
      return res;
    }
    if (attempt >= maxRetries) {
      return res;
    }
    attempt += 1;
    const delayMs = 400 * Math.pow(2, attempt);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}

/**
 * PitchSync カレンダー上の「開始時刻が現在時刻以降（今後の試合）」のイベントID一覧を取得
 * （チェック解除時の差分削除で、過去の終了済み試合を確実に保護するため）
 */
export async function listFutureCalendarEventIds(
  accessToken: string,
  calendarId: string,
  nowDate: Date = new Date()
): Promise<Set<string>> {
  const futureIds = new Set<string>();
  const nowMs = nowDate.getTime();
  const timeMinIso = nowDate.toISOString();
  const encodedCalId = encodeURIComponent(calendarId);

  let pageToken: string | undefined;

  do {
    const params = new URLSearchParams({
      timeMin: timeMinIso,
      singleEvents: "true",
      maxResults: "2500",
      fields: "nextPageToken,items(id,start)",
    });
    if (pageToken) {
      params.set("pageToken", pageToken);
    }

    const res = await fetchWithRetry(
      `${GOOGLE_CALENDAR_API}/calendars/${encodedCalId}/events?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(
        `Googleカレンダーの今後の予定一覧取得に失敗しました (${res.status}): ${errText.slice(0, 200)}`
      );
    }

    const data = (await res.json()) as {
      nextPageToken?: string;
      items?: Array<{
        id?: string;
        start?: { dateTime?: string; date?: string };
      }>;
    };

    for (const item of data.items ?? []) {
      if (!item.id) continue;
      const startStr = item.start?.dateTime ?? item.start?.date;
      if (!startStr) continue;
      const startMs = new Date(startStr).getTime();
      // 開始時刻が現在時刻以降（まだ開始していない今後の試合のみ）を削除対象候補とする
      if (Number.isFinite(startMs) && startMs >= nowMs) {
        futureIds.add(item.id);
      }
    }

    pageToken = data.nextPageToken;
  } while (pageToken);

  return futureIds;
}

/**
 * 既存イベントがあれば PATCH 更新、なければ POST 新規作成して google_event_id を返す
 * - POST 時: colorId が null/未設定ならボディに含めない
 * - PATCH 時: colorId が null なら明示的に colorId: null を送信してカレンダー標準色へ戻す
 */
export async function upsertCalendarEvent(
  accessToken: string,
  calendarId: string,
  existingGoogleEventId: string | null,
  payload: GoogleCalendarEventBody
): Promise<{ googleEventId: string; action: "created" | "updated" }> {
  const encodedCalId = encodeURIComponent(calendarId);

  if (existingGoogleEventId) {
    const patchBody: Record<string, unknown> = {
      summary: payload.summary,
      description: payload.description,
      location: "",
      start: payload.start,
      end: payload.end,
      colorId: payload.colorId ?? null,
      reminders: payload.reminders,
    };

    const patchRes = await fetchWithRetry(
      `${GOOGLE_CALENDAR_API}/calendars/${encodedCalId}/events/${encodeURIComponent(
        existingGoogleEventId
      )}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(patchBody),
        cache: "no-store",
      }
    );

    if (patchRes.ok) {
      const updated = (await patchRes.json()) as { id: string };
      return { googleEventId: updated.id, action: "updated" };
    }

    if (patchRes.status !== 404 && patchRes.status !== 410) {
      const errText = await patchRes.text().catch(() => "");
      throw new Error(
        `Googleカレンダーイベント更新エラー (${patchRes.status}): ${errText.slice(0, 200)}`
      );
    }
  }

  const createBody: Record<string, unknown> = {
    summary: payload.summary,
    description: payload.description,
    start: payload.start,
    end: payload.end,
    reminders: payload.reminders,
  };
  if (payload.colorId) {
    createBody.colorId = payload.colorId;
  }

  const createRes = await fetchWithRetry(
    `${GOOGLE_CALENDAR_API}/calendars/${encodedCalId}/events`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(createBody),
      cache: "no-store",
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => "");
    throw new Error(
      `Googleカレンダーイベント作成エラー (${createRes.status}): ${errText.slice(0, 200)}`
    );
  }

  const created = (await createRes.json()) as { id: string };
  return { googleEventId: created.id, action: "created" };
}

/**
 * Google カレンダーから指定イベントを削除（404 / 410 はすでに削除済みとして正常扱い）
 */
export async function deleteCalendarEvent(
  accessToken: string,
  calendarId: string,
  googleEventId: string
): Promise<void> {
  const encodedCalId = encodeURIComponent(calendarId);
  const deleteRes = await fetchWithRetry(
    `${GOOGLE_CALENDAR_API}/calendars/${encodedCalId}/events/${encodeURIComponent(
      googleEventId
    )}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );

  if (deleteRes.ok || deleteRes.status === 404 || deleteRes.status === 410) {
    return;
  }

  const errText = await deleteRes.text().catch(() => "");
  throw new Error(
    `Googleカレンダーイベント削除エラー (${deleteRes.status}): ${errText.slice(0, 200)}`
  );
}
