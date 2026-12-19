"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ColorPalettePicker } from "@/components/ColorPalettePicker";
import { CalendarTemplateEditor } from "@/components/CalendarTemplateEditor";
import { CountryFlag, type FlagCode } from "@/components/CountryFlag";
import { PwaInstallHintCard } from "@/components/PwaInstallHintCard";
import {
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TITLE_TEMPLATE,
  normalizeReminderMinutes,
  type ReminderMinutes,
} from "@/lib/calendar-template";
import { getCalendarColorById } from "@/lib/constants";
import {
  JAPANESE_PLAYERS_2026_27,
  MASTER_CLUBS,
  PLAYER_LEAGUE_TABS,
  SAMURAI_BLUE_TEAM,
  getClubShortCode,
  isSamuraiBlueTeamId,
  matchesSearchQuery,
  shortenClubName,
  type MasterJapanesePlayer,
  type PlayerLeagueCode,
} from "@/lib/master-data";
import type { BroadcastBrandKey } from "@/lib/broadcast-links";
import type { UpcomingMatchItem } from "@/app/api/football/upcoming/route";
import type {
  FavoritePlayer,
  FavoriteTeam,
  StandingRow,
  SyncResultSummary,
  TeamSearchResult,
} from "@/lib/types";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  Tag,
  Trash2,
  Trophy,
  Tv,
  Users,
  X,
  XCircle,
} from "lucide-react";

type MainTab = "select" | "schedule" | "settings";
type SelectSubTab = "clubs" | "players";
type StandingLeagueCode = "SA" | "PL" | "PD" | "BL1" | "FL1";

interface StandingLeagueTab {
  code: StandingLeagueCode;
  leagueName: string;
  countryJa: string;
  flagCode: FlagCode;
  countryEn: string;
  clSpots: number;
  elSpots: number;
  eclSpots: number;
  relegationStart: number;
}

const STANDING_LEAGUE_TABS: StandingLeagueTab[] = [
  {
    code: "SA",
    leagueName: "Serie A",
    countryJa: "イタリア",
    flagCode: "IT",
    countryEn: "Italy",
    clSpots: 4,
    elSpots: 5,
    eclSpots: 6,
    relegationStart: 18,
  },
  {
    code: "PL",
    leagueName: "Premier League",
    countryJa: "イングランド",
    flagCode: "ENG",
    countryEn: "England",
    clSpots: 4,
    elSpots: 5,
    eclSpots: 6,
    relegationStart: 18,
  },
  {
    code: "PD",
    leagueName: "La Liga",
    countryJa: "スペイン",
    flagCode: "ES",
    countryEn: "Spain",
    clSpots: 4,
    elSpots: 5,
    eclSpots: 6,
    relegationStart: 18,
  },
  {
    code: "BL1",
    leagueName: "Bundesliga",
    countryJa: "ドイツ",
    flagCode: "DE",
    countryEn: "Germany",
    clSpots: 4,
    elSpots: 5,
    eclSpots: 6,
    relegationStart: 16,
  },
  {
    code: "FL1",
    leagueName: "Ligue 1",
    countryJa: "フランス",
    flagCode: "FR",
    countryEn: "France",
    clSpots: 4,
    elSpots: 5,
    eclSpots: 6,
    relegationStart: 16,
  },
];

interface InitialDashboardSettings {
  userId: string;
  email: string | null;
  googleCalendarId: string | null;
  hasGoogleRefreshToken: boolean;
  favoriteTeams: FavoriteTeam[];
  favoritePlayers: FavoritePlayer[];
  showTitleTags: boolean;
  titleTemplate: string;
  descriptionTemplate: string;
  reminderMinutes: ReminderMinutes;
  lastSyncedAt: string | null;
  season: number;
}

interface DashboardClientProps {
  initialSettings: InitialDashboardSettings;
}

type AutoSaveStatus = "idle" | "saving" | "saved" | "error";

