"use client";

import { Calendar, Check } from "lucide-react";
import { GOOGLE_CALENDAR_COLORS, getCalendarColorById } from "@/lib/constants";

interface ColorPalettePickerProps {
  value: string;
  onChange: (colorId: string) => void;
  compact?: boolean;
  label?: string;
}

export function ColorPalettePicker({
  value,
  onChange,
  compact = false,
  label,
}: ColorPalettePickerProps) {
  const isDefault = !value || value === "default";
  const selected = isDefault ? null : getCalendarColorById(value);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-400">
          {label ?? "カレンダー色"}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
          {isDefault ? (
            <>
              <Calendar className="h-3 w-3 text-emerald-400" />
              <span>カレンダー標準</span>
            </>
          ) : (
            <>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: selected?.hex }}
              />
              <span>{selected?.name}</span>
            </>
          )}
        </span>
      </div>

      <div
        className={`flex flex-wrap items-center ${
          compact ? "gap-1.5" : "gap-2"
        }`}
        role="radiogroup"
        aria-label="Googleカレンダーカラー選択"
      >
        {/* 先頭: カレンダー標準ボタン */}
        <button
          type="button"
          role="radio"
          aria-checked={isDefault}
          title="Googleカレンダー側のPitchSync標準色をそのまま使用"
          onClick={() => onChange("default")}
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
            compact ? "h-6" : "h-7"
          } ${
            isDefault
              ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50"
              : "border-white/15 bg-slate-900/80 text-slate-300 hover:border-white/30 hover:text-white"
          }`}
        >
          {isDefault && <Check className="h-3 w-3 stroke-[3] text-emerald-300" />}
          <span>カレンダー標準</span>
        </button>

        {/* 横並び: Googleカレンダー標準11色パレット */}
        {GOOGLE_CALENDAR_COLORS.map((color) => {
          const isSelected = !isDefault && color.id === value;
          return (
            <button
              key={color.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              title={`${color.name} (${color.enName})`}
              onClick={() => onChange(color.id)}
              className={`group relative flex items-center justify-center rounded-full transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 ${
                compact ? "h-6 w-6" : "h-7 w-7"
              } ${
                isSelected
                  ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-950 shadow-lg"
                  : "opacity-80 hover:scale-110 hover:opacity-100"
              }`}
              style={{ backgroundColor: color.hex }}
            >
              {isSelected && (
                <Check className="h-3.5 w-3.5 stroke-[3] text-white drop-shadow" />
              )}
              <span className="sr-only">{color.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
