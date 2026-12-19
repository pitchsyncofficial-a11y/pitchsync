"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Mic,
  Save,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { ClubEmblem } from "@/components/ClubEmblem";
import { CountryFlag } from "@/components/CountryFlag";
import {
  BROADCASTER_OPTIONS,
  MATCH_GUIDE_LEAGUE_TABS,
  buildXPostDraft,
  formatJstDateHeading,
  formatJstTime,
  getJstDateKey,
  getLeagueFlagCode,
  type MatchGuideAudioType,
  type MatchGuideLeagueKey,
  type MatchGuideRecord,
} from "@/lib/match-guides";

interface AdminGuidesClientProps {
  initialConfigured: boolean;
  initialAuthenticated: boolean;
  initialGuides: MatchGuideRecord[];
  initialError?: string | null;
}

interface EditableGuideState {
  broadcasters: string[];
  audio_type: MatchGuideAudioType;
  commentator: string;
  analyst: string;
  japanesePlayersText: string;
}

function toEditable(g: MatchGuideRecord): EditableGuideState {
  return {
    broadcasters: Array.isArray(g.broadcasters) ? [...g.broadcasters] : [],
    audio_type: g.audio_type ?? "tbd",
    commentator: g.commentator ?? "",
    analyst: g.analyst ?? "",
    japanesePlayersText: Array.isArray(g.japanese_players)
      ? g.japanese_players.join(", ")
      : "",
  };
}

