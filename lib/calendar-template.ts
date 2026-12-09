import { shortenClubName } from "./master-data";
import type { ApiFootballFixture } from "./types";

export type ReminderMinutes = 15 | 30 | 60 | null;

export interface CalendarTemplateSettings {
  showTitleTags: boolean;
  titleTemplate: string;
  descriptionTemplate: string;
  reminderMinutes: ReminderMinutes;
}

export function normalizeReminderMinutes(value: unknown): ReminderMinutes {
  const num = typeof value === "string" ? Number(value) : value;
  if (num === 15 || num === 30 || num === 60) {
    return num;
  }
  return null;
}

/**
 * 初期設定（これまでの表記をそのままデフォルトとして保持）
 * - タイトル: [ACM] Milan vs Parma（終了済み: [ACM] Milan 2-1 Parma）
 * - メモ:
 *     Serie A 第13節
 *     配信: DAZN
 */
export const DEFAULT_TITLE_TEMPLATE = "{tag}{home} vs {away}";
export const DEFAULT_DESCRIPTION_TEMPLATE = "{competition} {round}\n{broadcast}";

export const DEFAULT_CALENDAR_TEMPLATE_SETTINGS: CalendarTemplateSettings = {
  showTitleTags: true,
  titleTemplate: DEFAULT_TITLE_TEMPLATE,
  descriptionTemplate: DEFAULT_DESCRIPTION_TEMPLATE,
  reminderMinutes: null,
};

export interface TemplateTagDefinition {
  token: string;
  label: string;
  example: string;
  description: string;
}

export const TEMPLATE_TAG_DEFINITIONS: TemplateTagDefinition[] = [
  {
    token: "{competition}",
    label: "大会名",
    example: "Serie A / EL / コッパ・イタリア",
    description: "リーグ戦・CL・EL・国内カップ戦の日本語大会名",
  },
  {
    token: "{home}",
    label: "ホーム",
    example: "Milan",
    description: "ホームクラブの短縮名",
  },
  {
    token: "{away}",
    label: "アウェイ",
    example: "Parma",
    description: "アウェイクラブの短縮名",
  },
  {
    token: "{opponent}",
    label: "対戦相手",
    example: "Parma",
    description: "フォロー中のクラブ・選手から見た対戦相手",
  },
  {
    token: "{player}",
    label: "フォロー選手名",
    example: "中村敬斗",
    description: "この試合に該当するフォロー中の日本人選手名",
  },
  {
    token: "{venue}",
    label: "会場",
    example: "San Siro",
    description: "試合会場（スタジアム名）",
  },
  {
    token: "{round}",
    label: "ラウンド・節",
    example: "第13節 / 準々決勝",
    description: "節番号や決勝トーナメントのラウンド名",
  },
  {
    token: "{tag}",
    label: "登録元タグ",
    example: "[ACM] ",
    description: "タグ表示ON時に [ACM] や [中村敬斗] を挿入",
  },
  {
    token: "{broadcast}",
    label: "配信先",
    example: "配信: DAZN",
    description: "日本の主な配信サービス目安",
  },
];

const NO_TAGS_LEGACY = "default:notags";

/**
 * 既存 user_settings.default_color_id（および存在すれば calendar_template）から
 * テンプレート設定を安全に復元する
 */
