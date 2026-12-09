"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ColorPalettePicker } from "@/components/ColorPalettePicker";
import { CalendarTemplateEditor } from "@/components/CalendarTemplateEditor";
import { CountryFlag, type FlagCode } from "@/components/CountryFlag";
import {
  DEFAULT_DESCRIPTION_TEMPLATE,
  DEFAULT_TITLE_TEMPLATE,
} from "@/lib/calendar-template";
import { getCalendarColorById } from "@/lib/constants";
import {
  JAPANESE_PLAYERS_2026_27,
  MASTER_CLUBS,
  PLAYER_LEAGUE_TABS,
  getClubShortCode,
  matchesSearchQuery,
  shortenClubName,
  type MasterJapanesePlayer,
  type PlayerLeagueCode,
} from "@/lib/master-data";
import type {
  FavoritePlayer,
  FavoriteTeam,
  StandingRow,
  SyncResultSummary,
  TeamSearchResult,
} from "@/lib/types";
import {
  AlertTriangle,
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
  Shield,
  Tag,
  Trash2,
  Trophy,
  Users,
  X,
  XCircle,
} from "lucide-react";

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
        className={`inline-flex shrink-0 items-center justify-center rounded-md bg-white/10 text-emerald-300 ${sizeClass}`}
      >
        <Shield className="h-3.5 w-3.5" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain ${sizeClass}`}
    />
  );
}

/**
 * 登録済みリストに対象の順位表クラブが含まれているか判定
 */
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

/**
 * 登録済みリストに対象の日本人選手が含まれているか判定
 */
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

/**
 * 順位に応じたCL圏・EL圏・ECL圏・降格圏バッジスタイル
 */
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
  const templateDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(
    initialSettings.lastSyncedAt
  );
  const [calendarId, setCalendarId] = useState<string | null>(
    initialSettings.googleCalendarId
  );

  // 自動保存ステータス
  const [saveStatus, setSaveStatus] = useState<AutoSaveStatus>("saved");
  const [saveErrorText, setSaveErrorText] = useState<string | null>(null);
  const saveSeqRef = useRef(0);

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

  // 選択中リーグの順位表を取得（取得済みリーグはクライアントメモリキャッシュを利用）
  useEffect(() => {
    if (standingsByLeague[selectedLeagueTab]) {
      return;
    }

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
  }, [selectedLeagueTab, standingsByLeague, standingsReloadKey]);

  const currentStandings = standingsByLeague[selectedLeagueTab] ?? [];
  const standingsError = standingsErrorByLeague[selectedLeagueTab] ?? null;
  const loadingStandings =
    !standingsByLeague[selectedLeagueTab] && !standingsError;

  // クラブ検索時の横断絞り込み候補（取得済み順位表＋内蔵マスタークラブを重複排除統合）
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
      leagueLabel?: string;
    };

    const map = new Map<number, SearchClubCandidate>();

    // 1. 取得済み順位表の全クラブを追加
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
          leagueLabel: tab.code,
        });
      }
    }

    // 2. 未取得リーグの主要クラブも MASTER_CLUBS から補完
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

  // リーグ別人数マップ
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
    nextDescriptionTemplate: string = descriptionTemplate
  ) => {
    const seq = ++saveSeqRef.current;
    setSaveStatus("saving");
    setSaveErrorText(null);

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

  // 外部API検索からのクラブ追加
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

  // クラブ削除
  const removeTeam = (teamId: number) => {
    const nextTeams = favoriteTeams.filter((t) => t.id !== teamId);
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  // クラブ色変更
  const updateTeamColor = (teamId: number, colorId: string) => {
    const nextTeams = favoriteTeams.map((t) =>
      t.id === teamId ? { ...t, colorId } : t
    );
    setFavoriteTeams(nextTeams);
    void persistSettings(nextTeams, favoritePlayers);
  };

  // 外部APIクラブ検索（5大リーグ外クラブ用・日本語/英語対応）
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

  // 日本人選手のワンクリック追加・解除トグル（初期色は "default"）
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

  // 選手削除
  const removePlayer = (playerId: number) => {
    const nextPlayers = favoritePlayers.filter((p) => p.id !== playerId);
    setFavoritePlayers(nextPlayers);
    void persistSettings(favoriteTeams, nextPlayers);
  };

  // 選手色変更
  const updatePlayerColor = (playerId: number, colorId: string) => {
    const nextPlayers = favoritePlayers.map((p) =>
      p.id === playerId ? { ...p, colorId } : p
    );
    setFavoritePlayers(nextPlayers);
    void persistSettings(favoriteTeams, nextPlayers);
  };

  // タイトルタグ表示のON/OFF切り替え（即時自動保存）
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

  // カスタム文言テンプレート変更（デバウンス自動保存）
  const scheduleTemplateSave = (nextTitle: string, nextDesc: string) => {
    if (templateDebounceRef.current) {
      clearTimeout(templateDebounceRef.current);
    }
    setSaveStatus("saving");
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
      title: "Googleカレンダーへ同期しています...",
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
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "同期に失敗しました。");
      }

      const summary = data as SyncResultSummary;
      setSaveStatus("saved");
      setLastSyncedAt(summary.syncedAt);
      setCalendarId(summary.calendarId);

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

  // Google カレンダー再連携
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
    <div className="min-h-screen bg-[#060913] text-slate-100">
      {/* 背景アクセント */}
      <div className="pointer-events-none fixed inset-0 pitch-grid opacity-40" />
      <div className="pointer-events-none fixed -top-32 right-0 h-[420px] w-[420px] rounded-full bg-emerald-500/10 blur-[130px]" />

      {/* ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Calendar className="h-5 w-5 stroke-[2.4]" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white">
                Pitch<span className="text-emerald-400">Sync</span>
              </span>
              <span className="ml-2 hidden rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-400 sm:inline-block">
                Season {initialSettings.season}/
                {String(initialSettings.season + 1).slice(-2)}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {initialSettings.email && (
              <span className="hidden rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 md:inline-block">
                {initialSettings.email}
              </span>
            )}
            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>ログアウト</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* リフレッシュトークン未保存時の警告 */}
        {!initialSettings.hasGoogleRefreshToken && (
          <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <p className="text-sm font-bold text-amber-200">
                  Googleカレンダーの自動同期トークンが未連携です
                </p>
                <p className="mt-0.5 text-xs text-amber-200/80">
                  深夜の自動同期と即時カレンダー同期を有効にするため、Googleカレンダーの権限許可を行ってください。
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

        {/* 上部サマリー＆メインアクションバー */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-slate-900/75 p-5 shadow-xl backdrop-blur-xl sm:p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  同期ダッシュボード
                </h1>

                {/* さりげない自動保存ステータス */}
                {saveStatus === "saving" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    保存中...
                  </span>
                )}
                {saveStatus === "saved" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300/90">
                    保存済み ✓
                  </span>
                )}
                {saveStatus === "error" && (
                  <span
                    title={saveErrorText ?? undefined}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300"
                  >
                    <XCircle className="h-3 w-3" />
                    保存失敗
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  クラブ {favoriteTeams.length}件
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-sky-400" />
                  選手 {favoritePlayers.length}名
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  最終同期: {formatDateTimeJst(lastSyncedAt)}
                </span>
                {calendarId && (
                  <a
                    href="https://calendar.google.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                  >
                    <span>Googleカレンダーを開く</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center">
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_25px_-5px_rgba(16,185,129,0.55)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                {syncing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                <span>
                  {syncing ? "カレンダーに同期中..." : "今すぐカレンダーに同期"}
                </span>
              </button>
            </div>
          </div>

          {/* 自動保存エラー詳細 */}
          {saveStatus === "error" && saveErrorText && (
            <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              自動保存エラー: {saveErrorText}
            </p>
          )}

          {/* タイトルタグ表示ON/OFFトグル */}
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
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
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 ${
                showTitleTags ? "bg-emerald-500" : "bg-slate-700"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
                  showTitleTags ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* カレンダー予定の文言カスタマイズセクション */}
          <CalendarTemplateEditor
            showTitleTags={showTitleTags}
            titleTemplate={titleTemplate}
            descriptionTemplate={descriptionTemplate}
            onChangeTitle={handleChangeTitleTemplate}
            onChangeDescription={handleChangeDescriptionTemplate}
            onResetToDefault={handleResetTemplate}
          />

          {/* 同期ステータスバナー */}
          {statusBanner && (
            <div
              className={`mt-5 rounded-xl border px-4 py-3.5 text-sm ${
                statusBanner.type === "success"
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                  : statusBanner.type === "error"
                  ? "border-rose-500/35 bg-rose-500/10 text-rose-100"
                  : "border-sky-500/35 bg-sky-500/10 text-sky-100"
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
                <div className="space-y-1">
                  <p className="font-bold">{statusBanner.title}</p>
                  {statusBanner.detail && (
                    <p className="text-xs opacity-90">{statusBanner.detail}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* メイン2カラム：左＝推しクラブ（5リーグ順位表） / 右＝日本人選手（欧州5大リーグ） */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* ===== 1. 推しクラブセクション（5大リーグ順位表） ===== */}
          <section className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/65 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">推しクラブ</h2>
                  <p className="text-xs text-slate-400">
                    各リーグの最新順位表または日本語・英語検索からワンクリック追加
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                {favoriteTeams.length}
              </span>
            </div>

            {/* クラブ検索フォーム（ひらがな・カタカナ・漢字・英語対応） */}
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
                  placeholder="クラブ名で検索（例: みらん, ミラン, Milan, バルサ）"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/90 py-2.5 pl-9 pr-8 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer"
              >
                {searchingApiTeams ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Globe className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">他クラブ検索</span>
                <span className="sm:hidden">検索</span>
              </button>
            </form>

            {/* 5リーグタブ（検索未入力時） */}
            {!teamQuery.trim() && (
              <div
                className="mt-4 flex flex-wrap gap-1.5"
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
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 shadow-sm"
                          : "border-white/10 bg-slate-950/70 text-slate-400 hover:border-white/20 hover:text-slate-200"
                      }`}
                    >
                      <span>{tab.leagueName}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] opacity-90">
                        <span>(</span>
                        <CountryFlag code={tab.flagCode} size="xs" />
                        <span>{tab.countryJa})</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 検索モード or リアル順位表モード */}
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
                      一致するクラブが見つかりませんでした。右の「他クラブ検索」ボタンで外部データベースから検索できます。
                    </div>
                  )}
                </>
              ) : (
                /* 現在のリアル順位表 */
                <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/75">
                  {/* テーブルヘッダー */}
                  <div className="grid grid-cols-[2.2rem_1fr_2.4rem_2.8rem_3.8rem] items-center gap-1.5 border-b border-white/10 bg-slate-900/90 px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:grid-cols-[2.5rem_1fr_2.8rem_3.2rem_4.4rem] sm:px-3">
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
                    <div className="max-h-[420px] divide-y divide-white/5 overflow-y-auto">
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
                            className={`grid grid-cols-[2.2rem_1fr_2.4rem_2.8rem_3.8rem] items-center gap-1.5 px-2.5 py-2 text-xs transition sm:grid-cols-[2.5rem_1fr_2.8rem_3.2rem_4.4rem] sm:px-3 cursor-pointer ${
                              selected
                                ? "bg-emerald-500/12 hover:bg-emerald-500/18"
                                : "hover:bg-white/[0.04]"
                            }`}
                          >
                            {/* 順位バッジ */}
                            <div className="flex justify-center">
                              <span
                                title={badge.title}
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold ${badge.className}`}
                              >
                                {row.position}
                              </span>
                            </div>

                            {/* エンブレム＋クラブ名 */}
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

                            {/* 試合数 */}
                            <span className="text-right font-mono text-[11px] text-slate-400">
                              {row.playedGames}
                            </span>

                            {/* 勝点 */}
                            <span className="text-right font-mono text-xs font-bold text-white">
                              {row.points}
                            </span>

                            {/* 追加済み / 追加ボタン */}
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
                                    <span className="hidden sm:inline">済</span>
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

                  {/* 順位圏の凡例 */}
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

            {/* 外部APIクラブ検索エラー */}
            {teamSearchError && (
              <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {teamSearchError}
              </p>
            )}

            {/* 外部APIクラブ検索結果 */}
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

            {/* 登録済みクラブ一覧 */}
            <div className="mt-6 flex-1">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                登録中のクラブ ({favoriteTeams.length})
              </h3>

              {favoriteTeams.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center text-xs text-slate-400">
                  まだクラブが登録されていません。上の順位表や検索窓から追加してください。
                </div>
              ) : (
                <div className="space-y-3">
                  {favoriteTeams.map((team) => {
                    const isDefaultColor =
                      !team.colorId || team.colorId === "default";
                    const accentHex = isDefaultColor
                      ? "#10b981"
                      : getCalendarColorById(team.colorId).hex;
                    return (
                      <div
                        key={team.id}
                        className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/75 p-4 transition hover:border-white/20"
                      >
                        <div
                          className="absolute inset-y-0 left-0 w-1.5"
                          style={{ backgroundColor: accentHex }}
                        />
                        <div className="pl-2">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 p-1">
                                <ClubCrest
                                  src={team.logo}
                                  alt={team.name}
                                  sizeClass="h-7 w-7"
                                />
                              </div>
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
                                <p className="truncate text-[11px] text-slate-400">
                                  {team.name}
                                  {team.country ? ` • ${team.country}` : ""}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeTeam(team.id)}
                              title="クラブを削除"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 border-t border-white/5 pt-3">
                            <ColorPalettePicker
                              value={team.colorId || "default"}
                              onChange={(cid) => updateTeamColor(team.id, cid)}
                              compact
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* ===== 2. 日本人選手（欧州5大リーグ 2026-27）セクション ===== */}
          <section className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/65 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                    <span>日本人選手（欧州5大リーグ）</span>
                    <CountryFlag code="JP" size="sm" />
                  </h2>
                  <p className="text-xs text-slate-400">
                    2026-27シーズン所属クラブの試合を自動同期
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                {favoritePlayers.length}
              </span>
            </div>

            {/* 選手絞り込み検索（漢字・ひらがな・カタカナ・英語・クラブ名対応） */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={playerQuery}
                onChange={(e) => setPlayerQuery(e.target.value)}
                placeholder="選手名・所属クラブで検索（例: 三笘, みとま, Kubo, ブライトン）"
                className="w-full rounded-xl border border-white/10 bg-slate-950/90 py-2.5 pl-9 pr-8 text-sm text-white placeholder:text-slate-500 focus:border-sky-500/60 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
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

            {/* リーグ別タブ（検索未入力時） */}
            {!playerQuery.trim() && (
              <div
                className="mt-4 flex flex-wrap gap-1.5"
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
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "border-sky-400/60 bg-sky-500/20 text-sky-200 shadow-sm"
                          : "border-white/10 bg-slate-950/70 text-slate-400 hover:border-white/20 hover:text-slate-200"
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
                <div className="grid max-h-[420px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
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
                              <span className="truncate">{player.teamName}</span>
                              {playerQuery.trim() && (() => {
                                const meta = getPlayerLeagueMeta(player.league);
                                if (!meta) return null;
                                return (
                                  <span className="inline-flex shrink-0 items-center gap-1">
                                    <span>•</span>
                                    <CountryFlag code={meta.flagCode} size="xs" />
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

            {/* 登録済み選手一覧 */}
            <div className="mt-6 flex-1">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                登録中の選手 ({favoritePlayers.length})
              </h3>

              {favoritePlayers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-center text-xs text-slate-400">
                  まだ選手が登録されていません。上のリーグ別タブや検索窓から推しの日本人選手を追加してください。
                </div>
              ) : (
                <div className="space-y-3">
                  {favoritePlayers.map((player) => {
                    const isDefaultColor =
                      !player.colorId || player.colorId === "default";
                    const accentHex = isDefaultColor
                      ? "#38bdf8"
                      : getCalendarColorById(player.colorId).hex;
                    return (
                      <div
                        key={player.id}
                        className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/75 p-4 transition hover:border-white/20"
                      >
                        <div
                          className="absolute inset-y-0 left-0 w-1.5"
                          style={{ backgroundColor: accentHex }}
                        />
                        <div className="pl-2">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 p-1">
                                <ClubCrest
                                  src={
                                    player.teamLogo ||
                                    (player.footballDataTeamId
                                      ? `https://crests.football-data.org/${player.footballDataTeamId}.png`
                                      : undefined)
                                  }
                                  alt={player.teamName}
                                  sizeClass="h-7 w-7"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-white">
                                  {player.name}
                                </p>
                                <p className="truncate text-[11px] text-sky-300">
                                  {player.teamName}
                                  {player.enName ? (
                                    <span className="text-slate-400">
                                      {" "}
                                      • {player.enName}
                                    </span>
                                  ) : null}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removePlayer(player.id)}
                              title="選手を削除"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 border-t border-white/5 pt-3">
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
              )}
            </div>
          </section>
        </div>

        {/* 補足フッター */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-slate-900/50 p-5 text-xs text-slate-400">
          <p>
            💡 変更内容は自動で保存されます。日時が確定した試合のみが専用カレンダー「PitchSync」へ登録され、未定の日程も確定次第、結果や日程変更とあわせて毎日 4:00 に自動追加・更新されます。
          </p>
        </section>
      </main>
    </div>
  );
}
