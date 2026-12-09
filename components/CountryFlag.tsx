"use client";

export type FlagCode =
  | "ENG"
  | "IT"
  | "ES"
  | "DE"
  | "FR"
  | "NL"
  | "JP"
  | "PT"
  | "BE"
  | "SCT"
  | "EU";

interface CountryFlagProps {
  /** 国コード・リーグコード・国名（例: "ENG", "GB", "PL", "IT", "SA", "ES", "PD", "DE", "BL1", "FR", "FL1", "NL", "JP"） */
  code: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CountryFlagProps["size"]>, string> = {
  xs: "w-[15px] h-[10px]",
  sm: "w-[18px] h-[12px]",
  md: "w-[22px] h-[15px]",
};

function resolveFlagCode(raw: string): FlagCode {
  const key = raw.trim().toUpperCase();
  switch (key) {
    case "ENG":
    case "EN":
    case "GB":
    case "GB-ENG":
    case "PL":
    case "ENGLAND":
      return "ENG";
    case "IT":
    case "SA":
    case "ITALY":
      return "IT";
    case "ES":
    case "PD":
    case "SPAIN":
      return "ES";
    case "DE":
    case "BL1":
    case "GERMANY":
      return "DE";
    case "FR":
    case "FL1":
    case "FRANCE":
      return "FR";
    case "NL":
    case "DED":
    case "NETHERLANDS":
      return "NL";
    case "JP":
    case "JPN":
    case "JAPAN":
      return "JP";
    case "PT":
    case "PPL":
    case "PORTUGAL":
      return "PT";
    case "BE":
    case "BELGIUM":
      return "BE";
    case "SCT":
    case "GB-SCT":
    case "SCOTLAND":
      return "SCT";
    case "EU":
    case "CL":
    case "EL":
    case "UECL":
    default:
      return "EU";
  }
}

const FLAG_LABELS: Record<FlagCode, string> = {
  ENG: "イングランド",
  IT: "イタリア",
  ES: "スペイン",
  DE: "ドイツ",
  FR: "フランス",
  NL: "オランダ",
  JP: "日本",
  PT: "ポルトガル",
  BE: "ベルギー",
  SCT: "スコットランド",
  EU: "欧州",
};

/**
 * OS依存の絵文字を使わず、Windows / macOS / iOS すべてで同一サイズ・鮮明に表示する統一SVG国旗アイコン
 */
export function CountryFlag({
  code,
  size = "sm",
  className = "",
}: CountryFlagProps) {
  const flag = resolveFlagCode(code);
  const label = FLAG_LABELS[flag];

  return (
    <span
      role="img"
      aria-label={`${label}国旗`}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[2.5px] ring-1 ring-white/25 shadow-[0_1px_2px_rgba(0,0,0,0.45)] align-middle ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg
        viewBox="0 0 24 16"
        className="h-full w-full block"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {flag === "ENG" && (
          <>
            {/* イングランド: セントジョージ・クロス */}
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect x="10.2" y="0" width="3.6" height="16" fill="#CE1124" />
            <rect x="0" y="6.2" width="24" height="3.6" fill="#CE1124" />
          </>
        )}

        {flag === "IT" && (
          <>
            {/* イタリア */}
            <rect x="0" y="0" width="8" height="16" fill="#009246" />
            <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" y="0" width="8" height="16" fill="#CE2B37" />
          </>
        )}

        {flag === "ES" && (
          <>
            {/* スペイン */}
            <rect x="0" y="0" width="24" height="4" fill="#AA151B" />
            <rect x="0" y="4" width="24" height="8" fill="#F1BF00" />
            <rect x="0" y="12" width="24" height="4" fill="#AA151B" />
            {/* 簡略化紋章 */}
            <rect
              x="5.6"
              y="5.8"
              width="2.8"
              height="4.4"
              rx="0.6"
              fill="#AA151B"
            />
            <rect x="6.2" y="6.5" width="1.6" height="1.4" fill="#F1BF00" />
          </>
        )}

        {flag === "DE" && (
          <>
            {/* ドイツ */}
            <rect x="0" y="0" width="24" height="5.34" fill="#111827" />
            <rect x="0" y="5.33" width="24" height="5.34" fill="#DD0000" />
            <rect x="0" y="10.66" width="24" height="5.34" fill="#FFCE00" />
          </>
        )}

        {flag === "FR" && (
          <>
            {/* フランス */}
            <rect x="0" y="0" width="8" height="16" fill="#002395" />
            <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
            <rect x="16" y="0" width="8" height="16" fill="#ED2939" />
          </>
        )}

        {flag === "NL" && (
          <>
            {/* オランダ */}
            <rect x="0" y="0" width="24" height="5.34" fill="#AE1C28" />
            <rect x="0" y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect x="0" y="10.66" width="24" height="5.34" fill="#21468B" />
          </>
        )}

        {flag === "JP" && (
          <>
            {/* 日本 */}
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4.6" fill="#BC002D" />
          </>
        )}

        {flag === "PT" && (
          <>
            {/* ポルトガル */}
            <rect x="0" y="0" width="9.6" height="16" fill="#006600" />
            <rect x="9.6" y="0" width="14.4" height="16" fill="#FF0000" />
            <circle cx="9.6" cy="8" r="3" fill="#FFCC00" />
            <rect x="8.3" y="6.6" width="2.6" height="2.8" rx="0.5" fill="#FFFFFF" />
          </>
        )}

        {flag === "BE" && (
          <>
            {/* ベルギー */}
            <rect x="0" y="0" width="8" height="16" fill="#111827" />
            <rect x="8" y="0" width="8" height="16" fill="#FAE042" />
            <rect x="16" y="0" width="8" height="16" fill="#ED2939" />
          </>
        )}

        {flag === "SCT" && (
          <>
            {/* スコットランド */}
            <rect width="24" height="16" fill="#005EB8" />
            <path
              d="M0 0L24 16M24 0L0 16"
              stroke="#FFFFFF"
              strokeWidth="3.2"
            />
          </>
        )}

        {flag === "EU" && (
          <>
            {/* 欧州 */}
            <rect width="24" height="16" fill="#003399" />
            <circle
              cx="12"
              cy="8"
              r="4.5"
              fill="none"
              stroke="#FFCC00"
              strokeWidth="1.2"
              strokeDasharray="1.1 1.25"
            />
          </>
        )}
      </svg>
    </span>
  );
}
