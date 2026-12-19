import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import {
  getConfiguredAdminPassword,
  isAdminAuthenticated,
} from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeMatchGuideRow } from "@/lib/match-guides-server";
import { AdminGuidesClient } from "@/components/AdminGuidesClient";
import type { MatchGuideRecord } from "@/lib/match-guides";

export const metadata: Metadata = {
  title: "試合・実況ガイド管理 | CalcioNote Admin",
  description: "CalcioNote（カルチョノート）試合・実況ガイド管理画面",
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
        initialGuides = (data ?? []).map((row) =>
          normalizeMatchGuideRow(row as Record<string, unknown>)
        );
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
    <div className="flex min-h-screen items-center justify-center bg-[#111113] p-6">
      <div className="h-48 w-full max-w-md animate-pulse rounded-xl border border-[#2E2E32] bg-[#1A1A1D]" />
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
