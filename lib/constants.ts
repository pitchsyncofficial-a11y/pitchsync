import type { FavoriteTeam } from "./types";

export interface GoogleCalendarColor {
  id: string;
  name: string;
  enName: string;
  hex: string;
}

/**
 * Google カレンダー標準の11色 (colorId '1'〜'11')
 */
export const GOOGLE_CALENDAR_COLORS: GoogleCalendarColor[] = [
  { id: "1", name: "ラベンダー", enName: "Lavender", hex: "#7986cb" },
  { id: "2", name: "セージ", enName: "Sage", hex: "#33b679" },
  { id: "3", name: "ブドウ", enName: "Grape", hex: "#8e24aa" },
  { id: "4", name: "フラミンゴ", enName: "Flamingo", hex: "#e67c73" },
  { id: "5", name: "バナナ", enName: "Banana", hex: "#f6bf26" },
  { id: "6", name: "ミカン", enName: "Tangerine", hex: "#f4511e" },
  { id: "7", name: "ピーコック", enName: "Peacock", hex: "#039be5" },
  { id: "8", name: "グラファイト", enName: "Graphite", hex: "#616161" },
  { id: "9", name: "ブルーベリー", enName: "Blueberry", hex: "#3f51b5" },
  { id: "10", name: "バジル", enName: "Basil", hex: "#0b8043" },
  { id: "11", name: "トマト", enName: "Tomato", hex: "#d50000" },
];

export function getCalendarColorById(colorId: string): GoogleCalendarColor {
  return (
    GOOGLE_CALENDAR_COLORS.find((c) => c.id === colorId) ??
    GOOGLE_CALENDAR_COLORS[10] // デフォルト: トマト ('11')
  );
}

/**
 * ワンクリック追加できるおすすめ欧州クラブ
 */
export const RECOMMENDED_TEAMS: FavoriteTeam[] = [
  {
    id: 489,
    name: "AC Milan",
    logo: "https://media.api-sports.io/football/teams/489.png",
    country: "Italy",
    colorId: "11",
  },
  {
    id: 42,
    name: "Arsenal",
    logo: "https://media.api-sports.io/football/teams/42.png",
    country: "England",
    colorId: "11",
  },
  {
    id: 40,
    name: "Liverpool",
    logo: "https://media.api-sports.io/football/teams/40.png",
    country: "England",
    colorId: "11",
  },
  {
    id: 51,
    name: "Brighton",
    logo: "https://media.api-sports.io/football/teams/51.png",
    country: "England",
    colorId: "7",
  },
  {
    id: 541,
    name: "Real Madrid",
    logo: "https://media.api-sports.io/football/teams/541.png",
    country: "Spain",
    colorId: "9",
  },
  {
    id: 529,
    name: "Barcelona",
    logo: "https://media.api-sports.io/football/teams/529.png",
    country: "Spain",
    colorId: "3",
  },
  {
    id: 548,
    name: "Real Sociedad",
    logo: "https://media.api-sports.io/football/teams/548.png",
    country: "Spain",
    colorId: "7",
  },
  {
    id: 157,
    name: "Bayern Munich",
    logo: "https://media.api-sports.io/football/teams/157.png",
    country: "Germany",
    colorId: "11",
  },
];

/**
 * クイック検索用の注目日本人選手キーワード
 */
export const QUICK_PLAYER_SEARCHES = [
  { label: "三笘 薫", query: "Mitoma" },
  { label: "久保 建英", query: "Kubo" },
  { label: "遠藤 航", query: "Endo" },
  { label: "鎌田 大地", query: "Kamada" },
  { label: "南野 拓実", query: "Minamino" },
  { label: "守田 英正", query: "Morita" },
  { label: "伊東 純也", query: "Ito" },
  { label: "堂安 律", query: "Doan" },
];
