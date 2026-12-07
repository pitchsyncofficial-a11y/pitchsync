import { shortenClubName } from "./master-data";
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

const FINISHED_STATUSES = new Set(["FT", "AET", "PEN"]);

function formatKnockoutStage(stage: string): string {
  const map: Record<string, string> = {
    PLAYOFFS: "Playoffs",
    LAST_16: "Round of 16",
    QUARTER_FINALS: "Quarter-Finals",
    SEMI_FINALS: "Semi-Finals",
    FINAL: "Final",
    THIRD_PLACE: "Third Place",
  };
  return (
    map[stage] ??
    stage
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

/**
 * 大会名＋節（ラウンド）の1行目を整形
 */
function formatCompetitionRoundLine(fixture: ApiFootballFixture): string {
  const code = (
    fixture.league.code ??
    fixture.league.country ??
    ""
  ).toUpperCase();
  const rawName = fixture.league.name;
  const lower = rawName.toLowerCase();
  const matchday = fixture.league.matchday ?? null;
  const stage = (fixture.league.stage ?? "").toUpperCase();

  // UEFA Champions League
  if (
    code === "CL" ||
    fixture.league.id === 2001 ||
    lower.includes("champions league")
  ) {
    const isLeaguePhase =
      !stage ||
      stage === "LEAGUE_STAGE" ||
      stage === "GROUP_STAGE" ||
      stage === "REGULAR_SEASON";
    if (isLeaguePhase && matchday) {
      return `CL 第${matchday}節`;
    }
    if (stage && !isLeaguePhase) {
      return `CL ${formatKnockoutStage(stage)}`;
    }
    return matchday ? `CL 第${matchday}節` : "CL";
  }

  let displayLeague = rawName;
  if (code === "SA" || lower === "serie a") {
    displayLeague = "Serie A";
  } else if (code === "PL" || lower === "premier league") {
    displayLeague = "Premier League";
  } else if (
    code === "PD" ||
    lower === "primera division" ||
    lower === "la liga"
  ) {
    displayLeague = "La Liga";
  } else if (code === "BL1" || lower === "bundesliga") {
    displayLeague = "Bundesliga";
  } else if (code === "FL1" || lower === "ligue 1") {
    displayLeague = "Ligue 1";
  }

  if (matchday) {
    return `${displayLeague} 第${matchday}節`;
  }
  if (stage && stage !== "REGULAR_SEASON") {
    return `${displayLeague} ${formatKnockoutStage(stage)}`;
  }
  return displayLeague;
}

/**
 * 日本の主な配信先（2行目）を整形
 */
function formatBroadcastLine(fixture: ApiFootballFixture): string {
  const code = (
    fixture.league.code ??
    fixture.league.country ??
    ""
  ).toUpperCase();
  const lower = fixture.league.name.toLowerCase();

  if (
    code === "CL" ||
    fixture.league.id === 2001 ||
    lower.includes("champions league")
  ) {
    return "配信: WOWOW";
  }
  if (code === "PL" || lower === "premier league") {
    return "配信: U-NEXT";
  }
  if (code === "BL1" || lower === "bundesliga") {
    return "配信: スカパー！ / DAZN";
  }
  if (
    code === "SA" ||
    code === "PD" ||
    code === "FL1" ||
    lower === "serie a" ||
    lower === "primera division" ||
    lower === "la liga" ||
    lower === "ligue 1"
  ) {
    return "配信: DAZN";
  }

  return "配信: 各配信サービス";
}

export interface GoogleCalendarEventBody {
  summary: string;
  description: string;
  location?: string | null;
  colorId?: string | null;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
}

/**
 * 試合データからシンプルな Google カレンダーイベントのペイロードを生成
 * - タイトル: タグON時は "[ACM] Milan vs Parma" / "[ACM / 中村敬斗] Milan vs Lyon"、OFF時は "Milan vs Parma"
 * - 概要: 「大会名＋節」と「配信先」の2行のみ
 * - 色: "default" または未設定時は null（POST時は省略、PATCH時は null で標準色へ戻す）
 */
export function buildCalendarEventPayload(
  fixture: ApiFootballFixture,
  colorId?: string | null,
  titleTags: string[] = []
): GoogleCalendarEventBody {
  const shortHome = shortenClubName(fixture.teams.home.name);
  const shortAway = shortenClubName(fixture.teams.away.name);

  const statusShort = fixture.fixture.status.short;
  const isFinished =
    FINISHED_STATUSES.has(statusShort) &&
    fixture.goals.home !== null &&
    fixture.goals.away !== null;

  const baseTitle = isFinished
    ? `${shortHome} ${fixture.goals.home}-${fixture.goals.away} ${shortAway}`
    : `${shortHome} vs ${shortAway}`;

  const cleanTags = titleTags.map((t) => t.trim()).filter(Boolean);
  const summary =
    cleanTags.length > 0
      ? `[${cleanTags.join(" / ")}] ${baseTitle}`
      : baseTitle;

  const kickoffDate = new Date(fixture.fixture.date);
  const endDate = new Date(kickoffDate.getTime() + 2 * 60 * 60 * 1000);

  const line1 = formatCompetitionRoundLine(fixture);
  const line2 = formatBroadcastLine(fixture);
  const description = `${line1}\n${line2}`;

  const isCustomColor = Boolean(
    colorId && colorId !== "default" && /^([1-9]|1[01])$/.test(colorId)
  );

  return {
    summary,
    description,
    // 既存の予定に以前入っていた location（スタジアム名）も PATCH 時にクリアできるよう null 扱い
    location: null,
    colorId: isCustomColor ? colorId! : null,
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
 * 既存イベントがあれば PATCH 更新、なければ POST 新規作成して google_event_id を返す
 * - POST 時: colorId が null/未設定ならボディに含めない（location も含めない）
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

  // POST 新規作成時: colorId が標準（null/未設定）ならリクエストボディに colorId を含めない
  const createBody: Record<string, unknown> = {
    summary: payload.summary,
    description: payload.description,
    start: payload.start,
    end: payload.end,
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