function parsePlayersInput(text: string): string[] {
  return text
    .split(/[,、]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function AdminGuidesClient({
  initialConfigured,
  initialAuthenticated,
  initialGuides,
  initialError = null,
}: AdminGuidesClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [guides, setGuides] = useState<MatchGuideRecord[]>(initialGuides);
  const [edits, setEdits] = useState<Record<string, EditableGuideState>>(() => {
    const map: Record<string, EditableGuideState> = {};
    for (const g of initialGuides) {
      map[g.id] = toEditable(g);
    }
    return map;
  });
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());

  const [selectedLeague, setSelectedLeague] = useState<
    "all" | "italian" | MatchGuideLeagueKey
  >("italian");
  const [fetchingApi, setFetchingApi] = useState(false);
  const [savingBulk, setSavingBulk] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);

  // X（Twitter）告知文生成モーダル
  const [xModalOpen, setXModalOpen] = useState(false);
  const [xLeague, setXLeague] = useState<
    "italian" | "all" | MatchGuideLeagueKey
  >("italian");
  const [xDateKey, setXDateKey] = useState<string>("all");
  const [xOnlyJapanese, setXOnlyJapanese] = useState(false);
  const [xCustomText, setXCustomText] = useState<string | null>(null);
  const [copiedX, setCopiedX] = useState(false);

  const syncStateFromServerList = (list: MatchGuideRecord[]) => {
    setGuides(list);
    const nextEdits: Record<string, EditableGuideState> = {};
    for (const g of list) {
      nextEdits[g.id] = toEditable(g);
    }
    setEdits(nextEdits);
    setDirtyIds(new Set());
  };

  const reloadGuides = async () => {
    const res = await fetch("/api/admin/guides", { cache: "no-store" });
    const data = (await res.json()) as {
      guides?: MatchGuideRecord[];
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || "一覧の読み込みに失敗しました。");
    }
    syncStateFromServerList(data.guides ?? []);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/admin/guides/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };

      if (!res.ok || !data.authenticated) {
        setErrorMsg(data.error || "認証に失敗しました。");
        setLoggingIn(false);
        return;
      }

      setAuthenticated(true);
      setPassword("");
      await reloadGuides();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "ログイン処理に失敗しました。"
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/guides/auth", { method: "DELETE" });
    setAuthenticated(false);
    setGuides([]);
    setEdits({});
    setDirtyIds(new Set());
    setStatusMsg(null);
    setErrorMsg(null);
  };

  const handleFetchFromApiFootball = async () => {
    setFetchingApi(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/guides/fetch", {
        method: "POST",
      });
      const data = (await res.json()) as {
        message?: string;
        warnings?: string[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "API-Football からの取得に失敗しました。");
      }
      await reloadGuides();
      const warningText =
        data.warnings && data.warnings.length > 0
          ? `（※一部警告: ${data.warnings.join(", ")}）`
          : "";
      setStatusMsg(
        `${data.message ?? "今週の試合を取得しました。"}${warningText}`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "一括取得に失敗しました。"
      );
    } finally {
      setFetchingApi(false);
    }
  };

  const updateEdit = (
    id: string,
    updater: (prev: EditableGuideState) => EditableGuideState
  ) => {
    setEdits((prev) => {
      const current = prev[id];
      if (!current) return prev;
      return { ...prev, [id]: updater(current) };
    });
    setDirtyIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const toggleBroadcaster = (id: string, broadcaster: string) => {
    updateEdit(id, (prev) => {
      const exists = prev.broadcasters.includes(broadcaster);
      return {
        ...prev,
        broadcasters: exists
          ? prev.broadcasters.filter((b) => b !== broadcaster)
          : [...prev.broadcasters, broadcaster],
      };
    });
  };

  const buildPatchItem = (id: string) => {
    const edit = edits[id];
    return {
      id,
      broadcasters: edit.broadcasters,
      audio_type: edit.audio_type,
      commentator: edit.commentator.trim() || null,
      analyst: edit.analyst.trim() || null,
      japanese_players: parsePlayersInput(edit.japanesePlayersText),
    };
  };

  const handleSaveSingle = async (id: string) => {
    setSavingId(id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const payload = buildPatchItem(id);
      const res = await fetch("/api/admin/guides", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "保存に失敗しました。");
      }

      setGuides((prev) =>
        prev.map((g) =>
          g.id === id
            ? {
                ...g,
                broadcasters: payload.broadcasters,
                audio_type: payload.audio_type,
                commentator: payload.commentator,
                analyst: payload.analyst,
                japanese_players: payload.japanese_players,
              }
            : g
        )
      );
      setDirtyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setStatusMsg("試合情報を保存しました。");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "保存に失敗しました。");
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveAllDirty = async () => {
    const ids = Array.from(dirtyIds);
    if (ids.length === 0) return;

    setSavingBulk(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const items = ids.map((id) => buildPatchItem(id));
      const res = await fetch("/api/admin/guides", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = (await res.json()) as {
        updatedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "一括保存に失敗しました。");
      }

      const itemMap = new Map(items.map((it) => [it.id, it]));
      setGuides((prev) =>
        prev.map((g) => {
          const updated = itemMap.get(g.id);
          if (!updated) return g;
          return {
            ...g,
            broadcasters: updated.broadcasters,
            audio_type: updated.audio_type,
            commentator: updated.commentator,
            analyst: updated.analyst,
            japanese_players: updated.japanese_players,
          };
        })
      );
      setDirtyIds(new Set());
      setStatusMsg(
        `${data.updatedCount ?? items.length}件の試合情報を一括保存しました。`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "一括保存に失敗しました。"
      );
    } finally {
      setSavingBulk(false);
    }
  };

  const handleDelete = async (id: string, label: string) => {
    if (!window.confirm(`「${label}」をガイド一覧から削除しますか？`)) {
      return;
    }
    setDeletingId(id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/admin/guides?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "削除に失敗しました。");
      }
      setGuides((prev) => prev.filter((g) => g.id !== id));
      setDirtyIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setStatusMsg(`「${label}」を削除しました。`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "削除に失敗しました。");
    } finally {
      setDeletingId(null);
    }
  };

  const visibleGuides = useMemo(() => {
    if (selectedLeague === "all") return guides;
    if (selectedLeague === "italian") {
      return guides.filter(
        (g) =>
          g.league_key === "serie_a" ||
          g.league_key === "coppa_italia" ||
          g.is_italian_club
      );
    }
    return guides.filter((g) => g.league_key === selectedLeague);
  }, [guides, selectedLeague]);

  const liveGuides = useMemo<MatchGuideRecord[]>(() => {
    return guides.map((g) => {
      const e = edits[g.id];
      if (!e) return g;
      return {
        ...g,
        broadcasters: e.broadcasters,
        audio_type: e.audio_type,
        commentator: e.commentator.trim() || null,
        analyst: e.analyst.trim() || null,
        japanese_players: parsePlayersInput(e.japanesePlayersText),
      };
    });
  }, [guides, edits]);

  const availableDates = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of liveGuides) {
      const key = getJstDateKey(g.kickoff_at);
      if (!map.has(key)) {
        map.set(key, formatJstDateHeading(g.kickoff_at));
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [liveGuides]);

  const generatedXDraft = useMemo(() => {
    const targets = liveGuides.filter((g) => {
      if (xLeague === "italian") {
        const isIt =
          g.league_key === "serie_a" ||
          g.league_key === "coppa_italia" ||
          g.is_italian_club;
        if (!isIt) return false;
      } else if (xLeague !== "all" && g.league_key !== xLeague) {
        return false;
      }
      if (xDateKey !== "all" && getJstDateKey(g.kickoff_at) !== xDateKey) {
        return false;
      }
      if (xOnlyJapanese && g.japanese_players.length === 0) return false;
      return true;
    });

    const dateLabel =
      xDateKey === "all"
        ? "今週"
        : availableDates.find((d) => d.key === xDateKey)?.label ?? "今週";
    const leagueLabel =
      xLeague === "italian"
        ? " セリエA・イタリア勢"
        : xLeague === "all"
          ? ""
          : ` ${
              MATCH_GUIDE_LEAGUE_TABS.find((t) => t.key === xLeague)
                ?.shortLabel ?? ""
            }`;

    return buildXPostDraft(targets, `${dateLabel}${leagueLabel}`);
  }, [liveGuides, xLeague, xDateKey, xOnlyJapanese, availableDates]);

  const xDisplayText = xCustomText ?? generatedXDraft;
  const xCharCount = xDisplayText.length;

  const handleCopyX = async () => {
    try {
      await navigator.clipboard.writeText(xDisplayText);
      setCopiedX(true);
      setTimeout(() => setCopiedX(false), 2000);
    } catch {
      setErrorMsg("クリップボードへのコピーに失敗しました。");
    }
  };

  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center bg-[#111113] px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#2E2E32] bg-[#27272A] text-[#F4F4F5]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#F4F4F5]">
                CalcioNote 管理画面
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                管理者パスワード（ADMIN_PASSWORD）で認証
              </p>
            </div>
          </div>

          {!initialConfigured && (
            <div className="mt-5 rounded-lg border border-[#3F3F46] bg-[#111113] p-3.5 text-xs leading-relaxed text-[#D4D4D8]">
              環境変数{" "}
              <code className="rounded bg-[#27272A] px-1 py-0.5 font-mono text-[#F4F4F5]">
                ADMIN_PASSWORD
              </code>{" "}
              が未設定です。Vercel の Environment Variables または{" "}
              <code className="rounded bg-[#27272A] px-1 py-0.5 font-mono text-[#F4F4F5]">
                .env.local
              </code>{" "}
              に設定してください。
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold text-[#D4D4D8]"
              >
                管理者パスワード
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="ADMIN_PASSWORD を入力"
                className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3.5 py-2.5 text-base text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F4F4F5] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn || !initialConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F4F4F5] px-5 py-3 text-sm font-extrabold text-[#111113] transition-colors hover:bg-white disabled:opacity-50 cursor-pointer"
            >
              {loggingIn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>{loggingIn ? "認証中..." : "管理画面へログイン"}</span>
            </button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-[#A1A1AA] transition-colors hover:text-[#F4F4F5]"
            >
              トップページへ戻る
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const italianCount = guides.filter(
    (g) =>
      g.league_key === "serie_a" ||
      g.league_key === "coppa_italia" ||
      g.is_italian_club
  ).length;

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-[#111113] pb-20">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-[#2E2E32] bg-[#111113]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Link href="/" className="text-lg font-extrabold text-[#F4F4F5]">
              Calcio<span className="font-light text-[#A1A1AA]">Note</span>
            </Link>
            <span className="rounded-md border border-[#2E2E32] bg-[#27272A] px-2 py-0.5 text-[11px] font-bold text-[#D4D4D8]">
              試合・実況ガイド管理
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1.5 text-xs font-semibold text-[#D4D4D8] transition-colors hover:bg-[#222226] hover:text-[#F4F4F5]"
            >
              <span>公開ページを見る</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1.5 text-xs font-semibold text-[#A1A1AA] transition-colors hover:bg-[#222226] hover:text-[#F4F4F5] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>ログアウト</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {/* 操作ツールバー */}
        <section className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-lg font-extrabold text-[#F4F4F5] sm:text-xl">
                今週の試合ガイド クイック更新パネル
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                API-FootballからセリエA・コッパ・イタリア・CL/EL/UECL・他主要リーグの今後8日間を一括取得します（既存試合は日時・ロゴ・イタリア勢フラグのみ更新し、手入力済みの実況・解説・音声区分・配信先は保護されます）。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFetchFromApiFootball}
                disabled={fetchingApi}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F4F4F5] px-4 py-2.5 text-xs font-extrabold text-[#111113] transition-colors hover:bg-white disabled:opacity-60 cursor-pointer sm:text-sm"
              >
                {fetchingApi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>
                  {fetchingApi
                    ? "API-Football取得中..."
                    : "API-Footballから今週の試合を一括取得"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setXCustomText(null);
                  setXModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#27272A] px-4 py-2.5 text-xs font-bold text-[#F4F4F5] transition-colors hover:bg-[#323236] cursor-pointer sm:text-sm"
              >
                <Share2 className="h-4 w-4" />
                <span>X（Twitter）告知文を自動生成</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAllDirty}
                disabled={savingBulk || dirtyIds.size === 0}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-extrabold transition-colors sm:text-sm ${
                  dirtyIds.size > 0
                    ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113] hover:bg-white cursor-pointer"
                    : "border-[#2E2E32] bg-[#111113] text-[#71717A] cursor-not-allowed"
                }`}
              >
                {savingBulk ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>
                  変更を一括保存
                  {dirtyIds.size > 0 ? `（${dirtyIds.size}件）` : ""}
                </span>
              </button>
            </div>
          </div>

          {statusMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#3F3F46] bg-[#111113] px-4 py-2.5 text-xs font-semibold text-[#F4F4F5]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F4F4F5]" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* リーグ絞り込みタブ */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#2E2E32] pt-4">
            <button
              type="button"
              onClick={() => setSelectedLeague("italian")}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                selectedLeague === "italian"
                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                  : "border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236]"
              }`}
            >
              <CountryFlag code="IT" size="xs" />
              <span>イタリア勢すべて</span>
              <span className="font-mono text-[10px] opacity-80">
                {italianCount}
              </span>
            </button>

            {MATCH_GUIDE_LEAGUE_TABS.map((tab) => {
              const count =
                tab.key === "all"
                  ? guides.length
                  : guides.filter((g) => g.league_key === tab.key).length;
              const active = selectedLeague === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedLeague(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                      : "border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236]"
                  }`}
                >
                  {tab.flagCode && <CountryFlag code={tab.flagCode} size="xs" />}
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* クイック編集試合カード一覧 */}
        {visibleGuides.length === 0 ? (
          <div className="rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-10 text-center">
            <p className="text-sm font-bold text-[#F4F4F5]">
              表示する試合データがありません
            </p>
            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              上の「API-Footballから今週の試合を一括取得」ボタンを押して、今後8日間の試合を取り込んでください。
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleGuides.map((guide) => {
              const edit = edits[guide.id] ?? toEditable(guide);
              const isDirty = dirtyIds.has(guide.id);
              const isSavingThis = savingId === guide.id;
              const isDeletingThis = deletingId === guide.id;

              return (
                <div
                  key={guide.id}
                  className={`rounded-xl border p-4 transition-colors sm:p-5 ${
                    isDirty
                      ? "border-[#F4F4F5] bg-[#222226]"
                      : "border-[#2E2E32] bg-[#1A1A1D]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E2E32] pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#27272A] px-2.5 py-1 font-mono text-xs font-bold text-[#F4F4F5]">
                        {formatJstDateHeading(guide.kickoff_at)}{" "}
                        {formatJstTime(guide.kickoff_at)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#2E2E32] bg-[#111113] px-2 py-0.5 text-[11px] font-semibold text-[#D4D4D8]">
                        <CountryFlag
                          code={getLeagueFlagCode(guide.league_key)}
                          size="xs"
                        />
                        <span>{guide.league_name}</span>
                        {guide.round_label && (
                          <span className="text-[#A1A1AA]">
                            • {guide.round_label}
                          </span>
                        )}
                      </span>
                      {guide.is_italian_club && (
                        <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-bold text-[#111113]">
                          イタリア勢
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F4F5]">
                        <ClubEmblem
                          src={guide.home_logo}
                          name={guide.home_team}
                          size="sm"
                        />
                        <span>{guide.home_team}</span>
                        <span className="text-xs font-normal text-[#A1A1AA]">
                          vs
                        </span>
                        <span>{guide.away_team}</span>
                        <ClubEmblem
                          src={guide.away_logo}
                          name={guide.away_team}
                          size="sm"
                        />
                      </div>
                      {isDirty && (
                        <span className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-extrabold text-[#111113]">
                          未保存
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveSingle(guide.id)}
                        disabled={isSavingThis}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                          isDirty
                            ? "bg-[#F4F4F5] text-[#111113] hover:bg-white"
                            : "border border-[#2E2E32] bg-[#27272A] text-[#D4D4D8] hover:bg-[#323236] hover:text-[#F4F4F5]"
                        }`}
                      >
                        {isSavingThis ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        <span>保存</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDelete(
                            guide.id,
                            `${guide.home_team} vs ${guide.away_team}`
                          )
                        }
                        disabled={isDeletingThis}
                        title="削除"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2E2E32] bg-[#111113] text-[#A1A1AA] transition-colors hover:border-rose-500/40 hover:text-rose-300 cursor-pointer"
                      >
                        {isDeletingThis ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 編集フォーム本体 */}
                  <div className="mt-4 grid gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-5">
                      <p className="mb-2 text-[11px] font-bold text-[#A1A1AA]">
                        配信先（複数選択可）
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {BROADCASTER_OPTIONS.map((b) => {
                          const checked = edit.broadcasters.includes(b);
                          return (
                            <label
                              key={b}
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                                checked
                                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                                  : "border-[#2E2E32] bg-[#111113] text-[#A1A1AA] hover:text-[#F4F4F5]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleBroadcaster(guide.id, b)}
                                className="sr-only"
                              />
                              <span>
                                {checked ? "✓ " : ""}
                                {b}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-3">
                      <p className="mb-2 text-[11px] font-bold text-[#A1A1AA]">
                        音声区分
                      </p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { value: "jp", label: "🎙️ 日実況" },
                            { value: "local", label: "現地音" },
                            { value: "tbd", label: "確認中" },
                          ] as const
                        ).map((opt) => {
                          const active = edit.audio_type === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                updateEdit(guide.id, (prev) => ({
                                  ...prev,
                                  audio_type: opt.value,
                                }))
                              }
                              className={`rounded-md border px-2 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                                active
                                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#111113]"
                                  : "border-[#2E2E32] bg-[#111113] text-[#A1A1AA] hover:text-[#F4F4F5]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-3 lg:col-span-4">
                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#A1A1AA]">
                          実況者名
                        </label>
                        <input
                          type="text"
                          value={edit.commentator}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateEdit(guide.id, (prev) => ({
                              ...prev,
                              commentator: val,
                              audio_type:
                                val.trim() && prev.audio_type === "tbd"
                                  ? "jp"
                                  : prev.audio_type,
                            }));
                          }}
                          placeholder="例: 北川義隆"
                          className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F4F4F5] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#A1A1AA]">
                          解説者名
                        </label>
                        <input
                          type="text"
                          value={edit.analyst}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateEdit(guide.id, (prev) => ({
                              ...prev,
                              analyst: val,
                              audio_type:
                                val.trim() && prev.audio_type === "tbd"
                                  ? "jp"
                                  : prev.audio_type,
                            }));
                          }}
                          placeholder="例: 細江克弥"
                          className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F4F4F5] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] font-bold text-[#A1A1AA]">
                          日本人選手（カンマ区切り）
                        </label>
                        <input
                          type="text"
                          value={edit.japanesePlayersText}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateEdit(guide.id, (prev) => ({
                              ...prev,
                              japanesePlayersText: val,
                            }));
                          }}
                          placeholder="例: 菅原由勢, 三笘薫"
                          className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3 py-1.5 text-xs text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#F4F4F5] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* X（Twitter）告知文自動生成モーダル */}
      {xModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="X告知文自動生成"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-xl rounded-xl border border-[#2E2E32] bg-[#1A1A1D] p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#2E2E32] pb-3">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-[#F4F4F5]" />
                <h2 className="text-base font-extrabold text-[#F4F4F5]">
                  CalcioNote X告知文を自動生成（140文字以内）
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setXModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#2E2E32] bg-[#111113] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#A1A1AA]">
                  対象リーグ
                </label>
                <select
                  value={xLeague}
                  onChange={(e) => {
                    setXLeague(
                      e.target.value as "italian" | "all" | MatchGuideLeagueKey
                    );
                    setXCustomText(null);
                  }}
                  className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3 py-2 text-xs font-semibold text-[#F4F4F5] focus:border-[#F4F4F5] focus:outline-none"
                >
                  <option value="italian">イタリア勢すべて（セリエA・CL/EL・杯）</option>
                  {MATCH_GUIDE_LEAGUE_TABS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#A1A1AA]">
                  対象日付（JST）
                </label>
                <select
                  value={xDateKey}
                  onChange={(e) => {
                    setXDateKey(e.target.value);
                    setXCustomText(null);
                  }}
                  className="w-full rounded-lg border border-[#2E2E32] bg-[#111113] px-3 py-2 text-xs font-semibold text-[#F4F4F5] focus:border-[#F4F4F5] focus:outline-none"
                >
                  <option value="all">今週の全日程</option>
                  {availableDates.map((d) => (
                    <option key={d.key} value={d.key}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4D4D8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={xOnlyJapanese}
                  onChange={(e) => {
                    setXOnlyJapanese(e.target.checked);
                    setXCustomText(null);
                  }}
                  className="h-4 w-4 accent-[#F4F4F5]"
                />
                <span>日本人選手出場予定の試合のみ</span>
              </label>

              <span
                className={`font-mono text-xs font-bold ${
                  xCharCount <= 140 ? "text-[#F4F4F5]" : "text-rose-400"
                }`}
              >
                {xCharCount} / 140文字
              </span>
            </div>

            <textarea
              rows={6}
              value={xDisplayText}
              onChange={(e) => setXCustomText(e.target.value)}
              className="mt-3 w-full rounded-lg border border-[#2E2E32] bg-[#111113] p-3.5 text-sm leading-relaxed text-[#F4F4F5] focus:border-[#F4F4F5] focus:outline-none"
            />

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              {xCustomText !== null && (
                <button
                  type="button"
                  onClick={() => setXCustomText(null)}
                  className="rounded-lg border border-[#2E2E32] bg-[#27272A] px-3 py-2 text-xs font-semibold text-[#D4D4D8] hover:text-[#F4F4F5] cursor-pointer"
                >
                  自動生成に戻す
                </button>
              )}

              <a
                href={`https://x.com/intent/tweet?text=${encodeURIComponent(
                  xDisplayText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2E32] bg-[#27272A] px-4 py-2 text-xs font-bold text-[#F4F4F5] transition-colors hover:bg-[#323236]"
              >
                <span>X投稿画面を開く</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <button
                type="button"
                onClick={handleCopyX}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-4 py-2 text-xs font-extrabold text-[#111113] transition-colors hover:bg-white cursor-pointer"
              >
                {copiedX ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>コピーしました ✓</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>ワンクリックコピー</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
