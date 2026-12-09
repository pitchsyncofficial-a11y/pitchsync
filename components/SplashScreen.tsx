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
        {/* PitchSync 公式ロゴアイコン（発光アクセント付き） */}
        <div className="relative mb-6 overflow-hidden rounded-[24px] ring-1 ring-emerald-400/45 shadow-[0_0_48px_-4px_rgba(16,185,129,0.7)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/pitchsync-logo.png"
            alt="PitchSync"
            width={96}
            height={96}
            className="h-24 w-24 object-cover"
          />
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
