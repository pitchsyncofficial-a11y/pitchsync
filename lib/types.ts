export interface FavoriteTeam {
  id: number;
  footballDataId?: number;
  shortCode?: string;
  name: string;
  jaName?: string;
  logo: string;
  country?: string;
  colorId: string;
}

export interface FavoritePlayer {
  id: number;
  name: string;
  kana?: string;
  enName?: string;
  photo?: string;
  teamId: number;
  footballDataTeamId?: number;
  teamName: string;
  teamLogo?: string;
  nationality?: string;
  colorId: string;
}

export interface UserSettings {
  user_id: string;
  email: string | null;
  google_refresh_token: string | null;
  google_calendar_id: string | null;
  favorite_teams: FavoriteTeam[];
  favorite_players: FavoritePlayer[];
  default_color_id: string;
  last_synced_at: string | null;
}

export interface SyncedEventRecord {
  id: string;
  user_id: string;
  fixture_id: number;
  google_event_id: string;
  updated_at: string;
}

export interface ApiFootballFixture {
  fixture: {
    id: number;
    date: string;
    timestamp: number;
    venue?: {
      id: number | null;
      name: string | null;
      city: string | null;
    };
    status: {
      long: string;
      short: string;
      rawStatus?: string;
      elapsed: number | null;
    };
  };
  league: {
    id: number;
    name: string;
    country: string;
    code?: string | null;
    logo: string;
    round: string | null;
    matchday?: number | null;
    stage?: string | null;
    season: number;
  };
  teams: {
    home: {
      id: number;
      name: string;
      logo: string;
      winner: boolean | null;
    };
    away: {
      id: number;
      name: string;
      logo: string;
      winner: boolean | null;
    };
  };
  goals: {
    home: number | null;
    away: number | null;
  };
  score?: {
    fulltime?: { home: number | null; away: number | null };
    extratime?: { home: number | null; away: number | null };
    penalty?: { home: number | null; away: number | null };
  };
}

export interface TeamSearchResult {
  id: number;
  footballDataId?: number;
  name: string;
  jaName?: string;
  logo: string;
  country: string;
  venueName?: string;
}

export interface PlayerSearchResult {
  id: number;
  name: string;
  photo: string;
  nationality: string;
  teamId: number;
  teamName: string;
  teamLogo: string;
  position?: string;
}

export interface StandingRow {
  position: number;
  teamId: number;
  teamName: string;
  shortName: string;
  jaName?: string;
  kana?: string;
  shortCode: string;
  crest: string;
  playedGames: number;
  won: number;
  draw: number;
  lost: number;
  points: number;
  goalDifference: number;
}

export interface SyncResultSummary {
  success: boolean;
  calendarId: string;
  season: number;
  totalFixtures: number;
  created: number;
  updated: number;
  deleted?: number;
  failed: number;
  syncedAt: string;
  trackedTeamsCount: number;
  trackedPlayersCount: number;
  playerTransfersUpdated: Array<{
    playerName: string;
    fromTeam: string;
    toTeam: string;
  }>;
  message?: string;
}
