import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error");

  if (errorParam) {
    return NextResponse.redirect(
      `${origin}/?error=${encodeURIComponent(errorParam)}`
    );
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/?error=missing_code`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.session || !data.user) {
    console.error("[auth/callback] exchangeCodeForSession error:", error);
    return NextResponse.redirect(`${origin}/?error=auth_exchange_failed`);
  }

  const { session, user } = data;
  const providerRefreshToken = session.provider_refresh_token;

  try {
    const adminSupabase = createAdminClient();

    // 既存レコードの有無を確認して、リフレッシュトークンが null で既存値を上書きしないようにする
    const payload: Record<string, unknown> = {
      user_id: user.id,
      email: user.email ?? null,
    };

    if (providerRefreshToken) {
      payload.google_refresh_token = providerRefreshToken;
    }

    const { error: upsertError } = await adminSupabase
      .from("user_settings")
      .upsert(payload, { onConflict: "user_id" });

    if (upsertError) {
      console.error("[auth/callback] user_settings upsert error:", upsertError);
    }
  } catch (dbErr) {
    console.error("[auth/callback] admin client error:", dbErr);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (isLocalEnv) {
    return NextResponse.redirect(`${origin}/dashboard`);
  } else if (forwardedHost) {
    return NextResponse.redirect(`https://${forwardedHost}/dashboard`);
  } else {
    return NextResponse.redirect(`${origin}/dashboard`);
  }
}
