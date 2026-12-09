"use client";

import { useMemo, useRef, useState } from "react";
import {
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TITLE_TEMPLATE,
  TEMPLATE_TAG_DEFINITIONS,
  renderCalendarText,
} from "@/lib/calendar-template";
import type { ApiFootballFixture } from "@/lib/types";
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

interface CalendarTemplateEditorProps {
  showTitleTags: boolean;
  titleTemplate: string;
  descriptionTemplate: string;
  onChangeTitle: (value: string) => void;
  onChangeDescription: (value: string) => void;
  onResetToDefault: () => void;
  defaultOpen?: boolean;
}

interface PreviewSample {
  id: string;
  label: string;
  fixture: ApiFootballFixture;
  titleTags: string[];
  followedPlayerNames: string[];
  followedTeamNames: string[];
}

const PREVIEW_SAMPLES: PreviewSample[] = [
  {
    id: "league",
    label: "リーグ戦（試合前）",
    fixture: {
      fixture: {
        id: 1,
        date: "2026-12-13T19:45:00Z",
        timestamp: 1797191100,
        venue: { id: null, name: "San Siro", city: "Milano" },
        status: { short: "NS", long: "Scheduled", rawStatus: "TIMED", elapsed: null },
      },
      league: {
        id: 2019,
        name: "Serie A",
        country: "SA",
        code: "SA",
        logo: "",
        round: "Regular Season - 13",
        matchday: 13,
        stage: "REGULAR_SEASON",
        season: 2026,
      },
      teams: {
        home: { id: 98, name: "AC Milan", logo: "", winner: null },
        away: { id: 112, name: "Parma Calcio 1913", logo: "", winner: null },
      },
      goals: { home: null, away: null },
    },
    titleTags: ["ACM"],
    followedPlayerNames: [],
    followedTeamNames: ["AC Milan"],
  },
  {
    id: "cup_player",
    label: "EL / 選手フォロー",
    fixture: {
      fixture: {
        id: 2,
        date: "2026-12-17T20:00:00Z",
        timestamp: 1797537600,
        venue: { id: null, name: "Groupama Stadium", city: "Lyon" },
        status: { short: "NS", long: "Scheduled", rawStatus: "TIMED", elapsed: null },
      },
      league: {
        id: 3,
        name: "UEFA Europa League",
        country: "World",
        code: "EL",
        logo: "",
        round: "League Stage - 6",
        matchday: 6,
        stage: "LEAGUE_STAGE",
        season: 2026,
      },
      teams: {
        home: { id: 523, name: "Olympique Lyonnais", logo: "", winner: null },
        away: { id: 100, name: "AS Roma", logo: "", winner: null },
      },
      goals: { home: null, away: null },
    },
    titleTags: ["中村敬斗"],
    followedPlayerNames: ["中村敬斗"],
    followedTeamNames: ["Olympique Lyonnais"],
  },
  {
    id: "coppa_finished",
    label: "コッパ・イタリア（終了）",
    fixture: {
      fixture: {
        id: 3,
        date: "2026-12-09T20:00:00Z",
        timestamp: 1796846400,
        venue: { id: null, name: "San Siro", city: "Milano" },
        status: { short: "FT", long: "Match Finished", rawStatus: "FINISHED", elapsed: 90 },
      },
      league: {
        id: 137,
        name: "Coppa Italia",
        country: "Italy",
        code: null,
        logo: "",
        round: "Quarter-finals",
        matchday: null,
        stage: "QUARTER_FINALS",
        season: 2026,
      },
      teams: {
        home: { id: 98, name: "AC Milan", logo: "", winner: true },
        away: { id: 108, name: "FC Internazionale Milano", logo: "", winner: false },
      },
      goals: { home: 2, away: 1 },
    },
    titleTags: ["ACM", "INT"],
    followedPlayerNames: [],
    followedTeamNames: ["AC Milan"],
  },
];