function formatDateTimeJst(iso: string | null): string {
  if (!iso) return "未同期";
  try {
    return new Intl.DateTimeFormat("ja-JP", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatMatchKickoffJst(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ja-JP", {
      timeZone: "Asia/Tokyo",
      month: "numeric",
      day: "numeric",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function ClubCrest({
  src,
  alt,
  sizeClass = "h-5 w-5",
}: {
  src?: string;
  alt: string;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-md bg-slate-200/90 text-slate-800 ring-1 ring-white/30 shadow-xs ${sizeClass}`}
      >
        <Shield className="h-3.5 w-3.5" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-slate-200/90 p-[2px] ring-1 ring-white/30 shadow-[0_1px_3px_rgba(0,0,0,0.45)] ${sizeClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}

function isClubIdSelected(
  favoriteTeams: FavoriteTeam[],
  teamId: number,
  shortName: string,
  fullName?: string
): boolean {
  const lowerShort = shortName.toLowerCase();
  const lowerFull = (fullName ?? "").toLowerCase();
  return favoriteTeams.some((t) => {
    const tLower = t.name.toLowerCase();
    const tShort = shortenClubName(t.name).toLowerCase();
    return (
      t.footballDataId === teamId ||
      t.id === teamId ||
      tLower === lowerShort ||
      tShort === lowerShort ||
      (lowerFull !== "" && tLower === lowerFull)
    );
  });
}

function isMasterPlayerSelected(
  favoritePlayers: FavoritePlayer[],
  player: MasterJapanesePlayer
): boolean {
  return favoritePlayers.some(
    (p) =>
      p.id === player.id ||
      p.name === player.name ||
      (p.enName && p.enName.toLowerCase() === player.enName.toLowerCase())
  );
}

function getBroadcastButtonStyle(
  brand: BroadcastBrandKey,
  isPrimary?: boolean
): string {
  if (isPrimary) {
    return "border-emerald-400/45 bg-emerald-500/18 text-emerald-200 hover:bg-emerald-500/28";
  }
  switch (brand) {
    case "unext":
      return "border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25";
    case "wowow":
      return "border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25";
    case "lemino":
      return "border-lime-400/40 bg-lime-500/15 text-lime-200 hover:bg-lime-500/25";
    case "dazn":
      return "border-amber-400/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25";
    case "dazn_pass":
      return "border-orange-400/40 bg-orange-500/15 text-orange-200 hover:bg-orange-500/25";
    case "gaora":
      return "border-rose-400/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25";
    case "abema":
      return "border-teal-400/40 bg-teal-500/15 text-teal-200 hover:bg-teal-500/25";
    default:
      return "border-white/15 bg-slate-800/80 text-slate-200 hover:bg-slate-800";
  }
}

function getPositionBadgeStyle(
  position: number,
  tab: StandingLeagueTab
): { className: string; title: string } {
  if (position <= tab.clSpots) {
    return {
      className:
        "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40",
      title: "UEFA Champions League 圏",
    };
  }
  if (position <= tab.elSpots) {
    return {
      className: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
      title: "UEFA Europa League 圏",
    };
  }
  if (position <= tab.eclSpots) {
    return {
      className: "bg-sky-500/20 text-sky-300 border border-sky-500/40",
      title: "UEFA Conference League 圏",
    };
  }
  if (position >= tab.relegationStart) {
    return {
      className: "bg-rose-500/20 text-rose-300 border border-rose-500/40",
      title: "降格圏 / 入替戦圏",
    };
  }
  return {
    className: "bg-white/5 text-slate-300 border border-white/10",
    title: `${position}位`,
  };
}

export function DashboardClient({ initialSettings }: DashboardClientProps) {
  // 初期選択タブは常に「クラブ・選手」（左端のメインタブ）
  const [activeTab, setActiveTab] = useState<MainTab>("select");
  const [selectSubTab, setSelectSubTab] = useState<SelectSubTab>("clubs");

  // ユーザー設定状態
  const [favoriteTeams, setFavoriteTeams] = useState<FavoriteTeam[]>(
    initialSettings.favoriteTeams
  );
  const [favoritePlayers, setFavoritePlayers] = useState<FavoritePlayer[]>(
    initialSettings.favoritePlayers
  );
  const [showTitleTags, setShowTitleTags] = useState<boolean>(
    initialSettings.showTitleTags
  );
  const [titleTemplate, setTitleTemplate] = useState<string>(
    initialSettings.titleTemplate
  );
  const [descriptionTemplate, setDescriptionTemplate] = useState<string>(
    initialSettings.descriptionTemplate
  );
  const [reminderMinutes, setReminderMinutes] = useState<ReminderMinutes>(
    initialSettings.reminderMinutes
  );
  const templateDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    initialSettings.lastSyncedAt
  );
  const [calendarId, setCalendarId] = useState<string | null>(
    initialSettings.googleCalendarId
  );

  // 自動保存＆未同期変更フラグ
  const [saveStatus, setSaveStatus] = useState<AutoSaveStatus>("saved");
  const [saveErrorText, setSaveErrorText] = useState<string | null>(null);
  const [hasUnsyncedChanges, setHasUnsyncedChanges] = useState<boolean>(false);
  const saveSeqRef = useRef(0);

  // ホームタブ用：直近試合＆最新結果
  const [upcomingMatches, setUpcomingMatches] = useState<UpcomingMatchItem[]>(
    []
  );
  const [recentMatches, setRecentMatches] = useState<UpcomingMatchItem[]>([]);
  const [upcomingLoadedKey, setUpcomingLoadedKey] = useState<string | null>(
    null
  );
  const [upcomingError, setUpcomingError] = useState<string | null>(null);
  const [upcomingReloadCounter, setUpcomingReloadCounter] = useState(0);

  // 推しクラブ順位表＆検索状態
  const [selectedLeagueTab, setSelectedLeagueTab] =
    useState<StandingLeagueCode>("SA");
  const [standingsByLeague, setStandingsByLeague] = useState<
    Partial<Record<StandingLeagueCode, StandingRow[]>>
  >({});
  const [standingsErrorByLeague, setStandingsErrorByLeague] = useState<
    Partial<Record<StandingLeagueCode, string>>
  >({});
  const [standingsReloadKey, setStandingsReloadKey] = useState(0);

  const [teamQuery, setTeamQuery] = useState("");
  const [apiTeamResults, setApiTeamResults] = useState<TeamSearchResult[]>([]);
  const [searchingApiTeams, setSearchingApiTeams] = useState(false);
  const [teamSearchError, setTeamSearchError] = useState<string | null>(null);

  // 日本人選手UI状態
  const [selectedPlayerLeague, setSelectedPlayerLeague] =
    useState<PlayerLeagueCode>("PL");
  const [playerQuery, setPlayerQuery] = useState("");

  // 同期状態
  const [syncing, setSyncing] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error" | "info";
    title: string;
    detail?: string;
  } | null>(null);

  const activeStandingTab =
    STANDING_LEAGUE_TABS.find((t) => t.code === selectedLeagueTab) ??
    STANDING_LEAGUE_TABS[0];

  const totalSelectedCount = favoriteTeams.length + favoritePlayers.length;

  // ホームタブ表示時に直近の試合予定＆結果を取得
  const selectionSignature = useMemo(() => {
    const tIds = favoriteTeams.map((t) => t.footballDataId ?? t.id).join(",");
    const pIds = favoritePlayers.map((p) => p.id).join(",");
    return `${tIds}|${pIds}|${upcomingReloadCounter}`;
  }, [favoriteTeams, favoritePlayers, upcomingReloadCounter]);

  useEffect(() => {
    if (activeTab !== "schedule") return;
    if (totalSelectedCount === 0) return;
    if (upcomingLoadedKey === selectionSignature) return;

    let cancelled = false;
    const fetchUpcoming = async () => {
      try {
        const res = await fetch("/api/football/upcoming");
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "試合情報の取得に失敗しました。");
        }
        if (!cancelled) {
          setUpcomingMatches((data.upcoming ?? []) as UpcomingMatchItem[]);
          setRecentMatches((data.recent ?? []) as UpcomingMatchItem[]);
          setUpcomingError(null);
          setUpcomingLoadedKey(selectionSignature);
        }
      } catch (err) {
        if (!cancelled) {
          setUpcomingError(
            err instanceof Error
              ? err.message
              : "直近の試合データの読み込みに失敗しました。"
          );
          setUpcomingLoadedKey(selectionSignature);
        }
      }
    };

    void fetchUpcoming();
    return () => {
      cancelled = true;
    };
  }, [activeTab, totalSelectedCount, selectionSignature, upcomingLoadedKey]);

  const loadingUpcoming =
    activeTab === "schedule" &&
    totalSelectedCount > 0 &&
    upcomingLoadedKey !== selectionSignature;

  // 選択中リーグの順位表を取得（取得済みリーグはメモリキャッシュ利用）
  useEffect(() => {
    if (activeTab !== "select") return;
    if (standingsByLeague[selectedLeagueTab]) return;

    let cancelled = false;
    const fetchStandings = async () => {
      try {
        const res = await fetch(
          `/api/football/standings?league=${selectedLeagueTab}`
        );
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "順位表の取得に失敗しました。");
        }
        if (!cancelled) {
          setStandingsByLeague((prev) => ({
            ...prev,
            [selectedLeagueTab]: (data.table ?? []) as StandingRow[],
          }));
          setStandingsErrorByLeague((prev) => {
            if (!prev[selectedLeagueTab]) return prev;
            const copy = { ...prev };
            delete copy[selectedLeagueTab];
            return copy;
          });
        }
      } catch (err) {
        if (!cancelled) {
          setStandingsErrorByLeague((prev) => ({
            ...prev,
            [selectedLeagueTab]:
              err instanceof Error
                ? err.message
                : "順位表データの読み込みに失敗しました。",
          }));
        }
      }
    };

    void fetchStandings();
    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedLeagueTab, standingsByLeague, standingsReloadKey]);

  const currentStandings = standingsByLeague[selectedLeagueTab] ?? [];
  const standingsError = standingsErrorByLeague[selectedLeagueTab] ?? null;
  const loadingStandings =
    !standingsByLeague[selectedLeagueTab] && !standingsError;

  // クラブ検索時の横断絞り込み候補
  const filteredSearchClubs = useMemo(() => {
    const q = teamQuery.trim();
    if (!q) return [];

    type SearchClubCandidate = {
      teamId: number;
      shortName: string;
      teamName: string;
      jaName?: string;
      kana?: string;
      shortCode: string;
      crest: string;
      countryEn: string;
      position?: number;
      points?: number;
    };

    const map = new Map<number, SearchClubCandidate>();

    for (const tab of STANDING_LEAGUE_TABS) {
      const rows = standingsByLeague[tab.code];
      if (!rows) continue;
      for (const row of rows) {
        map.set(row.teamId, {
          teamId: row.teamId,
          shortName: row.shortName,
          teamName: row.teamName,
          jaName: row.jaName,
          kana: row.kana,
          shortCode: row.shortCode,
          crest: row.crest,
          countryEn: tab.countryEn,
          position: row.position,
          points: row.points,
        });
      }
    }

    for (const mc of MASTER_CLUBS) {
      if (!map.has(mc.footballDataId)) {
        map.set(mc.footballDataId, {
          teamId: mc.footballDataId,
          shortName: mc.shortName,
          teamName: mc.enName,
          jaName: mc.jaName,
          kana: mc.kana,
          shortCode: mc.shortCode,
          crest: mc.logo,
          countryEn: mc.countryEn,
        });
      }
    }

    return Array.from(map.values()).filter((c) =>
      matchesSearchQuery(q, [
        c.jaName,
        c.kana,
        c.shortName,
        c.teamName,
        c.shortCode,
        c.countryEn,
      ])
    );
  }, [teamQuery, standingsByLeague]);

  // リーグ別日本人選手（または検索フィルタ結果）
  const filteredPlayers = useMemo(() => {
    const q = playerQuery.trim();
    if (!q) {
      return JAPANESE_PLAYERS_2026_27.filter(
        (p) => p.league === selectedPlayerLeague
      );
    }
    return JAPANESE_PLAYERS_2026_27.filter((p) =>
      matchesSearchQuery(q, [
        p.name,
        p.kana,
        p.enName,
        p.teamName,
        p.teamJaName,
        p.teamKana,
      ])
    );
  }, [playerQuery, selectedPlayerLeague]);

  const leagueCounts = useMemo(() => {
    const counts: Record<PlayerLeagueCode, number> = {
      PL: 0,
      PD: 0,
      SA: 0,
      BL1: 0,
      FL1: 0,
    };
    for (const p of JAPANESE_PLAYERS_2026_27) {
      counts[p.league] += 1;
    }
    return counts;
  }, []);

  // 自動保存（即時 upsert）
  const persistSettings = async (
    nextTeams: FavoriteTeam[],
    nextPlayers: FavoritePlayer[],
    nextShowTitleTags: boolean = showTitleTags,
    nextTitleTemplate: string = titleTemplate,
    nextDescriptionTemplate: string = descriptionTemplate,
    nextReminderMinutes: ReminderMinutes = reminderMinutes
  ) => {
    const seq = ++saveSeqRef.current;
    setSaveStatus("saving");
    setSaveErrorText(null);
    setHasUnsyncedChanges(true);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          favorite_teams: nextTeams,
          favorite_players: nextPlayers,
          show_title_tags: nextShowTitleTags,
          title_template: nextTitleTemplate,
          description_template: nextDescriptionTemplate,
          reminder_minutes: nextReminderMinutes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "自動保存に失敗しました。");
      }
      if (seq === saveSeqRef.current) {
        setSaveStatus("saved");
      }
    } catch (err) {
      if (seq === saveSeqRef.current) {
        setSaveStatus("error");
        setSaveErrorText(
          err instanceof Error ? err.message : "自動保存に失敗しました。"
        );
      }
    }
  };

  // 順位表・検索候補からのクラブ追加・解除トグル
  const toggleClubFromCandidate = (candidate: {
    teamId: number;
    shortName: string;
    teamName: string;
    jaName?: string;
    shortCode: string;
    crest: string;
    countryEn: string;
  }) => {
    const exists = isClubIdSelected(
      favoriteTeams,
      candidate.teamId,
      candidate.shortName,
      candidate.teamName
    );
    let nextTeams: FavoriteTeam[];

    if (exists) {
      const lowerShort = candidate.shortName.toLowerCase();
      const lowerFull = candidate.teamName.toLowerCase();
      nextTeams = favoriteTeams.filter((t) => {
        const tLower = t.name.toLowerCase();
        const tShort = shortenClubName(t.name).toLowerCase();
        return !(
          t.footballDataId === candidate.teamId ||
          t.id === candidate.teamId ||
          tLower === lowerShort ||
          tShort === lowerShort ||
          tLower === lowerFull
        );
      });
    } else {
      nextTeams = [
        ...favoriteTeams,
        {
          id: candidate.teamId,
          footballDataId: candidate.teamId,
          shortCode: candidate.shortCode,
          name: candidate.shortName,
          jaName: candidate.jaName,
          logo: candidate.crest,
          country: candidate.countryEn,
          colorId: "default",
        },
      ];
    }

    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  const addApiTeam = (team: TeamSearchResult) => {
    const shortName = shortenClubName(team.name);
    if (
      favoriteTeams.some(
        (t) =>
          t.id === team.id ||
          t.name.toLowerCase() === team.name.toLowerCase() ||
          t.name.toLowerCase() === shortName.toLowerCase()
      )
    ) {
      return;
    }
    const nextTeams: FavoriteTeam[] = [
      ...favoriteTeams,
      {
        id: team.id,
        footballDataId: team.footballDataId,
        shortCode: getClubShortCode(team.name, undefined, team.footballDataId),
        name: shortName,
        jaName: team.jaName,
        logo: team.logo,
        country: team.country,
        colorId: "default",
      },
    ];
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  const removeTeam = (teamId: number) => {
    const nextTeams = favoriteTeams.filter((t) => t.id !== teamId);
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  const updateTeamColor = (teamId: number, colorId: string) => {
    const nextTeams = favoriteTeams.map((t) =>
      t.id === teamId ? { ...t, colorId } : t
    );
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  const handleApiSearchTeams = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = teamQuery.trim();
    if (q.length < 2) {
      setTeamSearchError("2文字以上入力してから検索してください。");
      return;
    }

    setSearchingApiTeams(true);
    setTeamSearchError(null);
    try {
      const res = await fetch(
        `/api/football/search?type=team&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "クラブの検索に失敗しました。");
      }
      setApiTeamResults(data.results ?? []);
      if ((data.results ?? []).length === 0) {
        setTeamSearchError(
          "外部データベースで該当するクラブが見つかりませんでした。英語名でもお試しください。"
        );
      }
    } catch (err) {
      setTeamSearchError(
        err instanceof Error ? err.message : "クラブの検索に失敗しました。"
      );
    } finally {
      setSearchingApiTeams(false);
    }
  };

  const toggleMasterPlayer = (player: MasterJapanesePlayer) => {
    const exists = isMasterPlayerSelected(favoritePlayers, player);
    let nextPlayers: FavoritePlayer[];

    if (exists) {
      nextPlayers = favoritePlayers.filter(
        (p) =>
          !(
            p.id === player.id ||
            p.name === player.name ||
            (p.enName &&
              p.enName.toLowerCase() === player.enName.toLowerCase())
          )
      );
    } else {
      nextPlayers = [
        ...favoritePlayers,
        {
          id: player.id,
          name: player.name,
          kana: player.kana,
          enName: player.enName,
          teamId: player.footballDataTeamId,
          footballDataTeamId: player.footballDataTeamId,
          teamName: player.teamName,
          teamLogo: `https://crests.football-data.org/${player.footballDataTeamId}.png`,
          nationality: "Japan",
          colorId: "default",
        },
      ];
    }

    setFavoritePlayers(nextPlayers);
    void persistSettings(favoriteTeams, nextPlayers);
  };

  const removePlayer = (playerId: number) => {
    const nextPlayers = favoritePlayers.filter((p) => p.id !== playerId);
    setFavoritePlayers(nextPlayers);
    void persistSettings(favoriteTeams, nextPlayers);
  };

  const updatePlayerColor = (playerId: number, colorId: string) => {
    const nextPlayers = favoritePlayers.map((p) =>
      p.id === playerId ? { ...p, colorId } : p
    );
    setFavoritePlayers(nextPlayers);
    void persistSettings(favoriteTeams, nextPlayers);
  };

  // 日本代表（SAMURAI BLUE）の選択状態＆ワンタップ切替
  const isSamuraiBlueSelected = useMemo(
    () =>
      favoriteTeams.some((t) =>
        isSamuraiBlueTeamId(t.footballDataId ?? t.id, null, t.name)
      ),
    [favoriteTeams]
  );

  const toggleSamuraiBlue = () => {
    let nextTeams: FavoriteTeam[];
    if (isSamuraiBlueSelected) {
      nextTeams = favoriteTeams.filter(
        (t) => !isSamuraiBlueTeamId(t.footballDataId ?? t.id, null, t.name)
      );
    } else {
      nextTeams = [
        ...favoriteTeams,
        {
          id: SAMURAI_BLUE_TEAM.id,
          footballDataId: SAMURAI_BLUE_TEAM.footballDataId,
          shortCode: SAMURAI_BLUE_TEAM.shortCode,
          name: SAMURAI_BLUE_TEAM.name,
          jaName: SAMURAI_BLUE_TEAM.jaName,
          logo: SAMURAI_BLUE_TEAM.logo,
          country: SAMURAI_BLUE_TEAM.country,
          colorId: "default",
        },
      ];
    }
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  // キックオフ前通知（リマインダー）変更
  const handleChangeReminderMinutes = (rawValue: string) => {
    const next = normalizeReminderMinutes(rawValue === "" ? null : Number(rawValue));
    setReminderMinutes(next);
    void persistSettings(
      favoriteTeams,
      favoritePlayers,
      showTitleTags,
      titleTemplate,
      descriptionTemplate,
      next
    );
  };

  const handleToggleTitleTags = () => {
    const next = !showTitleTags;
    setShowTitleTags(next);
    void persistSettings(
      favoriteTeams,
      favoritePlayers,
      next,
      titleTemplate,
      descriptionTemplate
    );
  };

  const scheduleTemplateSave = (nextTitle: string, nextDesc: string) => {
    if (templateDebounceRef.current) {
      clearTimeout(templateDebounceRef.current);
    }
    setSaveStatus("saving");
    setHasUnsyncedChanges(true);
    templateDebounceRef.current = setTimeout(() => {
      void persistSettings(
        favoriteTeams,
        favoritePlayers,
        showTitleTags,
        nextTitle,
        nextDesc
      );
    }, 450);
  };

  const handleChangeTitleTemplate = (value: string) => {
    setTitleTemplate(value);
    scheduleTemplateSave(value, descriptionTemplate);
  };

  const handleChangeDescriptionTemplate = (value: string) => {
    setDescriptionTemplate(value);
    scheduleTemplateSave(titleTemplate, value);
  };

  const handleResetTemplate = () => {
    if (templateDebounceRef.current) {
      clearTimeout(templateDebounceRef.current);
    }
    setTitleTemplate(DEFAULT_TITLE_TEMPLATE);
    setDescriptionTemplate(DEFAULT_DESCRIPTION_TEMPLATE);
    void persistSettings(
      favoriteTeams,
      favoritePlayers,
      showTitleTags,
      DEFAULT_TITLE_TEMPLATE,
      DEFAULT_DESCRIPTION_TEMPLATE
    );
  };

  // 今すぐカレンダーに同期
  const handleSyncNow = async () => {
    if (templateDebounceRef.current) {
      clearTimeout(templateDebounceRef.current);
    }
    setSyncing(true);
    setStatusBanner({
      type: "info",
      title: "Googleカレンダーへ同期中...",
      detail:
        "リーグ戦・CL・EL・各国カップ戦の確定試合を取得し、チェック解除された予定の差分削除と同期を実行しています。",
    });

    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          favorite_teams: favoriteTeams,
          favorite_players: favoritePlayers,
          show_title_tags: showTitleTags,
          title_template: titleTemplate,
          description_template: descriptionTemplate,
          reminder_minutes: reminderMinutes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "同期に失敗しました。");
      }

      const summary = data as SyncResultSummary;
      setSaveStatus("saved");
      setHasUnsyncedChanges(false);
      setLastSyncedAt(summary.syncedAt);
      setCalendarId(summary.calendarId);
      setUpcomingReloadCounter((c) => c + 1);

      const deletedCount = summary.deleted ?? 0;
      const failedText =
        summary.failed > 0 ? ` / ${summary.failed}件失敗` : "";

      setStatusBanner({
        type: "success",
        title: "Googleカレンダーへの同期が完了しました！",
        detail:
          summary.message ??
          `${summary.created}件追加 / ${summary.updated}件更新 / ${deletedCount}件削除${failedText}（確定済み対象: 全${summary.totalFixtures}試合）`,
      });
    } catch (err) {
      setStatusBanner({
        type: "error",
        title: "カレンダー同期でエラーが発生しました",
        detail:
          err instanceof Error
            ? err.message
            : "Googleカレンダー同期中に問題が発生しました。",
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleReconnectGoogle = async () => {
    setReconnecting(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        scopes: "https://www.googleapis.com/auth/calendar",
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  const getPlayerLeagueMeta = (code: PlayerLeagueCode) => {
    return PLAYER_LEAGUE_TABS.find((t) => t.code === code);
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-transparent text-slate-100 pb-44 sm:pb-40">
      {/* ===== 固定トップヘッダー（ノッチ・セーフエリア対応） ===== */}
      <header className="sticky top-0 z-30 w-full max-w-full overflow-hidden border-b border-[#2E2E32] bg-[#111113]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl min-w-0 items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex shrink-0 items-baseline gap-1.5 whitespace-nowrap"
            >
              <span className="text-base font-extrabold tracking-tight text-[#F4F4F5] sm:text-lg">
                Calcio<span className="font-light text-[#A1A1AA]">Note</span>
              </span>
              <span className="hidden rounded bg-[#27272A] px-1.5 py-0.5 font-mono text-[10px] text-[#D4D4D8] sm:inline-block">
                Sync {initialSettings.season}/
                {String(initialSettings.season + 1).slice(-2)}
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              <Link
                href="/news"
                className="rounded-md px-2.5 py-1 text-xs font-semibold text-[#A1A1AA] transition-colors hover:bg-[#1A1A1D] hover:text-[#F4F4F5]"
              >
                ニュース
              </Link>
              <Link
                href="/schedule"
                className="rounded-md px-2.5 py-1 text-xs font-semibold text-[#A1A1AA] transition-colors hover:bg-[#1A1A1D] hover:text-[#F4F4F5]"
              >
                試合日程
              </Link>
              <Link
                href="/sync"
                className="rounded-md px-2.5 py-1 text-xs font-semibold text-[#A1A1AA] transition-colors hover:bg-[#1A1A1D] hover:text-[#F4F4F5]"
              >
                同期ガイド
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* 自動保存ステータス */}
            {saveStatus === "saving" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2E2E32] bg-[#27272A] px-2.5 py-1 text-[11px] font-medium text-[#D4D4D8]">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>保存中</span>
              </span>
            )}
            {saveStatus === "saved" && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2E2E32] bg-[#1A1A1D] px-2.5 py-1 text-[11px] font-medium text-[#F4F4F5]">
                保存済み ✓
              </span>
            )}
            {saveStatus === "error" && (
              <span
                title={saveErrorText ?? undefined}
                className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-300"
              >
                <XCircle className="h-3 w-3" />
                保存失敗
              </span>
            )}

            {initialSettings.email && (
              <span className="hidden rounded-full border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1 text-xs text-[#D4D4D8] md:inline-block">
                {initialSettings.email}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ===== 画面上部の選択中バッジ（チップ）常時表示バー（横スクロール内側完結） ===== */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 w-full max-w-full overflow-hidden border-b border-[#2E2E32] bg-[#111113]/92 backdrop-blur-sm">
        <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-2.5 sm:px-6">
          <div className="flex w-full min-w-0 items-center gap-2">
            <span className="shrink-0 text-[11px] font-bold text-slate-400">
              選択中
              <span className="ml-1 rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                {totalSelectedCount}
              </span>
            </span>

            {totalSelectedCount === 0 ? (
              <button
                type="button"
                onClick={() => setActiveTab("select")}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/20 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>クラブや選手を追加する</span>
              </button>
            ) : (
              <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto sm:flex-wrap">
                {favoriteTeams.map((team) => {
                  const isDefault = !team.colorId || team.colorId === "default";
                  const dotHex = isDefault
                    ? "#10b981"
                    : getCalendarColorById(team.colorId).hex;
                  return (
                    <span
                      key={`chip-team-${team.id}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-slate-900/85 py-1 pl-2 pr-1 text-[11px] font-semibold text-slate-100 shadow-sm"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotHex }}
                      />
                      <ClubCrest
                        src={team.logo}
                        alt={team.name}
                        sizeClass="h-4 w-4"
                      />
                      <span className="max-w-[110px] truncate">
                        {team.jaName || team.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeTeam(team.id)}
                        aria-label={`${team.jaName || team.name}の選択を解除`}
                        className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-rose-500/80 hover:text-white cursor-pointer"
                      >
                        <X className="h-2.5 w-2.5 stroke-[2.6]" />
                      </button>
                    </span>
                  );
                })}

                {favoritePlayers.map((player) => {
                  const isDefault =
                    !player.colorId || player.colorId === "default";
                  const dotHex = isDefault
                    ? "#38bdf8"
                    : getCalendarColorById(player.colorId).hex;
                  return (
                    <span
                      key={`chip-player-${player.id}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sky-500/30 bg-slate-900/85 py-1 pl-2 pr-1 text-[11px] font-semibold text-slate-100 shadow-sm"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotHex }}
                      />
                      <ClubCrest
                        src={
                          player.teamLogo ||
                          (player.footballDataTeamId
                            ? `https://crests.football-data.org/${player.footballDataTeamId}.png`
                            : undefined)
                        }
                        alt={player.teamName}
                        sizeClass="h-4 w-4"
                      />
                      <span className="max-w-[100px] truncate">
                        {player.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePlayer(player.id)}
                        aria-label={`${player.name}の選択を解除`}
                        className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-rose-500/80 hover:text-white cursor-pointer"
                      >
                        <X className="h-2.5 w-2.5 stroke-[2.6]" />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== メインコンテンツ ===== */}
      <main className="relative z-10 mx-auto w-full max-w-6xl min-w-0 overflow-x-hidden px-4 py-5 sm:px-6 sm:py-7">
        {/* リフレッシュトークン未連携警告 */}
        {!initialSettings.hasGoogleRefreshToken && (
          <div className="mb-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-950/80 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-bold text-amber-200">
                  Googleカレンダーの自動同期トークンが未連携です
                </p>
                <p className="mt-0.5 text-xs text-amber-200/80">
                  自動同期と即時カレンダー同期を有効にするため、Googleカレンダーの権限許可を行ってください。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReconnectGoogle}
              disabled={reconnecting}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
            >
              {reconnecting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>Googleカレンダーを再連携</span>
            </button>
          </div>
        )}

        {/* 同期ステータス・結果バナー */}
        {statusBanner && (
          <div
            className={`mb-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
              statusBanner.type === "success"
                ? "border-emerald-500/40 bg-emerald-950/85 text-emerald-100"
                : statusBanner.type === "error"
                ? "border-rose-500/40 bg-rose-950/85 text-rose-100"
                : "border-sky-500/40 bg-sky-950/85 text-sky-100"
            }`}
          >
            <div className="flex items-start gap-3">
              {statusBanner.type === "success" ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              ) : statusBanner.type === "error" ? (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              ) : (
                <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-sky-400" />
              )}
              <div className="space-y-0.5">
                <p className="font-bold">{statusBanner.title}</p>
                {statusBanner.detail && (
                  <p className="text-xs opacity-90">{statusBanner.detail}</p>
                )}
              </div>
            </div>
            {statusBanner.type !== "info" && (
              <button
                type="button"
                onClick={() => setStatusBanner(null)}
                aria-label="通知を閉じる"
                className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 2: 試合日程（同期状況・直近の試合予定・最新結果）
        ============================================================ */}
        {activeTab === "schedule" && (
          <div className="space-y-6 w-full min-w-0">
            {/* 同期ステータス概要カード */}
            <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-2xl shadow-black/40 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                      試合日程・結果
                    </h1>
                    {hasUnsyncedChanges && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/45 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                        未同期の変更あり
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-emerald-400" />
                      最終同期: {formatDateTimeJst(lastSyncedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                      自動同期: 毎日 7:00・20:00 (JST)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {calendarId && (
                    <a
                      href="https://calendar.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:border-emerald-400/50 hover:bg-slate-900"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Googleカレンダー</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab("select")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/30 hover:bg-slate-900 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-emerald-400" />
                    <span>クラブ・選手を追加</span>
                  </button>
                </div>
              </div>

              {/* ミニ統計タイル */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectSubTab("clubs");
                    setActiveTab("select");
                  }}
                  className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-left transition hover:border-emerald-400/40 cursor-pointer"
                >
                  <p className="text-[11px] text-slate-400">推しクラブ</p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-emerald-300">
                    {favoriteTeams.length}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectSubTab("players");
                    setActiveTab("select");
                  }}
                  className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-left transition hover:border-sky-400/40 cursor-pointer"
                >
                  <p className="text-[11px] text-slate-400">日本人選手</p>
                  <p className="mt-0.5 font-mono text-xl font-bold text-sky-300">
                    {favoritePlayers.length}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-left transition hover:border-teal-400/40 cursor-pointer"
                >
                  <p className="text-[11px] text-slate-400">文言設定</p>
                  <p className="mt-1 text-xs font-bold text-slate-200">
                    {titleTemplate !== DEFAULT_TITLE_TEMPLATE ||
                    descriptionTemplate !== DEFAULT_DESCRIPTION_TEMPLATE
                      ? "カスタム中"
                      : "初期設定"}
                  </p>
                </button>
              </div>
            </section>

            {/* 直近の試合予定 & 最新結果 */}
            {totalSelectedCount === 0 ? (
              <section className="rounded-2xl border border-dashed border-white/15 bg-slate-900/85 p-8 text-center">
                <Trophy className="mx-auto h-10 w-10 text-emerald-400/80" />
                <h2 className="mt-3 text-base font-bold text-white">
                  まずは推しクラブ・日本人選手を選びましょう
                </h2>
                <p className="mt-1.5 text-xs text-slate-400">
                  選んだクラブや選手のリーグ戦・CL・EL・各国カップ戦が自動でカレンダーに同期されます。
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("select")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:brightness-110 cursor-pointer"
                >
                  <span>クラブ・選手を選ぶ</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </section>
            ) : (
              <div className="grid gap-6 lg:grid-cols-12">
                {/* 今後の直近試合 */}
                <section className="rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-xl lg:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-emerald-400" />
                      <h2 className="text-base font-bold text-white">
                        直近の試合予定
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUpcomingReloadCounter((c) => c + 1)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 transition hover:bg-white/5 hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      更新
                    </button>
                  </div>

                  {loadingUpcoming ? (
                    <div className="space-y-2.5">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-20 animate-pulse rounded-xl bg-slate-950/60"
                        />
                      ))}
                    </div>
                  ) : upcomingError ? (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                      {upcomingError}
                    </p>
                  ) : upcomingMatches.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 p-6 text-center text-xs text-slate-400">
                      現在、日時が確定している今後の試合はありません。公式発表で日時が確定次第、自動同期されます。
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {upcomingMatches.map((m) => {
                        const accentHex =
                          !m.colorId || m.colorId === "default"
                            ? "#10b981"
                            : getCalendarColorById(m.colorId).hex;
                        return (
                          <div
                            key={m.id}
                            className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/70 p-3.5 transition hover:border-white/20"
                          >
                            <div
                              className="absolute inset-y-0 left-0 w-1"
                              style={{ backgroundColor: accentHex }}
                            />
                            <div className="pl-2">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="font-mono font-semibold text-emerald-300">
                                  {formatMatchKickoffJst(m.date)}
                                </span>
                                <div className="flex flex-wrap items-center gap-1">
                                  {m.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-200"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="mt-2 flex items-center justify-between gap-2">
                                <div className="flex min-w-0 flex-1 items-center gap-1.5">
                                  <ClubCrest
                                    src={m.homeLogo}
                                    alt={m.homeName}
                                    sizeClass="h-5 w-5"
                                  />
                                  <span className="truncate text-sm font-bold text-white">
                                    {m.homeName}
                                  </span>
                                </div>
                                <span className="shrink-0 font-mono text-xs font-semibold text-slate-500">
                                  vs
                                </span>
                                <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
                                  <span className="truncate text-right text-sm font-bold text-white">
                                    {m.awayName}
                                  </span>
                                  <ClubCrest
                                    src={m.awayLogo}
                                    alt={m.awayName}
                                    sizeClass="h-5 w-5"
                                  />
                                </div>
                              </div>

                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2 text-[11px] text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="font-medium text-slate-300">
                                    {m.competition}
                                    {m.round ? ` ${m.round}` : ""}
                                  </span>
                                  <span className="text-slate-600">•</span>
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <Tv className="h-3 w-3 text-slate-500" />
                                    {m.broadcast}
                                  </span>
                                </span>

                                {m.broadcastLinks &&
                                  m.broadcastLinks.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {m.broadcastLinks.map((link) => (
                                        <a
                                          key={`${m.id}-${link.label}`}
                                          href={link.url}
                                          target="_blank"
                                          rel="noopener noreferrer sponsored"
                                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${getBroadcastButtonStyle(
                                            link.brand,
                                            link.isPrimary
                                          )}`}
                                        >
                                          <span>📺 {link.buttonText}</span>
                                          <ExternalLink className="h-2.5 w-2.5" />
                                        </a>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* 直近の試合結果 */}
                <section className="rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-xl lg:col-span-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    <h2 className="text-base font-bold text-white">
                      直近の試合結果
                    </h2>
                  </div>

                  {loadingUpcoming ? (
                    <div className="space-y-2.5">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-16 animate-pulse rounded-xl bg-slate-950/60"
                        />
                      ))}
                    </div>
                  ) : recentMatches.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 p-6 text-center text-xs text-slate-400">
                      直近の終了済み試合はまだありません。
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {recentMatches.map((m) => (
                        <div
                          key={m.id}
                          className="rounded-xl border border-white/10 bg-slate-950/65 p-3"
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span>
                              {m.competition}
                              {m.round ? ` ${m.round}` : ""}
                            </span>
                            <span className="font-mono">
                              {formatMatchKickoffJst(m.date)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-2">
                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                              <ClubCrest
                                src={m.homeLogo}
                                alt={m.homeName}
                                sizeClass="h-4 w-4"
                              />
                              <span className="truncate text-xs font-semibold text-slate-100">
                                {m.homeName}
                              </span>
                            </div>
                            <span className="shrink-0 rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs font-extrabold text-emerald-300">
                              {m.homeGoals ?? "-"} - {m.awayGoals ?? "-"}
                            </span>
                            <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
                              <span className="truncate text-right text-xs font-semibold text-slate-100">
                                {m.awayName}
                              </span>
                              <ClubCrest
                                src={m.awayLogo}
                                alt={m.awayName}
                                sizeClass="h-4 w-4"
                              />
                            </div>
                          </div>
                          {m.broadcastLinks && m.broadcastLinks.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5 border-t border-white/5 pt-2">
                              {m.broadcastLinks.map((link) => (
                                <a
                                  key={`${m.id}-recent-${link.label}`}
                                  href={link.url}
                                  target="_blank"
                                  rel="noopener noreferrer sponsored"
                                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition ${getBroadcastButtonStyle(
                                    link.brand,
                                    link.isPrimary
                                  )}`}
                                >
                                  <span>📺 {link.buttonText}</span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* 配信状況・PR注記 */}
            {(upcomingMatches.length > 0 || recentMatches.length > 0) && (
              <p className="px-1 text-center text-[11px] leading-relaxed text-slate-500 sm:text-right">
                ※配信状況は変更される場合があります。一部リンクにはアフィリエイト広告（PR）が含まれます。
              </p>
            )}

            {/* 補足フッター */}
            <section className="rounded-2xl border border-white/10 bg-slate-900/85 p-4 text-xs text-slate-400">
              <p>
                💡 変更内容は自動で保存されます。日時が確定した試合のみが専用カレンダー「PitchSync」へ登録され、未定の日程も確定次第、結果や日程変更とあわせて毎日 7:00・20:00 に自動追加・更新されます。
              </p>
            </section>
          </div>
        )}

        {/* ============================================================
            TAB 1: クラブ・選手選択（初期デフォルトタブ）
        ============================================================ */}
        {activeTab === "select" && (
          <div className="w-full min-w-0">
            {/* 日本代表（SAMURAI BLUE）専用選択カード */}
            <section className="mb-4 w-full min-w-0 overflow-hidden rounded-2xl border border-sky-400/35 bg-gradient-to-r from-[#0a1d3a]/92 via-[#0d274d]/90 to-[#091c2e]/92 p-4 shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-500/15 shadow-inner">
                    <CountryFlag code="JP" size="md" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h2 className="truncate text-sm font-extrabold text-white sm:text-base">
                        日本代表（SAMURAI BLUE）
                      </h2>
                      <span className="shrink-0 rounded bg-sky-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-200">
                        JPN
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-sky-100/80">
                      国際親善試合・W杯予選・公式戦の日程をGoogleカレンダーへ自動同期
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleSamuraiBlue}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isSamuraiBlueSelected
                      ? "bg-sky-400 text-slate-950 shadow-md shadow-sky-500/30 hover:bg-sky-300"
                      : "border border-sky-300/45 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25"
                  }`}
                >
                  {isSamuraiBlueSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      <span>選択中</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      <span>追加</span>
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* スマホ用サブ切替ピル */}
            <div className="mb-4 grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-900/90 p-1.5 lg:hidden">
              <button
                type="button"
                onClick={() => setSelectSubTab("clubs")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                  selectSubTab === "clubs"
                    ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Trophy className="h-4 w-4" />
                <span>推しクラブ</span>
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                  {favoriteTeams.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectSubTab("players")}
                className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition cursor-pointer ${
                  selectSubTab === "players"
                    ? "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/50"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <CountryFlag code="JP" size="xs" />
                <span>日本人選手</span>
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                  {favoritePlayers.length}
                </span>
              </button>
            </div>

            <div className="grid w-full min-w-0 gap-6 lg:grid-cols-2">
              {/* ===== 1. 推しクラブセクション（5大リーグ順位表） ===== */}
              <section
                className={`${
                  selectSubTab === "clubs" ? "flex" : "hidden lg:flex"
                } w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-slate-900/88 p-4 shadow-xl sm:p-6`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <Trophy className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white sm:text-lg">
                        推しクラブ
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        最新順位表または日本語・英語検索からワンクリック追加
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                    {favoriteTeams.length}
                  </span>
                </div>

                {/* クラブ検索フォーム */}
                <form onSubmit={handleApiSearchTeams} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={teamQuery}
                      onChange={(e) => {
                        setTeamQuery(e.target.value);
                        setTeamSearchError(null);
                      }}
                      placeholder="クラブ名検索（例: みらん, Milan, バルサ）"
                      className="w-full rounded-xl border border-white/10 bg-slate-950/90 py-2.5 pl-9 pr-8 text-base text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:text-sm"
                    />
                    {teamQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setTeamQuery("");
                          setApiTeamResults([]);
                          setTeamSearchError(null);
                        }}
                        aria-label="検索をクリア"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={searchingApiTeams || teamQuery.trim().length < 2}
                    title="順位表に無いクラブを外部APIから検索"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
                  >
                    {searchingApiTeams ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Globe className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">他クラブ検索</span>
                  </button>
                </form>

                {/* 5リーグタブ（SVG国旗統一・内側横スクロール） */}
                {!teamQuery.trim() && (
                  <div
                    className="no-scrollbar mt-3.5 flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1 sm:flex-wrap"
                    role="tablist"
                    aria-label="リーグ順位表タブ"
                  >
                    {STANDING_LEAGUE_TABS.map((tab) => {
                      const active = selectedLeagueTab === tab.code;
                      return (
                        <button
                          key={tab.code}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedLeagueTab(tab.code)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-sm"
                              : "border-white/10 bg-slate-950/75 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                        >
                          <CountryFlag code={tab.flagCode} size="xs" />
                          <span>{tab.leagueName}</span>
                          <span className="text-[10px] opacity-75">
                            ({tab.countryJa})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 検索結果 or リアル順位表 */}
                <div className="mt-3">
                  {teamQuery.trim() ? (
                    <>
                      <p className="mb-2 text-xs text-slate-400">
                        クラブ絞り込み結果（{filteredSearchClubs.length}件）
                      </p>
                      {filteredSearchClubs.length > 0 ? (
                        <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
                          {filteredSearchClubs.map((club) => {
                            const selected = isClubIdSelected(
                              favoriteTeams,
                              club.teamId,
                              club.shortName,
                              club.teamName
                            );
                            return (
                              <button
                                key={club.teamId}
                                type="button"
                                onClick={() => toggleClubFromCandidate(club)}
                                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                                  selected
                                    ? "border-emerald-500/60 bg-emerald-500/15 text-white"
                                    : "border-white/10 bg-slate-950/75 text-slate-200 hover:border-emerald-400/40 hover:bg-slate-800/80"
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <ClubCrest
                                    src={club.crest}
                                    alt={club.shortName}
                                    sizeClass="h-5 w-5"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate text-xs font-bold">
                                        {club.shortName}
                                      </span>
                                      <span className="shrink-0 rounded bg-white/10 px-1 py-0.2 font-mono text-[10px] text-emerald-300">
                                        {club.shortCode}
                                      </span>
                                    </div>
                                    {club.jaName && (
                                      <p className="truncate text-[10px] text-slate-400">
                                        {club.jaName}
                                        {club.position != null
                                          ? ` • ${club.position}位 (${club.points}Pts)`
                                          : ""}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                {selected ? (
                                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
                                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                                  </span>
                                ) : (
                                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-white/15 bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-300">
                                    <Plus className="h-3 w-3" />
                                    追加
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-3 text-xs text-slate-400">
                          一致するクラブが見つかりませんでした。右の検索ボタンで外部データベースから検索できます。
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/75">
                      <div className="grid grid-cols-[2.2rem_1fr_2.2rem_2.6rem_3.4rem] items-center gap-1.5 border-b border-white/10 bg-slate-900/90 px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:grid-cols-[2.5rem_1fr_2.8rem_3.2rem_4.4rem] sm:px-3">
                        <span className="text-center">#</span>
                        <span>クラブ</span>
                        <span className="text-right">試</span>
                        <span className="text-right">勝点</span>
                        <span className="text-right">選択</span>
                      </div>

                      {loadingStandings && currentStandings.length === 0 ? (
                        <div className="space-y-1.5 p-2.5">
                          {Array.from({ length: 8 }).map((_, idx) => (
                            <div
                              key={idx}
                              className="h-9 animate-pulse rounded-lg bg-slate-900/80"
                            />
                          ))}
                        </div>
                      ) : standingsError && currentStandings.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center text-xs text-rose-300">
                          <p>{standingsError}</p>
                          <button
                            type="button"
                            onClick={() => {
                              setStandingsErrorByLeague((prev) => {
                                const copy = { ...prev };
                                delete copy[selectedLeagueTab];
                                return copy;
                              });
                              setStandingsByLeague((prev) => {
                                const copy = { ...prev };
                                delete copy[selectedLeagueTab];
                                return copy;
                              });
                              setStandingsReloadKey((k) => k + 1);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            再読み込み
                          </button>
                        </div>
                      ) : (
                        <div className="max-h-[400px] divide-y divide-white/5 overflow-y-auto">
                          {currentStandings.map((row) => {
                            const selected = isClubIdSelected(
                              favoriteTeams,
                              row.teamId,
                              row.shortName,
                              row.teamName
                            );
                            const badge = getPositionBadgeStyle(
                              row.position,
                              activeStandingTab
                            );
                            return (
                              <div
                                key={row.teamId}
                                onClick={() =>
                                  toggleClubFromCandidate({
                                    teamId: row.teamId,
                                    shortName: row.shortName,
                                    teamName: row.teamName,
                                    jaName: row.jaName,
                                    shortCode: row.shortCode,
                                    crest: row.crest,
                                    countryEn: activeStandingTab.countryEn,
                                  })
                                }
                                className={`grid grid-cols-[2.2rem_1fr_2.2rem_2.6rem_3.4rem] items-center gap-1.5 px-2.5 py-2 text-xs transition sm:grid-cols-[2.5rem_1fr_2.8rem_3.2rem_4.4rem] sm:px-3 cursor-pointer ${
                                  selected
                                    ? "bg-emerald-500/12 hover:bg-emerald-500/18"
                                    : "hover:bg-white/[0.04]"
                                }`}
                              >
                                <div className="flex justify-center">
                                  <span
                                    title={badge.title}
                                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold ${badge.className}`}
                                  >
                                    {row.position}
                                  </span>
                                </div>

                                <div className="flex min-w-0 items-center gap-2">
                                  <ClubCrest
                                    src={row.crest}
                                    alt={row.shortName}
                                    sizeClass="h-5 w-5"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="truncate font-semibold text-white">
                                        {row.shortName}
                                      </span>
                                      <span className="hidden shrink-0 rounded bg-white/10 px-1 py-0.2 font-mono text-[9px] text-slate-300 sm:inline-block">
                                        {row.shortCode}
                                      </span>
                                    </div>
                                    {row.jaName && (
                                      <p className="truncate text-[10px] leading-tight text-slate-400">
                                        {row.jaName}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <span className="text-right font-mono text-[11px] text-slate-400">
                                  {row.playedGames}
                                </span>

                                <span className="text-right font-mono text-xs font-bold text-white">
                                  {row.points}
                                </span>

                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    aria-label={
                                      selected
                                        ? `${row.shortName}を解除`
                                        : `${row.shortName}を追加`
                                    }
                                    className={`inline-flex items-center justify-center gap-0.5 rounded-lg px-2 py-1 text-[11px] font-semibold transition cursor-pointer ${
                                      selected
                                        ? "bg-emerald-500 text-slate-950"
                                        : "border border-white/15 bg-slate-900 text-slate-300 hover:border-emerald-400/60 hover:text-white"
                                    }`}
                                  >
                                    {selected ? (
                                      <>
                                        <Check className="h-3 w-3 stroke-[3]" />
                                        <span className="hidden sm:inline">
                                          済
                                        </span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="h-3 w-3" />
                                        <span className="hidden sm:inline">
                                          追加
                                        </span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 bg-slate-900/70 px-3 py-2 text-[10px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          CL圏
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-amber-400" />
                          EL圏
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-sky-400" />
                          ECL圏
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-rose-400" />
                          降格圏
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {teamSearchError && (
                  <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                    {teamSearchError}
                  </p>
                )}

                {apiTeamResults.length > 0 && (
                  <div className="mt-4 rounded-xl border border-emerald-500/25 bg-slate-950/85 p-3">
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                      <span>外部検索結果 ({apiTeamResults.length}件)</span>
                      <button
                        type="button"
                        onClick={() => setApiTeamResults([])}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        閉じる
                      </button>
                    </div>
                    <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                      {apiTeamResults.map((team) => {
                        const shortName = shortenClubName(team.name);
                        const added = favoriteTeams.some(
                          (t) =>
                            t.id === team.id ||
                            t.name.toLowerCase() === team.name.toLowerCase() ||
                            t.name.toLowerCase() === shortName.toLowerCase()
                        );
                        return (
                          <div
                            key={team.id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-slate-900/70 px-3 py-2"
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <ClubCrest
                                src={team.logo}
                                alt={team.name}
                                sizeClass="h-6 w-6"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">
                                  {team.name}
                                </p>
                                <p className="truncate text-[11px] text-slate-400">
                                  {team.country}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={added}
                              onClick={() => addApiTeam(team)}
                              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                added
                                  ? "bg-emerald-500/15 text-emerald-300 cursor-default"
                                  : "bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer"
                              }`}
                            >
                              {added ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  追加済
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  追加
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 登録済みクラブ一覧（カラーカスタマイズ） */}
                {favoriteTeams.length > 0 && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                      登録中のクラブ・カラー設定 ({favoriteTeams.length})
                    </h3>
                    <div className="space-y-2.5">
                      {favoriteTeams.map((team) => {
                        const isDefaultColor =
                          !team.colorId || team.colorId === "default";
                        const accentHex = isDefaultColor
                          ? "#10b981"
                          : getCalendarColorById(team.colorId).hex;
                        return (
                          <div
                            key={team.id}
                            className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/75 p-3.5"
                          >
                            <div
                              className="absolute inset-y-0 left-0 w-1.5"
                              style={{ backgroundColor: accentHex }}
                            />
                            <div className="pl-2">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <ClubCrest
                                    src={team.logo}
                                    alt={team.name}
                                    sizeClass="h-6 w-6"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <p className="truncate text-sm font-bold text-white">
                                        {team.jaName || team.name}
                                      </p>
                                      <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                                        {getClubShortCode(
                                          team.name,
                                          team.shortCode,
                                          team.footballDataId
                                        )}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeTeam(team.id)}
                                  title="クラブを削除"
                                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="mt-2.5 border-t border-white/5 pt-2.5">
                                <ColorPalettePicker
                                  value={team.colorId || "default"}
                                  onChange={(cid) =>
                                    updateTeamColor(team.id, cid)
                                  }
                                  compact
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* ===== 2. 日本人選手（欧州5大リーグ 2026-27）セクション ===== */}
              <section
                className={`${
                  selectSubTab === "players" ? "flex" : "hidden lg:flex"
                } w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-slate-900/88 p-4 shadow-xl sm:p-6`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                        <span>日本人選手（欧州5大リーグ）</span>
                        <CountryFlag code="JP" size="sm" />
                      </h2>
                      <p className="text-[11px] text-slate-400">
                        2026-27シーズン所属クラブの試合を自動同期
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                    {favoritePlayers.length}
                  </span>
                </div>

                {/* 選手検索窓 */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={playerQuery}
                    onChange={(e) => setPlayerQuery(e.target.value)}
                    placeholder="選手名・所属クラブで検索（例: 三笘, みとま, Kubo）"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/90 py-2.5 pl-9 pr-8 text-base text-white placeholder:text-slate-500 focus:border-sky-500/60 focus:outline-none focus:ring-2 focus:ring-sky-500/20 sm:text-sm"
                  />
                  {playerQuery && (
                    <button
                      type="button"
                      onClick={() => setPlayerQuery("")}
                      aria-label="選手検索をクリア"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* リーグ別タブ（SVG国旗統一・内側横スクロール） */}
                {!playerQuery.trim() && (
                  <div
                    className="no-scrollbar mt-3.5 flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1 sm:flex-wrap"
                    role="tablist"
                    aria-label="欧州5大リーグ別日本人選手タブ"
                  >
                    {PLAYER_LEAGUE_TABS.map((tab) => {
                      const active = selectedPlayerLeague === tab.code;
                      return (
                        <button
                          key={tab.code}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedPlayerLeague(tab.code)}
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? "border-sky-400/60 bg-sky-500/20 text-sky-200 shadow-sm"
                              : "border-white/10 bg-slate-950/75 text-slate-400 hover:border-white/20 hover:text-slate-200"
                          }`}
                        >
                          <CountryFlag code={tab.flagCode} size="sm" />
                          <span>{tab.label}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                              active
                                ? "bg-sky-400/25 text-sky-100"
                                : "bg-white/5 text-slate-500"
                            }`}
                          >
                            {leagueCounts[tab.code]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 選手一覧グリッド */}
                <div className="mt-3">
                  {playerQuery.trim() && (
                    <p className="mb-2 text-xs text-slate-400">
                      絞り込み結果（{filteredPlayers.length}名）
                    </p>
                  )}

                  {filteredPlayers.length > 0 ? (
                    <div className="grid max-h-[400px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                      {filteredPlayers.map((player) => {
                        const selected = isMasterPlayerSelected(
                          favoritePlayers,
                          player
                        );
                        return (
                          <button
                            key={player.id}
                            type="button"
                            onClick={() => toggleMasterPlayer(player)}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                              selected
                                ? "border-sky-500/60 bg-sky-500/15 text-white"
                                : "border-white/10 bg-slate-950/75 text-slate-200 hover:border-sky-400/40 hover:bg-slate-800/80"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <ClubCrest
                                src={`https://crests.football-data.org/${player.footballDataTeamId}.png`}
                                alt={player.teamName}
                                sizeClass="h-5 w-5"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold leading-tight">
                                  {player.name}
                                </p>
                                <p className="flex items-center gap-1 truncate text-[10px] text-slate-400">
                                  <span className="truncate">
                                    {player.teamName}
                                  </span>
                                  {playerQuery.trim() &&
                                    (() => {
                                      const meta = getPlayerLeagueMeta(
                                        player.league
                                      );
                                      if (!meta) return null;
                                      return (
                                        <span className="inline-flex shrink-0 items-center gap-1">
                                          <span>•</span>
                                          <CountryFlag
                                            code={meta.flagCode}
                                            size="xs"
                                          />
                                          <span>{meta.label}</span>
                                        </span>
                                      );
                                    })()}
                                </p>
                              </div>
                            </div>
                            {selected ? (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-400 text-slate-950">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            ) : (
                              <Plus className="h-4 w-4 shrink-0 text-slate-500" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/10 bg-slate-950/40 px-4 py-4 text-center text-xs text-slate-400">
                      該当する欧州5大リーグ所属の日本人選手が見つかりませんでした。
                    </div>
                  )}
                </div>

                {/* 登録済み選手一覧（カラーカスタマイズ） */}
                {favoritePlayers.length > 0 && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                      登録中の選手・カラー設定 ({favoritePlayers.length})
                    </h3>
                    <div className="space-y-2.5">
                      {favoritePlayers.map((player) => {
                        const isDefaultColor =
                          !player.colorId || player.colorId === "default";
                        const accentHex = isDefaultColor
                          ? "#38bdf8"
                          : getCalendarColorById(player.colorId).hex;
                        return (
                          <div
                            key={player.id}
                            className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/75 p-3.5"
                          >
                            <div
                              className="absolute inset-y-0 left-0 w-1.5"
                              style={{ backgroundColor: accentHex }}
                            />
                            <div className="pl-2">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <ClubCrest
                                    src={
                                      player.teamLogo ||
                                      (player.footballDataTeamId
                                        ? `https://crests.football-data.org/${player.footballDataTeamId}.png`
                                        : undefined)
                                    }
                                    alt={player.teamName}
                                    sizeClass="h-6 w-6"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-white">
                                      {player.name}
                                    </p>
                                    <p className="truncate text-[11px] text-sky-300">
                                      {player.teamName}
                                    </p>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removePlayer(player.id)}
                                  title="選手を削除"
                                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="mt-2.5 border-t border-white/5 pt-2.5">
                                <ColorPalettePicker
                                  value={player.colorId || "default"}
                                  onChange={(cid) =>
                                    updatePlayerColor(player.id, cid)
                                  }
                                  compact
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 3: 設定（文言カスタム・タグ表示・アカウント）
        ============================================================ */}
        {activeTab === "settings" && (
          <div className="space-y-5">
            {/* タイトルタグ表示ON/OFFトグル */}
            <section className="flex flex-col justify-between gap-3 rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-xl sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Tag className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    タイトルにクラブ略称・選手名タグを付ける（例: [ACM] / [中村敬斗]）
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                    表示例:{" "}
                    {showTitleTags ? (
                      <span className="text-emerald-300">
                        [ACM] Milan vs Parma ／ [ACM / INT] Milan vs Inter
                      </span>
                    ) : (
                      <span className="text-slate-300">
                        Milan vs Parma ／ Milan vs Inter
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={showTitleTags}
                aria-label="タイトルにクラブ略称・選手名タグを付ける"
                onClick={handleToggleTitleTags}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                  showTitleTags ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                    showTitleTags ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </section>

            {/* キックオフ前の通知タイミング（Googleカレンダーリマインダー） */}
            <section className="flex flex-col justify-between gap-3 rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-xl sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <label
                    htmlFor="pitchsync-reminder-select"
                    className="block text-sm font-bold text-white"
                  >
                    キックオフ前の通知タイミング
                  </label>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    深夜キックオフの見逃し防止に、Googleカレンダーの事前ポップアップ通知を自動設定します。
                  </p>
                </div>
              </div>

              <select
                id="pitchsync-reminder-select"
                value={reminderMinutes === null ? "" : String(reminderMinutes)}
                onChange={(e) => handleChangeReminderMinutes(e.target.value)}
                className="w-full shrink-0 rounded-xl border border-white/15 bg-slate-950/95 px-3.5 py-2.5 text-base font-semibold text-white focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 sm:w-44 sm:text-sm cursor-pointer"
              >
                <option value="">通知なし</option>
                <option value="15">15分前</option>
                <option value="30">30分前</option>
                <option value="60">1時間前</option>
              </select>
            </section>

            {/* カレンダー予定の文言カスタマイズ（設定タブでは初期展開） */}
            <CalendarTemplateEditor
              showTitleTags={showTitleTags}
              titleTemplate={titleTemplate}
              descriptionTemplate={descriptionTemplate}
              onChangeTitle={handleChangeTitleTemplate}
              onChangeDescription={handleChangeDescriptionTemplate}
              onResetToDefault={handleResetTemplate}
              defaultOpen
            />

            {/* 自動同期スケジュール＆アカウント設定 */}
            <section className="rounded-2xl border border-white/12 bg-slate-900/88 p-5 shadow-xl">
              <h2 className="text-base font-bold text-white">
                自動同期・アカウント設定
              </h2>
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-slate-200">
                      1日2回の自動同期スケジュール
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      毎朝 7:00（深夜試合のスコア確定後）と毎晩 20:00（当日の試合開始前）に自動同期が実行されます。
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300">
                    07:00 / 20:00 JST
                  </span>
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold text-slate-200">
                      Googleアカウント連携
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      {initialSettings.email ?? "ログイン済み"}
                      {initialSettings.hasGoogleRefreshToken
                        ? " • 自動同期トークン連携済み"
                        : " • トークン未連携"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReconnectGoogle}
                      disabled={reconnecting}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-white cursor-pointer"
                    >
                      {reconnecting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      <span>Google再連携</span>
                    </button>
                    <form action="/auth/signout" method="post">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>ログアウト</span>
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </section>

            {/* フッターリンク（プライバシーポリシー・利用規約） */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-2 text-xs text-slate-400">
              <Link
                href="/privacy"
                className="transition hover:text-emerald-300 hover:underline"
              >
                プライバシーポリシー
              </Link>
              <span className="text-slate-600">•</span>
              <Link
                href="/terms"
                className="transition hover:text-emerald-300 hover:underline"
              >
                利用規約
              </Link>
            </div>
          </div>
        )}

        {/* PWA ホーム画面追加案内カード（閉じるボタンで非表示・PWA起動時は自動非表示） */}
        <PwaInstallHintCard />
      </main>

      {/* ===== フローティング同期ボタン（タブバーのすぐ上・セーフエリア連動） ===== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 px-4 sm:bottom-[calc(5rem+env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-6xl justify-end">
          <div className="pointer-events-auto relative">
            {hasUnsyncedChanges && !syncing && (
              <span className="absolute -top-2.5 right-3 z-10 inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow-md">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-950 animate-ping" />
                未同期
              </span>
            )}
            <button
              type="button"
              onClick={handleSyncNow}
              disabled={syncing}
              className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3.5 text-sm font-extrabold text-slate-950 transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-70 cursor-pointer ${
                hasUnsyncedChanges
                  ? "shadow-[0_0_32px_rgba(16,185,129,0.75)] ring-2 ring-emerald-300/70"
                  : "shadow-[0_10px_30px_-5px_rgba(16,185,129,0.55)]"
              }`}
            >
              {syncing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 stroke-[2.5]" />
              )}
              <span>{syncing ? "同期中..." : "今すぐ同期"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===== 画面下部の固定タブバー（左から：クラブ・選手 / 試合日程 / 設定） ===== */}
      <nav
        aria-label="メインナビゲーション"
        className="fixed inset-x-0 bottom-0 z-40 w-full max-w-full border-t border-white/10 bg-[#060913]/94 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-2xl grid-cols-3 px-2">
          <button
            type="button"
            onClick={() => setActiveTab("select")}
            className={`relative flex flex-col items-center justify-center gap-1 rounded-xl transition cursor-pointer ${
              activeTab === "select"
                ? "text-emerald-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <div className="relative">
              <Trophy
                className={`h-5 w-5 ${
                  activeTab === "select" ? "stroke-[2.4]" : "stroke-[1.8]"
                }`}
              />
              {totalSelectedCount > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 font-mono text-[9px] font-extrabold text-slate-950">
                  {totalSelectedCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-bold">クラブ・選手</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("schedule")}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl transition cursor-pointer ${
              activeTab === "schedule"
                ? "text-emerald-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Calendar
              className={`h-5 w-5 ${
                activeTab === "schedule" ? "stroke-[2.4]" : "stroke-[1.8]"
              }`}
            />
            <span className="text-[11px] font-bold">試合日程</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`flex flex-col items-center justify-center gap-1 rounded-xl transition cursor-pointer ${
              activeTab === "settings"
                ? "text-emerald-400"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Settings
              className={`h-5 w-5 ${
                activeTab === "settings" ? "stroke-[2.4]" : "stroke-[1.8]"
              }`}
            />
            <span className="text-[11px] font-bold">設定</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
