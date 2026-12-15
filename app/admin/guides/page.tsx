import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import {
  getConfiguredAdminPassword,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminGuidesClient } from "@/components/AdminGuidesClient";
import type { MatchGuideRecord } from "@/lib/match-guides";

export const metadata: Metadata = {
  title: "観戦ガイド管理 | PitchSync Admin",
  description: "PitchSync 観戦・実況ガイド管理画面",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminGuidesGate() {
  // リクエストごとに必ず動的評価されるよう cookies() を無条件で参照する
  await cookies();
  const configured = Boolean(getConfiguredAdminPassword());
  const authenticated = configured ? await isAdminAuthenticated() : false;

  let initialGuides: MatchGuideRecord[] = [];
  let initialError: string | null = null;

  if (authenticated) {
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
        initialError = `match_guides の読み込みに失敗しました（テーブル未作成の場合はSQLを実行してください）: ${error.message}`;
      } else {
        initialGuides = (data ?? []) as MatchGuideRecord[];
      }
    } catch (err) {
      initialError =
        err instanceof Error
          ? err.message
          : "初期データの取得に失敗しました。";
    }
  }

  return (
    <AdminGuidesClient
      initialConfigured={configured}
      initialAuthenticated={authenticated}
      initialGuides={initialGuides}
      initialError={initialError}
    />
  );
}

function AdminGuidesFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="h-48 w-full max-w-md animate-pulse rounded-3xl border border-white/10 bg-slate-900/80" />
    </div>
  );
}

export default function AdminGuidesPage() {
  return (
    <Suspense fallback={<AdminGuidesFallback />}>
      <AdminGuidesGate />
    </Suspense>
  );
}
