import { buildBackdropRows, getApiFootballLogoUrl } from "@/lib/club-logos";

const BACKDROP_ROWS = buildBackdropRows(6);

const ROW_DURATIONS = [62, 74, 58, 78, 66, 70];

/**
 * 五大リーグ全クラブのエンブレムロゴが斜め(-15度)に無限ループする軽量GPU背景アニメーション
 */
export function ClubLogoBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 上下の柔らかいビネットグラデーション */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(6,9,19,0.25) 0%, rgba(6,9,19,0.82) 78%, rgba(6,9,19,0.96) 100%)",
        }}
      />

      {/* 斜め(-15度)に傾いた複数列グリッド */}
      <div
        className="absolute -inset-x-[24%] -inset-y-[22%] flex flex-col justify-center gap-6 sm:gap-8 opacity-[0.08] grayscale contrast-110"
        style={{
          transform: "rotate(-15deg) translate3d(0, 0, 0)",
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
                    ? "logo-marquee-track logo-marquee-right flex shrink-0 items-center gap-7 sm:gap-10"
                    : "logo-marquee-track logo-marquee-left flex shrink-0 items-center gap-7 sm:gap-10"
                }
                style={{
                  animationDuration: `${duration}s`,
                }}
              >
                {/* シームレスループ用に2セットを横並び描画 */}
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    className="flex shrink-0 items-center gap-7 sm:gap-10 pr-7 sm:pr-10"
                  >
                    {row.map((club) => (
                      <div
                        key={`${dup}-${club.id}`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] p-2 sm:h-14 sm:w-14"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getApiFootballLogoUrl(club.id)}
                          alt=""
                          width={40}
                          height={40}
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
