"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  ExternalLink,
  Filter,
  Mic,
  Tv,
  Volume2,
  HelpCircle,
} from "lucide-react";
import { CountryFlag } from "@/components/CountryFlag";
import {
  MATCH_GUIDE_LEAGUE_TABS,
  formatCommentaryStatus,
  formatJstDateHeading,
  formatJstTime,
  getJstDateKey,
  getLeagueFlagCode,
  resolveBroadcasterButton,
  type BroadcasterBrandStyle,
  type MatchGuideLeagueKey,
  type MatchGuideRecord,
} from "@/lib/match-guides";

interface WeeklyMatchGuideBoardProps {
  matches: MatchGuideRecord[];
}

function getBroadcasterBtnClass(brand: BroadcasterBrandStyle): string {
  switch (brand) {
    case "unext":
      return "border-sky-400/45 bg-sky-500/18 text-sky-100 hover:bg-sky-500/28";
    case "dazn":
      return "border-amber-400/45 bg-amber-500/18 text-amber-100 hover:bg-amber-500/28";
    case "wowow":
      return "border-indigo-400/45 bg-indigo-500/18 text-indigo-100 hover:bg-indigo-500/28";
    case "lemino":
      return "border-lime-400/45 bg-lime-500/18 text-lime-100 hover:bg-lime-500/28";
    case "abema":
      return "border-emerald-400/45 bg-emerald-500/18 text-emerald-100 hover:bg-emerald-500/28";
    case "skyperfectv":
      return "border-rose-400/45 bg-rose-500/18 text-rose-100 hover:bg-rose-500/28";
    case "dazn_pass":
      return "border-orange-400/45 bg-orange-500/18 text-orange-100 hover:bg-orange-500/28";
    default:
      return "border-emerald-400/35 bg-emerald-500/12 text-emerald-100 hover:bg-emerald-500/22";
  }
}

