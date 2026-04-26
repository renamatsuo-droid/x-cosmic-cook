-- Supabase Dashboard → SQL Editor に貼って実行してください

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  content text not null check (char_length(content) between 1 and 280),
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_desc on public.posts (created_at desc);

alter table public.posts enable row level security;

drop policy if exists "anyone can read posts" on public.posts;
create policy "anyone can read posts" on public.posts
  for select using (true);

drop policy if exists "auth users insert own posts" on public.posts;
create policy "auth users insert own posts" on public.posts
  for insert with check (auth.uid() = user_id);

drop policy if exists "owner can delete own posts" on public.posts;
create policy "owner can delete own posts" on public.posts
  for delete using (auth.uid() = user_id);

-- リアルタイム購読を有効化
alter publication supabase_realtime add table public.posts;
