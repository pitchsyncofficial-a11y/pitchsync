import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "利用規約 | PitchSync",
  description:
    "PitchSync の利用規約。サービス利用条件、試合日程データの正確性に関する免責事項、サービスの変更・停止等について定めています。",
};

export default function TermsOfServicePage() {
  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-transparent text-slate-100">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060913]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pitchsync-logo.png"
              alt="PitchSync"
              width={34}
              height={34}
              className="h-8 w-8 rounded-xl object-cover ring-1 ring-emerald-400/40"
            />
            <span className="text-base font-bold tracking-tight text-white">
              Pitch<span className="text-emerald-400">Sync</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/85 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/50 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>アプリへ戻る</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <article className="rounded-2xl border border-white/12 bg-slate-900/90 p-6 shadow-2xl sm:p-10">
          <div className="mb-8 border-b border-white/10 pb-6">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <FileText className="h-3.5 w-3.5" />
              <span>Terms of Service</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              利用規約
            </h1>
            <p className="mt-2 text-xs text-slate-400">
              最終更新日：2026年12月9日
            </p>
          </div>

          <div className="space-y-8 text-sm leading-relaxed text-slate-300">
            <p>
              この利用規約（以下「本規約」といいます）は、PitchSync（以下「本サービス」といいます）の利用条件を定めるものです。ユーザーは、本サービスにログインまたは利用することにより、本規約に同意したものとみなされます。
            </p>

            {/* 1 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第1条（サービスの内容および利用条件）
              </h2>
              <p>
                本サービスは、ユーザーが選択した欧州サッカークラブ、日本人選手、および日本代表の試合日程を、ユーザー自身のGoogleアカウントに紐づくGoogleカレンダー（専用サブカレンダー「PitchSync」）へ自動同期する機能を提供します。
              </p>
              <p>
                本サービスの利用にあたっては、有効なGoogleアカウントおよびGoogleカレンダーへの連携許可が必要です。ユーザーは自身の責任においてアカウントおよび認証情報を管理するものとします。
              </p>
            </section>

            {/* 2 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第2条（禁止事項）
              </h2>
              <p>ユーザーは、本サービスの利用にあたり、以下の行為をしてはなりません。</p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>法令または公序良俗に違反する行為</li>
                <li>
                  本サービスのサーバー・ネットワークまたは外部APIに過度な負荷をかける行為（不正な連続リクエスト、スクレイピング等）
                </li>
                <li>本サービスの運営を妨害するおそれのある行為</li>
                <li>他のユーザーの認証情報を不正に取得・利用する行為</li>
                <li>本サービスを商業目的で無断転載・再配布する行為</li>
              </ul>
            </section>

            {/* 3 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第3条（試合日程データ等の正確性に関する免責事項）
              </h2>
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                本サービスで同期・表示する試合日程、キックオフ時刻、対戦カード、会場、スコア、順位表、選手所属情報、および日本の主な配信先目安は、外部のスポーツデータAPI等から自動取得した情報に基づいています。
              </div>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  各リーグ・大会主催者による急な日程変更、延期、中止、放送・配信権の変更、または外部データ提供元の遅延・誤り等により、カレンダーに登録された内容と公式発表との間に差異が生じる場合があります。
                </li>
                <li>
                  本サービスは、登録される情報の完全性・正確性・最新性および特定目的への適合性を保証するものではありません。実際の観戦・視聴にあたっては、各大会・クラブおよび配信サービスの公式情報をご確認ください。
                </li>
                <li>
                  本サービスの利用または利用不能、あるいは同期データの誤り・欠落によってユーザーに生じた損害（試合の見逃し、予定の重複等を含みます）について、本サービス運営者は一切の責任を負いません。
                </li>
              </ul>
            </section>

            {/* 4 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第4条（サービスの変更・一時停止・終了）
              </h2>
              <p>
                本サービス運営者は、システム保守・障害対応、Google APIや外部スポーツデータAPIの仕様変更・レート制限変更、その他運営上の都合により、ユーザーへの事前通知なく本サービスの全部または一部の内容を変更、一時停止、または提供終了することができるものとします。
              </p>
              <p>
                これらによりユーザーに生じた不利益または損害について、運営者は一切の責任を負いません。
              </p>
            </section>

            {/* 5 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第5条（知的財産権）
              </h2>
              <p>
                本サービス上に表示される各リーグ、クラブ、エンブレム、選手名等に関する商標権・著作権その他の権利は、それぞれの正当な権利者に帰属します。本サービスは各リーグ・クラブ・放送事業者と公式に提携するものではありません。
              </p>
            </section>

            {/* 6 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                第6条（利用規約の変更および準拠法）
              </h2>
              <p>
                本サービス運営者は、必要と判断した場合には、ユーザーへの個別通知なく本規約を改定できるものとします。変更後の本規約は、本ページへ掲載した時点から効力を生じます。本規約の解釈にあたっては、日本法を準拠法とします。
              </p>
            </section>
          </div>
        </article>
      </main>

      {/* フッター */}
      <footer className="border-t border-white/10 bg-[#050810]/92 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-400 sm:flex-row sm:px-6">
          <p className="font-semibold">PitchSync</p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="text-slate-400 transition hover:text-white hover:underline"
            >
              プライバシーポリシー
            </Link>
            <Link
              href="/terms"
              className="text-emerald-400 hover:underline"
            >
              利用規約
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
