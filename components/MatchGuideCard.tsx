"use client";

import { Clock, ExternalLink, HelpCircle, Mic, Volume2 } from "lucide-react";
import { ClubEmblem } from "@/components/ClubEmblem";
import { CountryFlag } from "@/components/CountryFlag";
import { AddToCalendarPopover } from "@/components/AddToCalendarPopover";
import {
  formatCommentaryStatus,
  formatJstDateHeading,
  formatJstTime,
  getLeagueFlagCode,
  resolveBroadcasterButton,
  type MatchGuideRecord,
} from "@/lib/match-guides";

interface MatchGuideCardProps {
  match: MatchGuideRecord;
  showDateInHeader?: boolean;
  calendarButtonLabel?: string;
}

export function MatchGuideCard({
  match,
  showDateInHeader = false,
  calendarButtonLabel = "カレンダーに追加",
}: MatchGuideCardProps) {
  const commentary = formatCommentaryStatus(match);
  const buttons = (match.broadcasters ?? []).map((b) =>
    resolveBroadcasterButton(b)
  );
  const hasJpPlayers =
    Array.isArray(match.japanese_players) && match.japanese_players.length > 0;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-4 transition-colors hover:bg-[#222226]">
      <div>
        {/* 上段: キックオフ日時（JST）＋ 大会バッジ */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#F4F4F5]">
            <Clock className="h-3.5 w-3.5 text-[#A1A1AA]" />
            {showDateInHeader && (
              <span className="text-[#D4D4D8]">
                {formatJstDateHeading(match.kickoff_at)}
              </span>
            )}
            <span>{formatJstTime(match.kickoff_at)}</span>
            <span className="text-[10px] font-medium text-[#A1A1AA]">JST</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {match.is_italian_club && match.league_key === "uefa" && (
              <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-bold text-[#111113]">
                イタリア勢
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2E2E32] bg-[#27272A] px-2 py-0.5 text-[11px] font-medium text-[#D4D4D8]">
              <CountryFlag
                code={getLeagueFlagCode(match.league_key)}
                size="xs"
              />
              <span>{match.league_name}</span>
              {match.round_label && (
                <span className="text-[#A1A1AA]">• {match.round_label}</span>
              )}
            </span>
          </div>
        </div>

        {/* 中段: エンブレム付き対戦カード */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <ClubEmblem src={match.home_logo} name={match.home_team} />
            <span className="truncate text-sm font-bold text-[#F4F4F5] sm:text-[15px]">
              {match.home_team}
            </span>
          </div>

          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#A1A1AA]">
            vs
          </span>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            <span className="truncate text-right text-sm font-bold text-[#F4F4F5] sm:text-[15px]">
              {match.away_team}
            </span>
            <ClubEmblem src={match.away_logo} name={match.away_team} />
          </div>
        </div>

        {/* 注目日本人選手バッジ */}
        {hasJpPlayers && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {match.japanese_players.map((player) => (
              <span
                key={`${match.id}-${player}`}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#F4F4F5] px-2 py-0.5 text-[11px] font-bold text-[#111113]"
              >
                <CountryFlag code="JP" size="xs" />
                <span>{player}</span>
              </span>
            ))}
          </div>
        )}

        {/* 実況・解説ステータス */}
        <div
          className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
            commentary.type === "jp"
              ? "border-[#3F3F46] bg-[#111113] font-semibold text-[#F4F4F5]"
              : "border-[#2E2E32] bg-[#111113]/60 text-[#A1A1AA]"
          }`}
        >
          {commentary.type === "jp" ? (
            <Mic className="h-3.5 w-3.5 shrink-0 text-[#F4F4F5]" />
          ) : commentary.type === "local" ? (
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
          ) : (
            <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
          )}
          <span className="leading-snug">{commentary.text}</span>
        </div>
      </div>

      {/* 下段アクションボタン群: 視聴リンク ＋ 1試合カレンダー追加 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#2E2E32] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {buttons.map((btn, idx) => (
            <a
              key={`${match.id}-${btn.name}`}
              href={btn.url}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                idx === 0
                  ? "bg-[#F4F4F5] text-[#111113] hover:bg-white"
                  : "border border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236] hover:text-[#F4F4F5]"
              }`}
            >
              <span>{btn.buttonLabel}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ))}
        </div>

        <AddToCalendarPopover
          match={match}
          buttonLabel={calendarButtonLabel}
        />
      </div>
    </article>
  );
}
