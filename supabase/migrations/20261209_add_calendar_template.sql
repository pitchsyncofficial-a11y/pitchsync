-- PitchSync: ユーザーごとのカレンダー予定文言テンプレート設定カラム追加マイグレーション
-- ※ アプリ側は既存カラム互換フォールバックも備えているため、未適用環境でも動作します。

alter table public.user_settings
  add column if not exists calendar_template jsonb default null;

comment on column public.user_settings.calendar_template is
  'カレンダー予定タイトル・説明文のカスタムテンプレート設定 ({ showTitleTags, titleTemplate, descriptionTemplate })';
