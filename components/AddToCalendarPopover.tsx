"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, ChevronDown, Download, ExternalLink } from "lucide-react";
import {
  buildSingleMatchGoogleCalendarUrl,
  buildSingleMatchIcsContent,
  type MatchGuideRecord,
} from "@/lib/match-guides";

interface AddToCalendarPopoverProps {
  match: MatchGuideRecord;
  buttonLabel?: string;
}

/**
 * ログイン不要・フロントエンド完結の「1試合だけカレンダーに追加」2択メニュー
 * 1. Googleカレンダーに追加（calendar/render?action=TEMPLATE）
 * 2. iPhone / その他カレンダー用（.ics ファイル保存）
 */
export function AddToCalendarPopover({
  match,
  buttonLabel = "カレンダーに追加",
}: AddToCalendarPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const googleUrl = buildSingleMatchGoogleCalendarUrl(match);

  const handleDownloadIcs = () => {
    const icsContent = buildSingleMatchIcsContent(match);
    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const safeHome = match.home_team.replace(/[^a-zA-Z0-9]+/g, "_");
    const safeAway = match.away_team.replace(/[^a-zA-Z0-9]+/g, "_");
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `CalcioNote_${safeHome}_vs_${safeAway}.ics`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2E2E32] bg-[#27272A] px-3 py-1.5 text-xs font-semibold text-[#D4D4D8] transition-colors hover:bg-[#323236] hover:text-[#F4F4F5] cursor-pointer"
      >
        <CalendarPlus className="h-3.5 w-3.5 shrink-0" />
        <span>📅 {buttonLabel}</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 text-[#A1A1AA] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute right-0 bottom-full z-30 mb-2 w-64 rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-1.5 shadow-lg shadow-black/50 sm:left-0 sm:right-auto">
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-[#F4F4F5] transition-colors hover:bg-[#222226]"
          >
            <span>Googleカレンダーに追加</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
          </a>

          <button
            type="button"
            onClick={handleDownloadIcs}
            className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-[#D4D4D8] transition-colors hover:bg-[#222226] hover:text-[#F4F4F5] cursor-pointer"
          >
            <span>iPhone / その他カレンダー用 (.ics)</span>
            <Download className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
          </button>
        </div>
      )}
    </div>
  );
}
