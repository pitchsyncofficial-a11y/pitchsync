import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncUserCalendar } from "@/lib/sync-engine";

export const maxDuration = 60;

async function handleCronSync(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization")?.trim();

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid CRON_SECRET" },
      { status: 401 }
    );
  }

  try {
    const adminSupabase = createAdminClient();
    const { data: users, error } = await adminSupabase
      .from("user_settings")
      .select("user_id, email")
      .not("google_refresh_token", "is", null);

    if (error) {
      return NextResponse.json(
        { error: `ユーザー一覧の取得に失敗しました: ${error.message}` },
        { status: 500 }
      );
    }

    const targets = users ?? [];
    const results: Array<{
      userId: string;
      email: string | null;
      status: "success" | "error";
      created?: number;
      updated?: number;
      deleted?: number;
      totalFixtures?: number;
      error?: string;
    }> = [];

    for (const target of targets) {
      try {
        const summary = await syncUserCalendar(target.user_id);
        results.push({
          userId: target.user_id,
          email: target.email,
          status: "success",
          created: summary.created,
          updated: summary.updated,
          deleted: summary.deleted ?? 0,
          totalFixtures: summary.totalFixtures,
        });
      } catch (err) {
        console.error(
          `[api/cron/sync] user ${target.user_id} 同期失敗:`,
          err
        );
        results.push({
          userId: target.user_id,
          email: target.email,
          status: "error",
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    return NextResponse.json({
      success: true,
      executedAt: new Date().toISOString(),
      processedUsers: targets.length,
      succeededUsers: results.filter((r) => r.status === "success").length,
      failedUsers: results.filter((r) => r.status === "error").length,
      results,
    });
  } catch (err) {
    console.error("[api/cron/sync] fatal error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "一括同期処理に失敗しました。",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleCronSync(request);
}

export async function POST(request: Request) {
  return handleCronSync(request);
}
