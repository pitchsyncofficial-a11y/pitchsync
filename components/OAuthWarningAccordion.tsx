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
        className="group inline-flex w-full items-center justify-between gap-2 rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-3.5 py-2.5 text-left text-xs font-medium text-[#D4D4D8] transition hover:bg-[#222226] hover:text-[#F4F4F5] cursor-pointer sm:w-auto"
      >
        <span className="leading-snug">
          ⚠️ 初回ログイン時にGoogleの警告画面が出た場合（タップして手順を見る）
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-2.5 rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-4 text-xs leading-relaxed text-[#D4D4D8] sm:p-5">
          <div className="flex items-center gap-2 border-b border-[#2E2E32] pb-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F4F4F5]" />
            <p className="text-sm font-bold text-[#F4F4F5]">
              初回ログインの進み方（設定は最初の1回のみ）
            </p>
          </div>

          <div className="mt-3 space-y-2.5">
            <p className="text-[#D4D4D8]">
              現在Googleの審査申請中のため、ログイン時に「このアプリは Google
              で確認されていません」という赤い警告画面が表示されます。
            </p>

            <div className="rounded-lg border border-[#3F3F46] bg-[#111113] px-3.5 py-2.5 text-[#F4F4F5]">
              <span className="font-bold text-[#F4F4F5]">手順：</span>
              画面内の赤い枠にある下線リンク{" "}
              <strong className="font-bold text-[#F4F4F5] underline decoration-[#A1A1AA] underline-offset-2">
                「〜.supabase.co に移動（安全でないサイト）」
              </strong>{" "}
              をタップすると、そのまま安全にログインが完了します。
            </div>

            <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
              <span className="font-semibold text-[#D4D4D8]">補足：</span>
              <code className="rounded bg-[#27272A] px-1.5 py-0.5 font-mono text-[11px] text-[#F4F4F5]">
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