export function decodeCalendarTemplateSettings(
  defaultColorId?: string | null,
  calendarTemplateCol?: unknown
): CalendarTemplateSettings {
  // 1. 専用カラム calendar_template が存在してオブジェクトなら優先
  if (
    calendarTemplateCol &&
    typeof calendarTemplateCol === "object" &&
    !Array.isArray(calendarTemplateCol)
  ) {
    const obj = calendarTemplateCol as Partial<CalendarTemplateSettings>;
    return {
      showTitleTags:
        typeof obj.showTitleTags === "boolean" ? obj.showTitleTags : true,
      titleTemplate:
        typeof obj.titleTemplate === "string" && obj.titleTemplate.trim()
          ? obj.titleTemplate
          : DEFAULT_TITLE_TEMPLATE,
      descriptionTemplate:
        typeof obj.descriptionTemplate === "string"
          ? obj.descriptionTemplate
          : DEFAULT_DESCRIPTION_TEMPLATE,
      reminderMinutes: normalizeReminderMinutes(obj.reminderMinutes),
    };
  }

  // 2. default_color_id に JSON エンコードされている場合
  if (defaultColorId && defaultColorId.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(
        defaultColorId
      ) as Partial<CalendarTemplateSettings>;
      return {
        showTitleTags:
          typeof parsed.showTitleTags === "boolean"
            ? parsed.showTitleTags
            : true,
        titleTemplate:
          typeof parsed.titleTemplate === "string" &&
          parsed.titleTemplate.trim()
            ? parsed.titleTemplate
            : DEFAULT_TITLE_TEMPLATE,
        descriptionTemplate:
          typeof parsed.descriptionTemplate === "string"
            ? parsed.descriptionTemplate
            : DEFAULT_DESCRIPTION_TEMPLATE,
        reminderMinutes: normalizeReminderMinutes(parsed.reminderMinutes),
      };
    } catch {
      // パース失敗時はデフォルトにフォールバック
    }
  }

  // 3. 従来の "default" / "default:notags" / "11" 等との完全後方互換
  return {
    showTitleTags: defaultColorId !== NO_TAGS_LEGACY,
    titleTemplate: DEFAULT_TITLE_TEMPLATE,
    descriptionTemplate: DEFAULT_DESCRIPTION_TEMPLATE,
    reminderMinutes: null,
  };
}

/**
 * テンプレート設定＆事前通知設定を既存 user_settings.default_color_id へ後方互換でシリアライズ
 */
export function encodeCalendarTemplateSettings(
  settings: CalendarTemplateSettings
): string {
  const title = settings.titleTemplate.trim() || DEFAULT_TITLE_TEMPLATE;
  const description = settings.descriptionTemplate;
  const reminderMinutes = normalizeReminderMinutes(settings.reminderMinutes);
  const isDefaultAll =
    title === DEFAULT_TITLE_TEMPLATE &&
    description === DEFAULT_DESCRIPTION_TEMPLATE &&
    reminderMinutes === null;

  if (isDefaultAll) {
    return settings.showTitleTags ? "default" : NO_TAGS_LEGACY;
  }

  return JSON.stringify({
    v: 3,
    showTitleTags: settings.showTitleTags,
    titleTemplate: title,
    descriptionTemplate: description,
    reminderMinutes,
  });
}

// =========================================================
// 大会名・ラウンド・配信先の日本語整形（5大リーグ＋CL＋EL＋UECL＋各国カップ戦対応）
// =========================================================

