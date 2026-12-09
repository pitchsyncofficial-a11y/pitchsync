import { buildBackdropRows, getApiFootballLogoUrl } from "@/lib/club-logos";

// 8列 × 12ロゴ = 五大リーグ全96クラブを重複なく1回ずつ収録（DOM数・GPU負荷を従来の約1/4へ軽量化）
const BACKDROP_ROWS = buildBackdropRows(8, 12);

const ROW_DURATIONS = [68, 80, 64, 76, 70, 84, 66, 74];

/**
 * 五大リーグ全96クラブのエンブレムロゴが斜め(-15度)に四隅まで途切れず流れる超軽量GPU背景アニメーション
 * - contain: strict によりレイアウト/ペイント再計算を隔離
 * - 複合CSSフィルタを避け、純粋な translate3d + 低opacity のみで PC Chrome / iPhone Safari とも60fps維持
 */
export function ClubLogoBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ contain: "strict" }}
    >
      {/* 柔らかいビネット（手前のUI可読性を確保） */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(6,9,19,0.2) 0%, rgba(6,9,19,0.72) 72%, rgba(6,9,19,0.94) 100%)",
        }}
      />

      {/* ビューポートを大きく上回る 165vmax × 165vmax の斜め(-15度)グリッド */}
      <div
        className="absolute left-1/2 top-1/2 flex h-[165vmax] w-[165vmax] flex-col justify-evenly opacity-[0.075] grayscale"
        style={{
          transform: "translate(-50%, -50%) rotate(-15deg) translate3d(0, 0, 0)",
        }}
      >
        {BACKDROP_ROWS.map((row, rowIndex) => {
          const reverse = rowIndex % 2 === 1;
          const duration = ROW_DURATIONS[rowIndex % ROW_DURATIONS.length];
          return (
            <div key={rowIndex} className="flex w-max overflow-visible">
              <div
                className={
                  reverse
                    ? "logo-marquee-track logo-marquee-right flex shrink-0 items-center gap-10 sm:gap-14"
                    : "logo-marquee-track logo-marquee-left flex shrink-0 items-center gap-10 sm:gap-14"
                }
                style={{
                  animationDuration: `${duration}s`,
                }}
              >
                {/* シームレスループ用に2セットを横並び描画 */}
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    className="flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14"
                  >
                    {row.map((club) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={`${dup}-${club.id}`}
                        src={getApiFootballLogoUrl(club.id)}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
