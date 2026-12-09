/**
 * 欧州五大リーグ（プレミア・セリエA・ラ・リーガ・ブンデスリーガ・リーグアン）
 * 全クラブの API-Football エンブレムロゴ定義（背景アニメーション用）
 */

export interface BackdropClubLogo {
  id: number;
  name: string;
  league: "PL" | "SA" | "PD" | "BL1" | "FL1";
}

export const BIG_FIVE_CLUB_LOGOS: BackdropClubLogo[] = [
  // Premier League (20)
  { id: 42, name: "Arsenal", league: "PL" },
  { id: 66, name: "Aston Villa", league: "PL" },
  { id: 35, name: "Bournemouth", league: "PL" },
  { id: 55, name: "Brentford", league: "PL" },
  { id: 51, name: "Brighton", league: "PL" },
  { id: 49, name: "Chelsea", league: "PL" },
  { id: 52, name: "Crystal Palace", league: "PL" },
  { id: 45, name: "Everton", league: "PL" },
  { id: 36, name: "Fulham", league: "PL" },
  { id: 57, name: "Ipswich", league: "PL" },
  { id: 63, name: "Leeds", league: "PL" },
  { id: 46, name: "Leicester", league: "PL" },
  { id: 40, name: "Liverpool", league: "PL" },
  { id: 50, name: "Man City", league: "PL" },
  { id: 33, name: "Man United", league: "PL" },
  { id: 34, name: "Newcastle", league: "PL" },
  { id: 65, name: "Nottingham Forest", league: "PL" },
  { id: 47, name: "Tottenham", league: "PL" },
  { id: 48, name: "West Ham", league: "PL" },
  { id: 39, name: "Wolves", league: "PL" },

  // Serie A (20)
  { id: 489, name: "AC Milan", league: "SA" },
  { id: 505, name: "Inter", league: "SA" },
  { id: 496, name: "Juventus", league: "SA" },
  { id: 492, name: "Napoli", league: "SA" },
  { id: 497, name: "AS Roma", league: "SA" },
  { id: 487, name: "Lazio", league: "SA" },
  { id: 499, name: "Atalanta", league: "SA" },
  { id: 502, name: "Fiorentina", league: "SA" },
  { id: 500, name: "Bologna", league: "SA" },
  { id: 523, name: "Parma", league: "SA" },
  { id: 503, name: "Torino", league: "SA" },
  { id: 494, name: "Udinese", league: "SA" },
  { id: 495, name: "Genoa", league: "SA" },
  { id: 490, name: "Cagliari", league: "SA" },
  { id: 895, name: "Como", league: "SA" },
  { id: 504, name: "Verona", league: "SA" },
  { id: 867, name: "Lecce", league: "SA" },
  { id: 488, name: "Sassuolo", league: "SA" },
  { id: 511, name: "Empoli", league: "SA" },
  { id: 1579, name: "Monza", league: "SA" },

  // La Liga (20)
  { id: 541, name: "Real Madrid", league: "PD" },
  { id: 529, name: "Barcelona", league: "PD" },
  { id: 530, name: "Atletico Madrid", league: "PD" },
  { id: 548, name: "Real Sociedad", league: "PD" },
  { id: 531, name: "Athletic Club", league: "PD" },
  { id: 533, name: "Villarreal", league: "PD" },
  { id: 532, name: "Valencia", league: "PD" },
  { id: 536, name: "Sevilla", league: "PD" },
  { id: 543, name: "Real Betis", league: "PD" },
  { id: 547, name: "Girona", league: "PD" },
  { id: 798, name: "Mallorca", league: "PD" },
  { id: 538, name: "Celta Vigo", league: "PD" },
  { id: 727, name: "Osasuna", league: "PD" },
  { id: 546, name: "Getafe", league: "PD" },
  { id: 728, name: "Rayo Vallecano", league: "PD" },
  { id: 540, name: "Espanyol", league: "PD" },
  { id: 542, name: "Alaves", league: "PD" },
  { id: 534, name: "Las Palmas", league: "PD" },
  { id: 539, name: "Levante", league: "PD" },
  { id: 720, name: "Real Valladolid", league: "PD" },

  // Bundesliga (18)
  { id: 157, name: "Bayern Munich", league: "BL1" },
  { id: 165, name: "Borussia Dortmund", league: "BL1" },
  { id: 168, name: "Bayer Leverkusen", league: "BL1" },
  { id: 169, name: "Eintracht Frankfurt", league: "BL1" },
  { id: 160, name: "SC Freiburg", league: "BL1" },
  { id: 164, name: "Mainz 05", league: "BL1" },
  { id: 167, name: "Hoffenheim", league: "BL1" },
  { id: 163, name: "Borussia MG", league: "BL1" },
  { id: 161, name: "Wolfsburg", league: "BL1" },
  { id: 173, name: "RB Leipzig", league: "BL1" },
  { id: 172, name: "VfB Stuttgart", league: "BL1" },
  { id: 162, name: "Werder Bremen", league: "BL1" },
  { id: 182, name: "Union Berlin", league: "BL1" },
  { id: 170, name: "Augsburg", league: "BL1" },
  { id: 186, name: "St. Pauli", league: "BL1" },
  { id: 180, name: "Heidenheim", league: "BL1" },
  { id: 176, name: "Bochum", league: "BL1" },
  { id: 192, name: "Koln", league: "BL1" },

  // Ligue 1 (18)
  { id: 85, name: "PSG", league: "FL1" },
  { id: 91, name: "AS Monaco", league: "FL1" },
  { id: 81, name: "Marseille", league: "FL1" },
  { id: 80, name: "Lyon", league: "FL1" },
  { id: 79, name: "Lille", league: "FL1" },
  { id: 93, name: "Reims", league: "FL1" },
  { id: 111, name: "Le Havre", league: "FL1" },
  { id: 84, name: "Nice", league: "FL1" },
  { id: 116, name: "Lens", league: "FL1" },
  { id: 94, name: "Rennes", league: "FL1" },
  { id: 95, name: "Strasbourg", league: "FL1" },
  { id: 83, name: "Nantes", league: "FL1" },
  { id: 96, name: "Toulouse", league: "FL1" },
  { id: 106, name: "Brest", league: "FL1" },
  { id: 108, name: "Auxerre", league: "FL1" },
  { id: 82, name: "Montpellier", league: "FL1" },
  { id: 1063, name: "Saint-Etienne", league: "FL1" },
  { id: 77, name: "Angers", league: "FL1" },
];

export function getApiFootballLogoUrl(id: number): string {
  return `https://media.api-sports.io/football/teams/${id}.png`;
}

/**
 * 五大リーグのロゴをバランスよく複数列（デフォルト8列×12ロゴ）へ展開
 * PC Chrome / iPhone Safari 双方で60fpsの軽量描画を維持しつつ、画面四隅まで隙間なくカバー
 */
export function buildBackdropRows(
  rowCount = 8,
  itemsPerRow = 12
): BackdropClubLogo[][] {
  const total = BIG_FIVE_CLUB_LOGOS.length;
  const rows: BackdropClubLogo[][] = [];

  for (let r = 0; r < rowCount; r++) {
    const row: BackdropClubLogo[] = [];
    const startOffset = (r * 12) % total;
    for (let i = 0; i < itemsPerRow; i++) {
      const idx = (startOffset + i) % total;
      row.push(BIG_FIVE_CLUB_LOGOS[idx]);
    }
    rows.push(row);
  }

  return rows;
}