export function formatCompetitionNameJa(fixture: ApiFootballFixture): string {
  const id = fixture.league.id;
  const code = (
    fixture.league.code ??
    fixture.league.country ??
    ""
  ).toUpperCase();
  const rawName = fixture.league.name ?? "";
  const lower = rawName.toLowerCase();

  // 日本代表・国際公式戦・親善試合
  if (
    id === 30 ||
    (lower.includes("world cup") && lower.includes("qualification"))
  ) {
    return "W杯アジア予選";
  }
  if (
    code === "WC" ||
    id === 2000 ||
    id === 1 ||
    lower === "world cup" ||
    lower === "fifa world cup"
  ) {
    return "FIFAワールドカップ";
  }
  if (id === 7 || lower.includes("asian cup")) {
    return "AFCアジアカップ";
  }
  if (lower.includes("kirin")) {
    return "キリンチャレンジカップ";
  }
  if (lower.includes("eaff") || lower.includes("e-1")) {
    return "EAFF E-1選手権";
  }
  if (id === 10 || lower.includes("friendl")) {
    return "国際親善試合";
  }

  // UEFA 主催大会
  if (
    code === "CL" ||
    id === 2001 ||
    id === 2 ||
    lower.includes("champions league")
  ) {
    return "CL";
  }
  if (
    code === "EL" ||
    id === 2146 ||
    id === 3 ||
    lower.includes("europa league")
  ) {
    return "EL";
  }
  if (
    code === "ECL" ||
    code === "UECL" ||
    id === 2154 ||
    id === 848 ||
    lower.includes("conference league")
  ) {
    return "UECL";
  }
  if (id === 531 || lower.includes("uefa super cup")) {
    return "UEFAスーパーカップ";
  }

  // 各国国内カップ戦・スーパー杯
  if (id === 137 || lower.includes("coppa italia")) {
    return "コッパ・イタリア";
  }
  if (
    id === 547 ||
    lower.includes("supercoppa italiana") ||
    (lower.includes("super cup") && fixture.league.country.toLowerCase() === "italy")
  ) {
    return "スーペルコッパ・イタリアーナ";
  }
  if (id === 45 || lower === "fa cup" || lower.includes("fa cup")) {
    return "FAカップ";
  }
  if (
    id === 48 ||
    lower.includes("efl cup") ||
    lower.includes("carabao") ||
    (lower === "league cup" && fixture.league.country.toLowerCase() === "england")
  ) {
    return "カラバオカップ";
  }
  if (id === 528 || lower.includes("community shield")) {
    return "コミュニティ・シールド";
  }
  if (id === 81 || lower.includes("dfb pokal") || lower.includes("dfb-pokal")) {
    return "DFBポカール";
  }
  if (
    id === 529 ||
    lower.includes("dfl-supercup") ||
    (lower.includes("super cup") && fixture.league.country.toLowerCase() === "germany")
  ) {
    return "DFLスーパーカップ";
  }
  if (id === 143 || lower.includes("copa del rey")) {
    return "コパ・デル・レイ";
  }
  if (
    id === 556 ||
    lower.includes("supercopa de espana") ||
    (lower.includes("super cup") && fixture.league.country.toLowerCase() === "spain")
  ) {
    return "スーペルコパ・デ・エスパーニャ";
  }
  if (id === 66 || lower.includes("coupe de france")) {
    return "クープ・ドゥ・フランス";
  }
  if (
    id === 526 ||
    lower.includes("trophee des champions") ||
    lower.includes("trophée des champions")
  ) {
    return "トロフェ・デ・シャンピオン";
  }
  if (id === 90 || lower.includes("knvb beker")) {
    return "KNVBベーカー";
  }
  if (id === 543 || lower.includes("johan cruijff")) {
    return "ヨハン・クライフ・スハール";
  }
  if (id === 96 || lower.includes("taca de portugal") || lower.includes("taça de portugal")) {
    return "タッサ・デ・ポルトガル";
  }
  if (id === 147 || (lower === "cup" && fixture.league.country.toLowerCase() === "belgium")) {
    return "ベルギー・カップ";
  }

  // 欧州5大リーグ
  if (code === "SA" || id === 2019 || id === 135 || lower === "serie a") {
    return "Serie A";
  }
  if (code === "PL" || id === 2021 || id === 39 || lower === "premier league") {
    return "Premier League";
  }
  if (
    code === "PD" ||
    id === 2014 ||
    id === 140 ||
    lower === "primera division" ||
    lower === "la liga"
  ) {
    return "La Liga";
  }
  if (code === "BL1" || id === 2002 || id === 78 || lower === "bundesliga") {
    return "Bundesliga";
  }
  if (code === "FL1" || id === 2015 || id === 61 || lower === "ligue 1") {
    return "Ligue 1";
  }
  if (code === "DED" || id === 2003 || id === 88 || lower === "eredivisie") {
    return "エールディビジ";
  }
  if (code === "ELC" || id === 2016 || id === 40 || lower === "championship") {
    return "Championship";
  }

  return rawName;
}

function formatKnockoutStageLabel(stage: string): string {
  const upper = stage.toUpperCase();
  const map: Record<string, string> = {
    PLAYOFFS: "プレーオフ",
    LAST_32: "ラウンド32",
    ROUND_OF_32: "ラウンド32",
    LAST_16: "ラウンド16",
    ROUND_OF_16: "ラウンド16",
    QUARTER_FINALS: "準々決勝",
    SEMI_FINALS: "準決勝",
    FINAL: "決勝",
    THIRD_PLACE: "3位決定戦",
  };
  if (map[upper]) return map[upper];

  const lower = stage.toLowerCase();
  if (lower.includes("round of 16") || lower.includes("1/8")) return "ラウンド16";
  if (lower.includes("round of 32") || lower.includes("1/16")) return "ラウンド32";
  if (lower.includes("quarter")) return "準々決勝";
  if (lower.includes("semi")) return "準決勝";
  if (lower === "final" || lower.endsWith(" final")) return "決勝";
  if (lower.includes("play-off") || lower.includes("playoff")) return "プレーオフ";
  if (lower.includes("1st round")) return "1回戦";
  if (lower.includes("2nd round")) return "2回戦";
  if (lower.includes("3rd round")) return "3回戦";
  if (lower.includes("4th round")) return "4回戦";
  if (lower.includes("5th round")) return "5回戦";
  if (lower.includes("6th round")) return "6回戦";

  return stage;
}

