import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeMatchGuideRow } from "@/lib/match-guides-server";
import type {
  MatchGuideAudioType,
  MatchGuideLeagueKey,
} from "@/lib/match-guides";

const VALID_LEAGUE_KEYS = new Set<MatchGuideLeagueKey>([
  "serie_a",
  "coppa_italia",
  "uefa",
  "premier",
  "la_liga",
  "bundesliga",
]);

const VALID_AUDIO_TYPES = new Set<MatchGuideAudioType>(["jp", "local", "tbd"]);

function normalizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .filter((v) => v.length > 0);
  }
  if (typeof val === "string") {
    return val
      .split(/[,、]/)
      .map((v) => v.trim())
      .filter((v) => v.length > 0);
  }
  return [];
}

function normalizeOptionalText(val: unknown): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "管理者認証が必要です。" }, { status: 401 });
  }

  try {
    const adminSupabase = createAdminClient();
    const fromIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await adminSupabase
      .from("match_guides")
      .select("*")
      .gte("kickoff_at", fromIso)
      .order("kickoff_at", { ascending: true })
      .limit(200);

    if (error) {
      return NextResponse.json(
        {
          error: `match_guides の読み込みに失敗しました（テーブル未作成の場合はSQLを実行してください）: ${error.message}`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      guides: (data ?? []).map((row) =>
        normalizeMatchGuideRow(row as Record<string, unknown>)
      ),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "データの取得中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}

interface PatchGuideItem {
  id: string;
  broadcasters?: string[];
  audio_type?: string;
  commentator?: string | null;
  analyst?: string | null;
  japanese_players?: string[] | string;
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "管理者認証が必要です。" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as
      | { items: PatchGuideItem[] }
      | PatchGuideItem;

    const items: PatchGuideItem[] =
      "items" in body && Array.isArray(body.items) ? body.items : [body as PatchGuideItem];

    if (items.length === 0) {
      return NextResponse.json(
        { error: "更新対象が指定されていません。" },
        { status: 400 }
      );
    }

    const adminSupabase = createAdminClient();
    let updatedCount = 0;

    for (const item of items) {
      if (!item?.id || typeof item.id !== "string") continue;

      const audioType: MatchGuideAudioType = VALID_AUDIO_TYPES.has(
        item.audio_type as MatchGuideAudioType
      )
        ? (item.audio_type as MatchGuideAudioType)
        : "tbd";

      const updatePayload = {
        broadcasters: normalizeStringArray(item.broadcasters),
        audio_type: audioType,
        commentator: normalizeOptionalText(item.commentator),
        analyst: normalizeOptionalText(item.analyst),
        japanese_players: normalizeStringArray(item.japanese_players),
        updated_at: new Date().toISOString(),
      };

      const { error } = await adminSupabase
        .from("match_guides")
        .update(updatePayload)
        .eq("id", item.id);

      if (error) {
        return NextResponse.json(
          { error: `更新に失敗しました (${item.id}): ${error.message}` },
          { status: 500 }
        );
      }

      updatedCount += 1;
    }

    return NextResponse.json({ success: true, updatedCount });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "保存処理中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "管理者認証が必要です。" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      league_key?: string;
      league_name?: string;
      kickoff_at?: string;
      home_team?: string;
      away_team?: string;
      japanese_players?: string[] | string;
      broadcasters?: string[];
      audio_type?: string;
      commentator?: string | null;
      analyst?: string | null;
    };

    const leagueKey = VALID_LEAGUE_KEYS.has(
      body.league_key as MatchGuideLeagueKey
    )
      ? (body.league_key as MatchGuideLeagueKey)
      : "premier";
    const leagueName = (body.league_name ?? "").trim();
    const kickoffAt = (body.kickoff_at ?? "").trim();
    const homeTeam = (body.home_team ?? "").trim();
    const awayTeam = (body.away_team ?? "").trim();

    if (!leagueName || !kickoffAt || !homeTeam || !awayTeam) {
      return NextResponse.json(
        { error: "大会名・キックオフ日時・ホーム・アウェイは必須です。" },
        { status: 400 }
      );
    }

    const audioType: MatchGuideAudioType = VALID_AUDIO_TYPES.has(
      body.audio_type as MatchGuideAudioType
    )
      ? (body.audio_type as MatchGuideAudioType)
      : "tbd";

    const adminSupabase = createAdminClient();
    const { data, error } = await adminSupabase
      .from("match_guides")
      .insert({
        fixture_id: null,
        league_key: leagueKey,
        league_name: leagueName,
        kickoff_at: kickoffAt,
        home_team: homeTeam,
        away_team: awayTeam,
        japanese_players: normalizeStringArray(body.japanese_players),
        broadcasters: normalizeStringArray(body.broadcasters),
        audio_type: audioType,
        commentator: normalizeOptionalText(body.commentator),
        analyst: normalizeOptionalText(body.analyst),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json(
        { error: `試合の追加に失敗しました: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, guide: data });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "試合の追加中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "管理者認証が必要です。" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json(
      { error: "削除する試合IDを指定してください。" },
      { status: 400 }
    );
  }

  try {
    const adminSupabase = createAdminClient();
    const { error } = await adminSupabase
      .from("match_guides")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json(
        { error: `削除に失敗しました: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "削除処理中にエラーが発生しました。",
      },
      { status: 500 }
    );
  }
}
