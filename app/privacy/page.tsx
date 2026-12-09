import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "プライバシーポリシー | PitchSync",
  description:
    "PitchSync のプライバシーポリシー。Google OAuth認証および Google Calendar API の利用目的、Limited Use 要件の遵守、データ削除方法について定めています。",
};

export default function PrivacyPolicyPage() {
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
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Privacy Policy</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              プライバシーポリシー
            </h1>
            <p className="mt-2 text-xs text-slate-400">
              最終更新日：2026年12月9日
            </p>
          </div>

          <div className="space-y-8 text-sm leading-relaxed text-slate-300">
            <p>
              PitchSync（以下「本サービス」といいます）は、欧州サッカーおよび日本代表の試合日程をユーザーのGoogleカレンダーへ自動同期するWebアプリケーションです。本サービスにおけるユーザーの個人情報およびGoogleユーザーデータの取り扱いについて、以下の通りプライバシーポリシーを定めます。
            </p>

            {/* 1 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                1. 取得する情報と利用目的
              </h2>
              <p>
                本サービスでは、Google OAuth 2.0 認証およびサービス利用を通じて、以下の情報を取得・利用します。
              </p>
              <ul className="list-disc space-y-2 pl-5 text-slate-300">
                <li>
                  <strong className="text-white">
                    Googleアカウント情報（メールアドレス・基本プロフィール情報・ユーザーID）：
                  </strong>
                  ユーザーの識別、ログイン状態の維持、およびユーザーごとの設定データを安全に管理する目的のみに利用します。
                </li>
                <li>
                  <strong className="text-white">
                    アプリ内の同期設定データ：
                  </strong>
                  ユーザーが選択したお気に入りクラブ、フォロー選手、予定のカラー設定、カスタム文言テンプレート、およびキックオフ前の通知設定を保存し、定期的な自動同期を実行するために利用します。
                </li>
                <li>
                  <strong className="text-white">
                    Google OAuth リフレッシュトークンおよび専用カレンダーID：
                  </strong>
                  ユーザーがログインしていない時間帯にも毎朝・毎晩の定期自動同期（日程変更・スコア反映）を実行する目的のみに、暗号化通信（HTTPS/TLS）のもとアクセス制限されたデータベースへ安全に保管します。
                </li>
              </ul>
            </section>

            {/* 2 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                2. Google Calendar API の利用目的と厳格な利用制限
              </h2>
              <p>
                本サービスは、Google Calendar API（専用サブカレンダーの作成および{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-emerald-300">
                  calendar.events
                </code>{" "}
                を含むカレンダー権限）を、以下の目的に限定して利用します。
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  ユーザーのGoogleカレンダー内に、本サービス専用のサブカレンダー「PitchSync」を作成・特定すること。
                </li>
                <li>
                  ユーザーが選択したクラブ・選手・日本代表の試合日程を、専用サブカレンダーへ新規追加・日時やスコアの更新・選択解除時の削除を行うこと。
                </li>
              </ul>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-100">
                本サービスは、ユーザーのプライベートな予定や他カレンダーの既存イベントを読み取り・解析・保存することは一切行いません。また、Google API を通じて取得したデータを広告配信、マーケティング、AIモデルの学習、または第三者への提供・販売に利用することは一切ありません。
              </div>
            </section>

            {/* 3 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                3. Google API Services User Data Policy（Limited Use 要件）の遵守
              </h2>
              <p>
                本サービスによる Google API から受け取った情報の利用および他アプリへの転送は、
                <a
                  href="https://developers.google.com/terms/api-services-user-data-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                >
                  Google API Services User Data Policy
                </a>
                （Limited Use 要件を含む）を完全に遵守します。
              </p>
              <p className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5 font-mono text-xs text-slate-300">
                PitchSync&apos;s use and transfer to any other app of
                information received from Google APIs will adhere to the Google
                API Services User Data Policy, including the Limited Use
                requirements.
              </p>
            </section>

            {/* 4 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                4. 第三者提供および外部サービス
              </h2>
              <p>
                本サービスは、法令に基づく場合を除き、ユーザーの個人情報を第三者へ提供・開示しません。なお、本サービスの認証および設定データの安全な保管には Supabase、ホスティングには Vercel を利用しています。
              </p>
            </section>

            {/* 5 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                5. データの削除およびGoogle連携の取り消し方法
              </h2>
              <p>
                ユーザーはいつでも以下の方法で、本サービスへのアクセス権限の取り消しや同期データの削除を行うことができます。
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-white">
                    Googleアカウントからのアクセス権取り消し：
                  </strong>
                  <a
                    href="https://myaccount.google.com/permissions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                  >
                    Google アカウントのセキュリティ設定（サードパーティのアクセス権）
                  </a>
                  から「PitchSync」を選択し、アクセス権をいつでも削除できます。取り消し後、本サービスはユーザーのGoogleカレンダーへ一切アクセスできなくなります。
                </li>
                <li>
                  <strong className="text-white">
                    登録済み予定の削除：
                  </strong>
                  アプリ内でクラブ・選手の選択を解除して「今すぐ同期」を実行すると、該当する同期済み予定がGoogleカレンダーおよび同期履歴から自動削除されます。また、Googleカレンダー側の設定から専用サブカレンダー「PitchSync」自体をいつでも削除できます。
                </li>
                <li>
                  <strong className="text-white">
                    アプリからのログアウト：
                  </strong>
                  設定タブ内の「ログアウト」ボタンからいつでもセッションを終了できます。
                </li>
              </ul>
            </section>

            {/* 6 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-5 w-1 rounded-full bg-emerald-400" />
                6. プライバシーポリシーの変更
              </h2>
              <p>
                本ポリシーの内容は、法令の改正や本サービスの機能変更等に応じて、予告なく改定することがあります。変更後のプライバシーポリシーは、本ページに掲載した時点から効力を生じるものとします。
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
              className="text-emerald-400 hover:underline"
            >
              プライバシーポリシー
            </Link>
            <Link
              href="/terms"
              className="text-slate-400 transition hover:text-white hover:underline"
            >
              利用規約
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