export function WeeklyMatchGuideBoard({ matches }: WeeklyMatchGuideBoardProps) {
  const [selectedLeague, setSelectedLeague] = useState<
    "all" | MatchGuideLeagueKey
  >("all");
  const [onlyJapaneseClubs, setOnlyJapaneseClubs] = useState(false);
  const [onlyJpCommentary, setOnlyJpCommentary] = useState(false);

  const countsByLeague = useMemo(() => {
    const counts: Record<"all" | MatchGuideLeagueKey, number> = {
      all: matches.length,
      premier: 0,
      serie_a: 0,
      la_liga: 0,
      bundesliga: 0,
      uefa: 0,
    };
    for (const m of matches) {
      if (m.league_key in counts) {
        counts[m.league_key] += 1;
      }
    }
    return counts;
  }, [matches]);

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      if (selectedLeague !== "all" && m.league_key !== selectedLeague) {
        return false;
      }
      if (onlyJapaneseClubs && (!m.japanese_players || m.japanese_players.length === 0)) {
        return false;
      }
      if (onlyJpCommentary && m.audio_type !== "jp") {
        return false;
      }
      return true;
    });
  }, [matches, selectedLeague, onlyJapaneseClubs, onlyJpCommentary]);

  const groupedByDate = useMemo(() => {
    const groups = new Map<
      string,
      { dateKey: string; heading: string; items: MatchGuideRecord[] }
    >();

    for (const match of filteredMatches) {
      const dateKey = getJstDateKey(match.kickoff_at);
      const existing = groups.get(dateKey);
      if (existing) {
        existing.items.push(match);
      } else {
        groups.set(dateKey, {
          dateKey,
          heading: formatJstDateHeading(match.kickoff_at),
          items: [match],
        });
      }
    }

    return Array.from(groups.values());
  }, [filteredMatches]);

  const jpPlayersMatchCount = useMemo(
    () =>
      matches.filter(
        (m) =>
          (selectedLeague === "all" || m.league_key === selectedLeague) &&
          m.japanese_players.length > 0
      ).length,
    [matches, selectedLeague]
  );

  const jpAudioMatchCount = useMemo(
    () =>
      matches.filter(
        (m) =>
          (selectedLeague === "all" || m.league_key === selectedLeague) &&
          m.audio_type === "jp"
      ).length,
    [matches, selectedLeague]
  );

  return (
    <section
      id="weekly-match-guide"
      aria-labelledby="weekly-guide-heading"
      className="mx-auto max-w-6xl px-4 pb-14 pt-4 sm:px-6 sm:pb-16"
    >
      <div className="rounded-3xl border border-white/12 bg-slate-900/88 p-4 shadow-2xl shadow-black/55 backdrop-blur-md sm:p-6">
        {/* セクションヘッダー */}
        <div className="flex flex-col gap-2 border-b border-white/10 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              <Tv className="h-3.5 w-3.5" />
              <span>WEEKLY MATCHDAY &amp; COMMENTARY GUIDE</span>
            </p>
            <h2
              id="weekly-guide-heading"
              className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl"
            >
              今週の試合＆日本語実況・配信一覧
            </h2>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
            <Clock className="h-3.5 w-3.5" />
            <span>表示中 {filteredMatches.length} 試合（日本時間 JST）</span>
          </span>
        </div>

        {/* リーグ切り替えタブ */}
        <div className="mt-4 w-full min-w-0 overflow-x-auto pb-1">
          <div className="inline-flex min-w-full gap-1.5 sm:flex sm:flex-wrap">
            {MATCH_GUIDE_LEAGUE_TABS.map((tab) => {
              const active = selectedLeague === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedLeague(tab.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-sm shadow-emerald-500/20"
                      : "border-white/10 bg-slate-950/70 text-slate-300 hover:border-white/25 hover:text-white"
                  }`}
                >
                  {tab.flagCode && <CountryFlag code={tab.flagCode} size="xs" />}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      active
                        ? "bg-emerald-400/25 text-emerald-100"
                        : "bg-white/8 text-slate-400"
                    }`}
                  >
                    {countsByLeague[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 絞り込みフィルターボタン */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <Filter className="h-3.5 w-3.5 text-emerald-400" />
            <span>絞り込み:</span>
          </span>

          <button
            type="button"
            onClick={() => setOnlyJapaneseClubs((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              onlyJapaneseClubs
                ? "border-sky-400/60 bg-sky-500/25 text-sky-100 shadow-sm shadow-sky-500/20"
                : "border-white/12 bg-slate-950/70 text-slate-300 hover:border-sky-400/40 hover:text-white"
            }`}
          >
            <CountryFlag code="JP" size="xs" />
            <span>日本人所属クラブのみ</span>
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
              {jpPlayersMatchCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOnlyJpCommentary((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              onlyJpCommentary
                ? "border-emerald-400/60 bg-emerald-500/25 text-emerald-100 shadow-sm shadow-emerald-500/20"
                : "border-white/12 bg-slate-950/70 text-slate-300 hover:border-emerald-400/40 hover:text-white"
            }`}
          >
            <span>🎙️ 日本語実況ありのみ</span>
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
              {jpAudioMatchCount}
            </span>
          </button>

          {(selectedLeague !== "all" ||
            onlyJapaneseClubs ||
            onlyJpCommentary) && (
            <button
              type="button"
              onClick={() => {
                setSelectedLeague("all");
                setOnlyJapaneseClubs(false);
                setOnlyJpCommentary(false);
              }}
              className="text-xs font-semibold text-slate-400 underline underline-offset-2 transition hover:text-emerald-300 cursor-pointer"
            >
              条件をリセット
            </button>
          )}
        </div>

        {/* 日付グループ別試合カード一覧 */}
        <div className="mt-6 space-y-6">
          {matches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/60 px-5 py-10 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-emerald-400/70" />
              <p className="mt-3 text-sm font-bold text-white">
                今週の試合ガイドを準備中です
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                まもなく最新節の試合日程・日本語実況解説・配信先が公開されます。Googleカレンダー自動同期はログイン後すぐにご利用いただけます。
              </p>
            </div>
          ) : groupedByDate.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/60 px-5 py-10 text-center">
              <p className="text-sm font-bold text-white">
                選択中の条件に一致する試合はありません
              </p>
              <p className="mt-1 text-xs text-slate-400">
                リーグタブや絞り込み条件を変更してご覧ください。
              </p>
            </div>
          ) : (
            groupedByDate.map((group) => (
              <div key={group.dateKey} className="space-y-3">
                {/* 日付見出し */}
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-xs font-extrabold text-emerald-300">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>{group.heading}</span>
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="font-mono text-[11px] text-slate-500">
                    {group.items.length} matches
                  </span>
                </div>

                {/* 試合カードグリッド */}
                <div className="grid gap-3 md:grid-cols-2">
                  {group.items.map((match) => {
                    const commentary = formatCommentaryStatus(match);
                    const buttons = (match.broadcasters ?? []).map((b) =>
                      resolveBroadcasterButton(b)
                    );
                    const hasJpPlayers =
                      Array.isArray(match.japanese_players) &&
                      match.japanese_players.length > 0;

                    return (
                      <article
                        key={match.id}
                        className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                          hasJpPlayers
                            ? "border-emerald-500/35 bg-gradient-to-br from-slate-950/92 via-slate-950/85 to-emerald-950/25 shadow-lg shadow-emerald-950/30 hover:border-emerald-400/55"
                            : "border-white/10 bg-slate-950/80 hover:border-white/20"
                        }`}
                      >
                        <div>
                          {/* 上段：キックオフ時刻 + リーグバッジ */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-extrabold text-emerald-300">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{formatJstTime(match.kickoff_at)}</span>
                              <span className="text-[10px] font-semibold text-emerald-400/80">
                                JST
                              </span>
                            </span>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                              <CountryFlag
                                code={getLeagueFlagCode(match.league_key)}
                                size="xs"
                              />
                              <span>{match.league_name}</span>
                            </span>
                          </div>

                          {/* 対戦カード */}
                          <h3 className="mt-3 text-base font-extrabold tracking-tight text-white sm:text-lg">
                            <span>{match.home_team}</span>
                            <span className="mx-2 font-mono text-xs font-semibold text-slate-500">
                              vs
                            </span>
                            <span>{match.away_team}</span>
                          </h3>

                          {/* 注目日本人選手バッジ */}
                          {hasJpPlayers && (
                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                              {match.japanese_players.map((player) => (
                                <span
                                  key={`${match.id}-${player}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/45 bg-sky-500/20 px-2.5 py-0.5 text-xs font-extrabold text-sky-100 shadow-xs shadow-sky-500/20"
                                >
                                  <CountryFlag code="JP" size="xs" />
                                  <span>{player}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* 実況・解説ステータス */}
                          <div
                            className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                              commentary.type === "jp"
                                ? "border-emerald-500/30 bg-emerald-500/10 font-semibold text-emerald-200"
                                : commentary.type === "local"
                                  ? "border-white/10 bg-white/5 text-slate-300"
                                  : "border-white/8 bg-slate-900/70 text-slate-400"
                            }`}
                          >
                            {commentary.type === "jp" ? (
                              <Mic className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            ) : commentary.type === "local" ? (
                              <Volume2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            ) : (
                              <HelpCircle className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            )}
                            <span className="leading-snug">
                              {commentary.text}
                            </span>
                          </div>
                        </div>

                        {/* 配信サービス＆視聴リンクボタン */}
                        {buttons.length > 0 && (
                          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                            {buttons.map((btn) => (
                              <a
                                key={`${match.id}-${btn.name}`}
                                href={btn.url}
                                target="_blank"
                                rel="noopener noreferrer sponsored"
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition active:scale-[0.98] ${getBroadcasterBtnClass(
                                  btn.brand
                                )}`}
                              >
                                <span>📺 {btn.buttonLabel}</span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        <p className="mt-6 border-t border-white/8 pt-3 text-right text-[11px] leading-relaxed text-slate-500">
          ※配信状況・実況解説は変更される場合があります。一部リンクにはアフィリエイト広告（PR）が含まれます。
        </p>
      </div>
    </section>
  );
}
