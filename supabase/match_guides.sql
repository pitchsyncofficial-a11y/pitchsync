-- CalcioNote（カルチョノート）: 試合日程・日本語実況・配信ガイド用テーブル（完全版）
-- 新規作成・既存テーブルからの拡張どちらでもそのまま Supabase SQL Editor で実行できます。

create table if not exists public.match_guides (
  id uuid primary key default gen_random_uuid(),
  fixture_id bigint unique,
  league_key text not null,
  league_name text not null,
  kickoff_at timestamptz not null,
  home_team text not null,
  away_team text not null,
  home_logo text,
  away_logo text,
  is_italian_club boolean not null default false,
  round_label text,
  japanese_players text[] not null default '{}',
  broadcasters text[] not null default '{}',
  audio_type text not null default 'tbd',
  commentator text,
  analyst text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 既存テーブルがある場合の追加カラム補完（冪等）
alter table public.match_guides add column if not exists home_logo text;
alter table public.match_guides add column if not exists away_logo text;
alter table public.match_guides add column if not exists is_italian_club boolean not null default false;
alter table public.match_guides add column if not exists round_label text;

-- league_key / audio_type 制約の最新化（coppa_italia も許容）
alter table public.match_guides drop constraint if exists match_guides_league_key_check;
alter table public.match_guides
  add constraint match_guides_league_key_check
  check (league_key in ('premier', 'serie_a', 'la_liga', 'bundesliga', 'uefa', 'coppa_italia'));

alter table public.match_guides drop constraint if exists match_guides_audio_type_check;
alter table public.match_guides
  add constraint match_guides_audio_type_check
  check (audio_type in ('jp', 'local', 'tbd'));

-- インデックス
create index if not exists idx_match_guides_kickoff_at
  on public.match_guides (kickoff_at asc);

create index if not exists idx_match_guides_league_kickoff
  on public.match_guides (league_key, kickoff_at asc);

create index if not exists idx_match_guides_italian_kickoff
  on public.match_guides (is_italian_club, kickoff_at asc);

-- updated_at 自動更新トリガー
create or replace function public.set_match_guides_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_match_guides_updated_at on public.match_guides;
create trigger trg_match_guides_updated_at
  before update on public.match_guides
  for each row
  execute function public.set_match_guides_updated_at();

-- RLS（Row Level Security）設定
-- SELECT は未ログイン含む全ユーザーに許可し、INSERT / UPDATE / DELETE は Service Role Key 経由のみ許可
alter table public.match_guides enable row level security;

drop policy if exists "Allow public read access on match_guides" on public.match_guides;
create policy "Allow public read access on match_guides"
  on public.match_guides
  for select
  to anon, authenticated
  using (true);
