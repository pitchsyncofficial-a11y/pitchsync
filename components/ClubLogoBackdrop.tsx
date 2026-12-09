import { buildBackdropRows, getApiFootballLogoUrl } from "@/lib/club-logos";

const BACKDROP_ROWS = buildBackdropRows(16, 24);

const ROW_DURATIONS = [
  78, 92, 72, 88, 82, 96, 74, 90, 80, 94, 76, 86, 84, 98, 70, 88,
];

/**
 * 五大リーグ全クラブのエンブレムロゴが斜め(-15度)に画面四隅まで途切れず流れる軽量GPU背景アニメーション
 */
export function ClubLogoBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 柔らかいラジアルビネット（手前の文字可読性を確保） */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(6,9,19,0.22) 0%, rgba(6,9,19,0.72) 72%, rgba(6,9,19,0.92) 100%)",
        }}
      />

      {/* ビューポートを大きく上回る 180vmax x 180vmax の斜め(-15度)グリッドを中央配置 */}
      <div
        className="absolute left-1/2 top-1/2 flex h-[180vmax] w-[180vmax] flex-col justify-center gap-5 sm:gap-6 opacity-[0.085] grayscale brightness-125 contrast-110"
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
                    ? "logo-marquee-track logo-marquee-right flex shrink-0 items-center gap-5 sm:gap-7"
                    : "logo-marquee-track logo-marquee-left flex shrink-0 items-center gap-5 sm:gap-7"
                }
                style={{
                  animationDuration: `${duration}s`,
                }}
              >
                {/* シームレス無限ループ用に2セットを横並び描画 */}
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    className="flex shrink-0 items-center gap-5 pr-5 sm:gap-7 sm:pr-7"
                  >
                    {row.map((club, idx) => (
                      <div
                        key={`${dup}-${rowIndex}-${idx}-${club.id}`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-2 sm:h-14 sm:w-14"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getApiFootballLogoUrl(club.id)}
                          alt=""
                          width={38}
                          height={38}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-contain"
                        />
                      </div>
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
