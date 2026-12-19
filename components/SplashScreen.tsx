/**
 * 初回ロード・セッション確認用モノトーンスプラッシュ画面（CalcioNote）
 */
export function SplashScreen() {
  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col items-center justify-center overflow-hidden bg-[#111113] px-6 py-12 pt-[calc(3rem+env(safe-area-inset-top))] pb-[calc(3rem+env(safe-area-inset-bottom))]">
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <div className="mb-4 inline-flex items-center rounded-md border border-[#2E2E32] bg-[#1A1A1D] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A1A1AA]">
          SERIE A &amp; CALCIO MEDIA
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-[#F4F4F5]">
          Calcio<span className="font-light text-[#A1A1AA]">Note</span>
        </h1>

        <p className="mt-3 text-xs font-medium tracking-wider text-[#A1A1AA]">
          カルチョノートを読み込んでいます...
        </p>

        <div className="mt-6 w-full max-w-[220px]">
          <div className="relative h-1 w-full overflow-hidden rounded-full bg-[#27272A]">
            <div className="pitch-progress-bar h-full w-1/2 rounded-full bg-[#F4F4F5]" />
          </div>
        </div>
      </div>
    </div>
  );
}
