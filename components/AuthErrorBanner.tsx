"use client";

import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  missing_code: "認証コードが見つかりませんでした。もう一度ログインをお試しください。",
  auth_exchange_failed:
    "Googleアカウントの認証処理に失敗しました。もう一度お試しください。",
  access_denied:
    "Googleカレンダーへのアクセスがキャンセルされました。同期を行うには権限の許可が必要です。",
};

export function AuthErrorBanner() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");

  if (!errorCode) return null;

  const message =
    ERROR_MESSAGES[errorCode] ??
    `ログイン処理中にエラーが発生しました（${errorCode}）。もう一度お試しください。`;

  return (
    <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
      <p>{message}</p>
    </div>
  );
}
