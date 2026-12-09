"use client";

import { useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "pitchsync_pwa_hint_dismissed_v1";

function subscribeNoop() {
  return () => {};
}

function getClientShouldShow(): boolean {
  try {
    if (typeof window === "undefined") return false;
    // すでにホーム画面からPWA（standalone）起動している場合は案内を出さない
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      );
    if (isStandalone) return false;

    return window.localStorage.getItem(STORAGE_KEY) !== "1";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

export function PwaInstallHintCard() {
  const shouldShowInitial = useSyncExternalStore(
    subscribeNoop,
    getClientShouldShow,
    getServerSnapshot
  );
  const [dismissedInSession, setDismissedInSession] = useState(false);

  if (!shouldShowInitial || dismissedInSession) {
    return null;
  }

  const handleDismiss = () => {
    setDismissedInSession(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ストレージ利用不可環境でもセッション中は非表示にする
    }
  };

  return (
    <aside
      aria-label="ホーム画面への追加案内"
      className="mt-6 flex items-start justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#090D16]/90 px-4 py-3 text-xs leading-relaxed text-slate-300 shadow-lg shadow-black/35 backdrop-blur-md"
    >
      <p className="min-w-0 flex-1">
        <span className="font-medium text-slate-200">
          📱 スマホのホーム画面に追加するとアプリのようにワンタップで開けます
        </span>
        <span className="text-slate-400">
          （Safari：共有ボタン ＞ ホーム画面に追加 / Chrome：右上メニュー ＞
          ホーム画面に追加）
        </span>
      </p>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="案内を閉じる"
        title="閉じる"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
}