export function formatRoundLabelJa(fixture: ApiFootballFixture): string {
  const matchday = fixture.league.matchday ?? null;
  const stage = (fixture.league.stage ?? "").toUpperCase();
  const roundRaw = fixture.league.round ?? "";

  const isLeaguePhase =
    !stage ||
    stage === "LEAGUE_STAGE" ||
    stage === "GROUP_STAGE" ||
    stage === "REGULAR_SEASON";

  if (isLeaguePhase && matchday) {
    return `第${matchday}節`;
  }

  if (stage && !isLeaguePhase) {
    return formatKnockoutStageLabel(stage);
  }

  if (roundRaw) {
    // API-Football 形式: "Regular Season - 13", "League Stage - 6", "Quarter-finals" 等
    const mdMatch = roundRaw.match(
      /(?:Regular Season|League Stage|Group Stage|Matchday)\s*[-–]?\s*(\d+)/i
    );
    if (mdMatch?.[1]) {
      return `第${mdMatch[1]}節`;
    }
    return formatKnockoutStageLabel(roundRaw);
  }

  return "";
}

export function formatBroadcastLabelJa(fixture: ApiFootballFixture): string {
  const id = fixture.league.id;
  const code = (
    fixture.league.code ??
    fixture.league.country ??
    ""
  ).toUpperCase();
  const lower = (fixture.league.name ?? "").toLowerCase();

  // 日本代表・国際大会の配信先目安
  if (
    id === 30 ||
    (lower.includes("world cup") && lower.includes("qualification"))
  ) {
    return "配信: DAZN / 地上波 等";
  }
  if (
    code === "WC" ||
    id === 2000 ||
    id === 1 ||
    lower === "world cup" ||
    lower === "fifa world cup"
  ) {
    return "配信: ABEMA / NHK / 地上波 等";
  }
  if (id === 7 || lower.includes("asian cup")) {
    return "配信: DAZN 等";
  }
  if (id === 10 || lower.includes("friendl") || lower.includes("kirin")) {
    return "配信: 地上波 / DAZN / TVer 等";
  }

  // UEFA 主催大会 (CL / EL / UECL / スーパー杯)
  if (
    ["CL", "EL", "ECL", "UECL"].includes(code) ||
    [2001, 2146, 2154, 2, 3, 848, 531].includes(id) ||
    lower.includes("champions league") ||
    lower.includes("europa league") ||
    lower.includes("conference league") ||
    lower.includes("uefa super cup")
  ) {
    return "配信: WOWOW";
  }

  // イングランド・スペインカップ系（U-NEXT系）
  if (
    code === "PL" ||
    [2021, 39, 45, 528, 143, 556].includes(id) ||
    lower === "premier league" ||
    lower.includes("fa cup") ||
    lower.includes("community shield") ||
    lower.includes("copa del rey") ||
    lower.includes("supercopa de espana")
  ) {
    return "配信: U-NEXT";
  }

  // ブンデスリーガ系
  if (
    code === "BL1" ||
    [2002, 78, 529].includes(id) ||
    lower === "bundesliga" ||
    lower.includes("dfl-supercup")
  ) {
    return "配信: スカパー！ / DAZN";
  }

  // セリエA・ラ・リーガ・リーグアン・イタリア/フランス/ドイツ/イングランドカップ系（DAZN）
  if (
    ["SA", "PD", "FL1"].includes(code) ||
    [2019, 2014, 2015, 135, 137, 547, 140, 61, 66, 526, 48, 81].includes(id) ||
    lower === "serie a" ||
    lower === "primera division" ||
    lower === "la liga" ||
    lower === "ligue 1" ||
    lower.includes("coppa italia") ||
    lower.includes("supercoppa") ||
    lower.includes("coupe de france") ||
    lower.includes("efl cup") ||
    lower.includes("carabao") ||
    lower.includes("dfb pokal") ||
    lower.includes("dfb-pokal")
  ) {
    return "配信: DAZN";
  }

  return "配信: 各配信サービス";
}

