"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Clock, Filter } from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import { MatchGuideCard } from "@/components/MatchGuideCard";
import {
  formatJstDateHeading,
  getJstDateKey,
  type MatchGuideRecord,
} from "@/lib/match-guides";

type ScheduleMainTab =
  | "serie_a"
  | "premier"
  | "la_liga"
  | "bundesliga"
  | "uefa"
  | "japanese";

type ItalianSubFilter = "all_italian" | "serie_a_only" | "cups_and_uefa";

const MAIN_TABS: Array<{
  key: ScheduleMainTab;
  label: string;
  flagCode?: string;
}> = [
  { key: "serie_a", label: "セリエA", flagCode: "IT" },
  { key: "premier", label: "プレミア", flagCode: "ENG" },
  { key: "la_liga", label: "ラ・リーガ", flagCode: "ES" },
  { key: "bundesliga", label: "ブンデス", flagCode: "DE" },
  { key: "uefa", label: "CL・EL", flagCode: "EU" },
  { key: "japanese", label: "日本人選手", flagCode: "JP" },
];

interface SchedulePageClientProps {
  matches: MatchGuideRecord[];
}

export function SchedulePageClient({ matches }: SchedulePageClientProps) {
  const [activeTab, setActiveTab] = useState<ScheduleMainTab>("serie_a");
  const [italianSub, setItalianSub] =
    useState<ItalianSubFilter>("all_italian");
  const [onlyJapanese, setOnlyJapanese] = useState(false);
  const [onlyJpAudio, setOnlyJpAudio] = useState(false);

  const isItalianMatch = (m: MatchGuideRecord) =>
    m.league_key === "serie_a" ||
    m.league_key === "coppa_italia" ||
    m.is_italian_club;

  const countsByTab = useMemo(() => {
    const counts: Record<ScheduleMainTab, number> = {
      serie_a: 0,
      premier: 0,
      la_liga: 0,
      bundesliga: 0,
      uefa: 0,
      japanese: 0,
    };
    for (const m of matches) {
      if (isItalianMatch(m)) counts.serie_a += 1;
      if (m.league_key === "premier") counts.premier += 1;
      if (m.league_key === "la_liga") counts.la_liga += 1;
      if (m.league_key === "bundesliga") counts.bundesliga += 1;
      if (m.league_key === "uefa") counts.uefa += 1;
      if (m.japanese_players.length > 0) counts.japanese += 1;
    }
    return counts;
  }, [matches]);

  const tabBaseMatches = useMemo(() => {
    return matches.filter((m) => {
      switch (activeTab) {
        case "serie_a":
          if (italianSub === "serie_a_only") return m.league_key === "serie_a";
          if (italianSub === "cups_and_uefa") {
            return (
              m.league_key === "coppa_italia" ||
              (m.league_key === "uefa" && m.is_italian_club)
            );
          }
          return isItalianMatch(m);
        case "premier":
          return m.league_key === "premier";
        case "la_liga":
          return m.league_key === "la_liga";
        case "bundesliga":
          return m.league_key === "bundesliga";
        case "uefa":
          return m.league_key === "uefa";
        case "japanese":
          return m.japanese_players.length > 0;
      }
    });
  }, [matches, activeTab, italianSub]);

  const filteredMatches = useMemo(() => {
    return tabBaseMatches.filter((m) => {
      if (onlyJapanese && m.japanese_players.length === 0) return false;
      if (onlyJpAudio && m.audio_type !== "jp") return false;
      return true;
    });
  }, [tabBaseMatches, onlyJapanese, onlyJpAudio]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<
      string,
      { dateKey: string; heading: string; items: MatchGuideRecord[] }
    >();
    for (const m of filteredMatches) {
      const dateKey = getJstDateKey(m.kickoff_at);
      const existing = groups.get(dateKey);
      if (existing) {
        existing.items.push(m);
      } else {
        groups.set(dateKey, {
          dateKey,
          heading: formatJstDateHeading(m.kickoff_at),
          items: [m],
        });
      }
    }
    return Array.from(groups.values());
  }, [filteredMatches]);

  const jpCountInView = useMemo(
    () => tabBaseMatches.filter((m) => m.japanese_players.length > 0).length,
    [tabBaseMatches]
  );

  const audioCountInView = useMemo(
    () => tabBaseMatches.filter((m) => m.audio_type === "jp").length,
    [tabBaseMatches]
  );

  return (
    <div className="space-y-5">
      {/* コントロールバー */}
      <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-4 sm:p-5">
        {/* メインリーグタブ */}
        <div className="w-full min-w-0 overflow-x-auto pb-1 no-scrollbar">
          <div className="inline-flex min-w-full gap-1.5 sm:flex sm:flex-wrap">
            {MAIN_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    if (tab.key === "japanese") {
                      setOnlyJapanese(false);
                    }
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                      : "border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236] hover:text-[#F4F4F5]"
                  }`}
                >
                  {tab.flagCode && <CountryFlag code={tab.flagCode} size="xs" />}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? "bg-[#111113]/15 text-[#111113]"
                        : "bg-[#111113]/50 text-[#A1A1AA]"
                    }`}
                  >
                    {countsByTab[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* セリエAタブ選択時のイタリア勢サブ切替 */}
        {activeTab === "serie_a" && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#2E2E32] pt-3">
            {(
              [
                { key: "all_italian", label: "すべて（イタリア勢）" },
                { key: "serie_a_only", label: "セリエAのみ" },
                { key: "cups_and_uefa", label: "欧州カップ・国内杯" },
              ] as const
            ).map((sub) => {
              const active = italianSub === sub.key;
              return (
                <button
                  key={sub.key}
                  type="button"
                  onClick={() => setItalianSub(sub.key)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                      : "border-[#2E2E32] bg-[#111113] text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}

        {/* 絞り込みフィルター */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#2E2E32] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A1A1AA]">
              <Filter className="h-3.5 w-3.5" />
              <span>絞り込み:</span>
            </span>

            {activeTab !== "japanese" && (
              <button
                type="button"
                onClick={() => setOnlyJapanese((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                  onlyJapanese
                    ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                    : "border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236]"
                }`}
              >
                <CountryFlag code="JP" size="xs" />
                <span>日本人所属のみ</span>
                <span className="font-mono text-[10px] opacity-80">
                  {jpCountInView}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOnlyJpAudio((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                onlyJpAudio
                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                  : "border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236]"
              }`}
            >
              <span>🎙️ 日本語実況ありのみ</span>
              <span className="font-mono text-[10px] opacity-80">
                {audioCountInView}
              </span>
            </button>
          </div>

          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#A1A1AA]">
            <Clock className="h-3 w-3" />
            <span>{filteredMatches.length} 試合（JST）</span>
          </span>
        </div>
      </div>

      {/* 日付グループ別カード一覧 */}
      {matches.length === 0 ? (
        <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] px-6 py-12 text-center">
          <CalendarDays className="mx-auto h-7 w-7 text-[#A1A1AA]" />
          <p className="mt-3 text-sm font-bold text-[#F4F4F5]">
            試合スケジュールを準備中です
          </p>
          <p className="mt-1.5 text-xs text-[#A1A1AA]">
            管理画面から今週の試合データを取り込むと、こちらに自動で一覧表示されます。
          </p>
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] px-6 py-10 text-center">
          <p className="text-sm font-bold text-[#F4F4F5]">
            該当する試合がありません
          </p>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            リーグタブや絞り込み条件を切り替えてご覧ください。
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map((group) => (
            <section key={group.dateKey} className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1 text-xs font-bold text-[#F4F4F5]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  <span>{group.heading}</span>
                </span>
                <div className="h-px flex-1 bg-[#2E2E32]" />
                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  {group.items.length} matches
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {group.items.map((match) => (
                  <MatchGuideCard key={match.id} match={match} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <p className="pt-1 text-right text-[11px] text-[#A1A1AA]">
        ※配信状況・実況解説は変更される場合があります。一部リンクにはアフィリエイト広告（PR）が含まれます。
      </p>
    </div>
  );
}
