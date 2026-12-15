-- PitchSync: 今週の欧州サッカー観戦＆日本語実況・配信ガイド用テーブル
-- Supabase Dashboard > SQL Editor にそのまま貼り付けて実行してください。

create table if not exists public.match_guides (
  id uuid primary key default gen_random_uuid(),
  fixture_id bigint unique,
  league_key text not null check (league_key in ('premier', 'serie_a', 'la_liga', 'bundesliga', 'uefa')),
  league_name text not null,
  kickoff_at timestamptz not null,
  home_team text not null,
  away_team text not null,
  japanese_players text[] not null default '{}',
  broadcasters text[] not null default '{}',
  audio_type text not null default 'tbd' check (audio_type in ('jp', 'local', 'tbd')),
  commentator text,
  analyst text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_match_guides_kickoff_at
  on public.match_guides (kickoff_at asc);

create index if not exists idx_match_guides_league_kickoff
  on public.match_guides (league_key, kickoff_at asc);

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
-- SELECT のみ未ログイン含む全ユーザーに許可し、INSERT / UPDATE / DELETE は Service Role Key 経由のみ許可
alter table public.match_guides enable row level security;

drop policy if exists "Allow public read access on match_guides" on public.match_guides;
create policy "Allow public read access on match_guides"
  on public.match_guides
  for select
  to anon, authenticated
  using (true);