// =========================================================
// テンプレート展開エンジン（本番同期＆リアルタイムプレビュー共通）
// =========================================================

export interface TemplateRenderContext {
  fixture: ApiFootballFixture;
  titleTags: string[];
  followedPlayerNames: string[];
  followedTeamNames: string[];
  settings: CalendarTemplateSettings;
}

const FINISHED_STATUSES = new Set(["FT", "AET", "PEN"]);

function resolveOpponentName(
  shortHome: string,
  shortAway: string,
  followedTeamNames: string[]
): string {
  if (followedTeamNames.length === 0) return shortAway;
  const normalizedFollowed = followedTeamNames.map((n) =>
    shortenClubName(n).toLowerCase()
  );
  const homeFollowed = normalizedFollowed.includes(shortHome.toLowerCase());
  const awayFollowed = normalizedFollowed.includes(shortAway.toLowerCase());

  if (homeFollowed && !awayFollowed) return shortAway;
  if (awayFollowed && !homeFollowed) return shortHome;
  return shortAway;
}

function cleanupRenderedLine(line: string): string {
  return line
    .replace(/\[\s*\]/g, "")
    .replace(/\(\s*\)/g, "")
    .replace(/（\s*）/g, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function applyPlaceholders(
  template: string,
  replacements: Record<string, string>,
  isFinished: boolean,
  scoreText: string
): string {
  let result = template;

  // 試合終了時は "{home} vs {away}" パターンを自動的に "{home} 2-1 {away}" へ展開
  if (isFinished && scoreText) {
    result = result.replace(
      /\{home\}\s*vs\.?\s*\{away\}/gi,
      `{home} ${scoreText} {away}`
    );
  }

  for (const [token, value] of Object.entries(replacements)) {
    result = result.split(token).join(value);
  }

  return result
    .split(/\r?\n/)
    .map(cleanupRenderedLine)
    .filter((line) => line.length > 0)
    .join("\n");
}

/**
 * テンプレート設定に基づいてカレンダー予定のタイトルとメモを生成
 */
export function renderCalendarText(ctx: TemplateRenderContext): {
  summary: string;
  description: string;
} {
  const { fixture, titleTags, followedPlayerNames, followedTeamNames, settings } =
    ctx;

  const shortHome = shortenClubName(fixture.teams.home.name);
  const shortAway = shortenClubName(fixture.teams.away.name);
  const opponent = resolveOpponentName(shortHome, shortAway, followedTeamNames);

  const statusShort = fixture.fixture.status.short;
  const isFinished =
    FINISHED_STATUSES.has(statusShort) &&
    fixture.goals.home !== null &&
    fixture.goals.away !== null;
  const scoreText = isFinished
    ? `${fixture.goals.home}-${fixture.goals.away}`
    : "";

  const cleanTags = settings.showTitleTags
    ? titleTags.map((t) => t.trim()).filter(Boolean)
    : [];
  const tagValue = cleanTags.length > 0 ? `[${cleanTags.join(" / ")}] ` : "";

  const competition = formatCompetitionNameJa(fixture);
  const round = formatRoundLabelJa(fixture);
  const broadcast = formatBroadcastLabelJa(fixture);
  const venue = fixture.fixture.venue?.name?.trim() ?? "";
  const player = followedPlayerNames.map((p) => p.trim()).filter(Boolean).join(" / ");

  const replacements: Record<string, string> = {
    "{tag}": tagValue,
    "{competition}": competition,
    "{home}": shortHome,
    "{away}": shortAway,
    "{opponent}": opponent,
    "{player}": player,
    "{venue}": venue,
    "{round}": round,
    "{broadcast}": broadcast,
  };

  const titleTpl = settings.titleTemplate.trim() || DEFAULT_TITLE_TEMPLATE;
  const descTpl = settings.descriptionTemplate;

  const summary =
    applyPlaceholders(titleTpl, replacements, isFinished, scoreText) ||
    (isFinished
      ? `${shortHome} ${scoreText} ${shortAway}`
      : `${shortHome} vs ${shortAway}`);

  const description = applyPlaceholders(
    descTpl,
    replacements,
    false,
    ""
  );

  return { summary, description };
}
