"use client";

import { useState } from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";

export function OAuthWarningAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-3.5 max-w-xl">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="group inline-flex w-full items-center justify-between gap-2 rounded-xl border border-amber-400/25 bg-slate-900/75 px-3.5 py-2.5 text-left text-xs font-medium text-amber-200/90 transition hover:border-amber-400/45 hover:bg-slate-900/95 hover:text-amber-100 cursor-pointer sm:w-auto"
      >
        <span className="leading-snug">
          ⚠️ 初回ログイン時にGoogleの警告画面が出た場合（タップして手順を見る）
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-amber-300/80 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-2.5 rounded-2xl border border-emerald-500/25 bg-[#090D16]/95 p-4 text-xs leading-relaxed text-slate-300 shadow-xl shadow-black/50 backdrop-blur-md sm:p-5">
          <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <p className="text-sm font-bold text-white">
              初回ログインの進み方（設定は最初の1回のみ）
            </p>
          </div>

          <div className="mt-3 space-y-2.5">
            <p className="text-slate-300">
              現在Googleの審査申請中のため、ログイン時に「このアプリは Google
              で確認されていません」という赤い警告画面が表示されます。
            </p>

            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-slate-200">
              <span className="font-bold text-emerald-300">手順：</span>
              画面内の赤い枠にある下線リンク{" "}
              <strong className="font-bold text-white underline decoration-rose-400/80 underline-offset-2">
                「〜.supabase.co に移動（安全でないサイト）」
              </strong>{" "}
              をタップすると、そのまま安全にログインが完了します。
            </div>

            <p className="text-[11px] leading-relaxed text-slate-400">
              <span className="font-semibold text-slate-300">補足：</span>
              <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-emerald-300">
                supabase.co
              </code>{" "}
              は本アプリが採用している認証システム（Supabase）の公式ドメインのため表示される仕様です。2回目以降のログインではこの画面は表示されません。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
