import { buildBackdropRows, getApiFootballLogoUrl } from "@/lib/club-logos";

const BACKDROP_ROWS = buildBackdropRows(8, 12);
const ROW_DURATIONS = [72, 84, 68, 80, 74, 88, 70, 78];

/**
 * 控えめなダークモノトーン背景アニメーション（手前のカードとクラブエンブレムを引き立てる低コントラスト仕様）
 */
export function ClubLogoBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      style={{ contain: "strict" }}
    >
      {/* 柔らかいモノトーンビネット */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(17,17,19,0.55) 0%, rgba(17,17,19,0.88) 70%, rgba(17,17,19,0.98) 100%)",
        }}
      />

      <div
        className="absolute left-1/2 top-1/2 flex h-[165vmax] w-[165vmax] flex-col justify-evenly opacity-[0.04] grayscale"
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
