/**
 * 初回ロード・セッション確認用リッチスプラッシュ画面
 * （RootLayout常駐の全面五大リーグ斜めロゴ背景の上へ重ねて表示）
 */
export function SplashScreen() {
  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col items-center justify-center overflow-hidden bg-transparent px-6 py-12 pt-[calc(3rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))]">
      {/* 中央のエメラルドグロー */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[100px]" />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        {/* PitchSync ロゴアイコン（発光アクセント付き） */}
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-[22px] border border-emerald-400/40 bg-gradient-to-br from-[#061c18] via-[#06382b] to-[#040a10] shadow-[0_0_45px_-6px_rgba(16,185,129,0.65)] backdrop-blur-xl">
          <svg
            width="54"
            height="54"
            viewBox="0 0 142 142"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect
              x="13"
              y="22"
              width="116"
              height="98"
              rx="14"
              stroke="#34d399"
              strokeWidth="4"
              fill="rgba(16, 185, 129, 0.14)"
            />
            <line
              x1="71"
              y1="22"
              x2="71"
              y2="120"
              stroke="#10b981"
              strokeOpacity="0.85"
              strokeWidth="3.2"
            />
            <path
              d="M13 48H31C33.2 48 35 49.8 35 52V90C35 92.2 33.2 94 31 94H13"
              stroke="#34d399"
              strokeOpacity="0.7"
              strokeWidth="3"
            />
            <path
              d="M129 48H111C108.8 48 107 49.8 107 52V90C107 92.2 108.8 94 111 94H129"
              stroke="#34d399"
              strokeOpacity="0.7"
              strokeWidth="3"
            />
            <circle
              cx="71"
              cy="71"
              r="21"
              stroke="#34d399"
              strokeWidth="3.6"
              fill="rgba(4, 12, 16, 0.72)"
            />
            <circle cx="71" cy="71" r="5.5" fill="#6ee7b7" />
          </svg>
        </div>

        {/* ブランドタイトル */}
        <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_0_24px_rgba(16,185,129,0.4)]">
          Pitch<span className="text-emerald-400">Sync</span>
        </h1>

        {/* 英語メインコピー */}
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.26em] text-emerald-300/95 sm:text-sm">
          SYNCING YOUR MATCHDAY...
        </p>

        {/* 日本語サブテキスト */}
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
          欧州5大リーグの最新スケジュールを準備しています
        </p>

        {/* ピッチラインをイメージしたプログレスバー */}
        <div className="mt-7 w-full max-w-[260px]">
          <div className="relative h-2 w-full overflow-hidden rounded-full border border-emerald-400/30 bg-slate-950/80 shadow-inner">
            {/* 中央ハーフウェーラインの目盛り */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[1.5px] -translate-x-1/2 bg-emerald-300/35" />
            <div className="pitch-progress-bar h-full w-1/2 rounded-full bg-gradient-to-r from-emerald-500/30 via-emerald-400 to-teal-300 shadow-[0_0_16px_rgba(52,211,153,0.9)]" />
          </div>
        </div>
      </div>
    </div>
  );
}
