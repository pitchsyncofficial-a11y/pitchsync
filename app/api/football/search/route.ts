import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchPlayers, searchTeams } from "@/lib/football";
import { translateJaClubQueryToEn } from "@/lib/master-data";

export async function GET(request: Request) {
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

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const q = searchParams.get("q")?.trim() ?? "";

  if (!type || (type !== "team" && type !== "player")) {
    return NextResponse.json(
      { error: "type パラメータは 'team' または 'player' を指定してください。" },
      { status: 400 }
    );
  }

  if (q.length < 2) {
    return NextResponse.json(
      { error: "検索キーワードは2文字以上入力してください。" },
      { status: 400 }
    );
  }

  try {
    if (type === "team") {
      const apiQuery = translateJaClubQueryToEn(q);
      const results = await searchTeams(apiQuery);
      return NextResponse.json({ results });
    } else {
      const results = await searchPlayers(q);
      return NextResponse.json({ results });
    }
  } catch (err) {
    console.error("[api/football/search] error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "API-Football からの検索に失敗しました。",
      },
      { status: 500 }
    );
  }
}