export function CalendarTemplateEditor({
  showTitleTags,
  titleTemplate,
  descriptionTemplate,
  onChangeTitle,
  onChangeDescription,
  onResetToDefault,
  defaultOpen = false,
}: CalendarTemplateEditorProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeField, setActiveField] = useState<"title" | "description">(
    "title"
  );
  const [sampleId, setSampleId] = useState<string>("league");

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const descInputRef = useRef<HTMLTextAreaElement | null>(null);

  const isCustomized =
    titleTemplate !== DEFAULT_TITLE_TEMPLATE ||
    descriptionTemplate !== DEFAULT_DESCRIPTION_TEMPLATE;

  const activeSample =
    PREVIEW_SAMPLES.find((s) => s.id === sampleId) ?? PREVIEW_SAMPLES[0];

  const preview = useMemo(() => {
    return renderCalendarText({
      fixture: activeSample.fixture,
      titleTags: activeSample.titleTags,
      followedPlayerNames: activeSample.followedPlayerNames,
      followedTeamNames: activeSample.followedTeamNames,
      settings: {
        showTitleTags,
        titleTemplate,
        descriptionTemplate,
        reminderMinutes: null,
      },
    });
  }, [activeSample, showTitleTags, titleTemplate, descriptionTemplate]);

  const insertToken = (token: string) => {
    if (activeField === "title") {
      const el = titleInputRef.current;
      if (el && typeof el.selectionStart === "number") {
        const start = el.selectionStart;
        const end = el.selectionEnd ?? start;
        const next =
          titleTemplate.slice(0, start) + token + titleTemplate.slice(end);
        onChangeTitle(next);
        requestAnimationFrame(() => {
          el.focus();
          const pos = start + token.length;
          el.setSelectionRange(pos, pos);
        });
      } else {
        onChangeTitle(titleTemplate + token);
      }
    } else {
      const el = descInputRef.current;
      if (el && typeof el.selectionStart === "number") {
        const start = el.selectionStart;
        const end = el.selectionEnd ?? start;
        const next =
          descriptionTemplate.slice(0, start) +
          token +
          descriptionTemplate.slice(end);
        onChangeDescription(next);
        requestAnimationFrame(() => {
          el.focus();
          const pos = start + token.length;
          el.setSelectionRange(pos, pos);
        });
      } else {
        onChangeDescription(descriptionTemplate + token);
      }
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90">
      {/* ヘッダートグルボタン */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.03] cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 text-teal-300">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-white">
                カレンダー予定の文言設定
              </span>
              {isCustomized ? (
                <span className="rounded-full border border-teal-400/40 bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold text-teal-200">
                  カスタム中
                </span>
              ) : (
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                  初期設定
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
              {preview.summary}
            </p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400">
          <span>{open ? "閉じる" : "編集"}</span>
          {open ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {/* 展開コンテンツ */}
      {open && (
        <div className="border-t border-white/10 px-4 py-4 space-y-4">
          {/* 差し込みタグパレット */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-300">
                差し込みタグ（クリックで「
                <span className="text-emerald-300">
                  {activeField === "title" ? "予定タイトル" : "予定メモ"}
                </span>
                」に挿入）
              </p>
              <button
                type="button"
                onClick={onResetToDefault}
                disabled={!isCustomized}
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-emerald-400/50 hover:text-white disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                初期設定に戻す
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_TAG_DEFINITIONS.map((tag) => (
                <button
                  key={tag.token}
                  type="button"
                  title={`${tag.description}（例: ${tag.example}）`}
                  onClick={() => insertToken(tag.token)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-emerald-400/50 hover:bg-emerald-500/15 hover:text-emerald-200 cursor-pointer"
                >
                  <code className="font-mono text-emerald-300">
                    {tag.token}
                  </code>
                  <span className="text-slate-400">{tag.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* 左：テンプレート入力フォーム */}
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="pitchsync-title-template"
                  className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-300"
                >
                  <span>予定タイトル</span>
                  <span className="text-[10px] font-normal text-slate-500">
                    終了試合は vs がスコアに自動変換
                  </span>
                </label>
                <input
                  ref={titleInputRef}
                  id="pitchsync-title-template"
                  type="text"
                  value={titleTemplate}
                  onFocus={() => setActiveField("title")}
                  onChange={(e) => onChangeTitle(e.target.value)}
                  placeholder={DEFAULT_TITLE_TEMPLATE}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/95 px-3 py-2 font-mono text-base text-white placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="pitchsync-desc-template"
                  className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-300"
                >
                  <span>予定メモ（説明欄）</span>
                  <span className="text-[10px] font-normal text-slate-500">
                    改行対応・空タグは自動整理
                  </span>
                </label>
                <textarea
                  ref={descInputRef}
                  id="pitchsync-desc-template"
                  rows={3}
                  value={descriptionTemplate}
                  onFocus={() => setActiveField("description")}
                  onChange={(e) => onChangeDescription(e.target.value)}
                  placeholder={DEFAULT_DESCRIPTION_TEMPLATE}
                  className="w-full resize-y rounded-xl border border-white/10 bg-slate-950/95 px-3 py-2 font-mono text-base text-white placeholder:text-slate-600 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-xs"
                />
              </div>
            </div>

            {/* 右：リアルタイムプレビュー */}
            <div className="flex flex-col rounded-xl border border-emerald-500/25 bg-slate-900/80 p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <Calendar className="h-3.5 w-3.5" />
                  リアルタイムプレビュー
                </span>
                <div className="flex flex-wrap gap-1">
                  {PREVIEW_SAMPLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSampleId(s.id)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                        sampleId === s.id
                          ? "bg-emerald-500/25 text-emerald-200 border border-emerald-500/40"
                          : "bg-white/5 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden rounded-lg border border-white/10 bg-[#0b1220] p-3">
                <div className="absolute inset-y-0 left-0 w-1.5 bg-emerald-400" />
                <div className="pl-2.5">
                  <p className="text-[11px] font-mono text-slate-400">
                    12月14日 (月) 04:45 - 06:45 (Asia/Tokyo)
                  </p>
                  <p className="mt-1 text-sm font-bold text-white break-words">
                    {preview.summary}
                  </p>
                  <div className="mt-2 whitespace-pre-wrap rounded-md bg-white/[0.03] px-2.5 py-2 text-xs leading-relaxed text-slate-300">
                    {preview.description || (
                      <span className="text-slate-500">（メモなし）</span>
                    )}
                  </div>
                </div>
              </div>

              <p className="mt-2 text-[10px] text-slate-400">
                ※ 文言変更は自動保存されます。「今すぐカレンダーに同期」を押すと既存の今後の予定も新しい文言へ上書き更新されます。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
