-- Bridge Buddies schema. Idempotent: safe to re-run.

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  home text not null default '',                 -- where you're from, e.g. "Mumbai, India"
  is_international boolean not null default false,
  languages text[] not null default '{}',
  interests text[] not null default '{}',
  bubbles text[] not null default '{}',          -- comfort bubbles, e.g. "Introvert", "Homesick"
  pace text not null default 'chill' check (pace in ('chill', 'social')),
  bio text not null default '' check (char_length(bio) <= 280),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references public.profiles on delete cascade,
  b uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  check (a < b),
  unique (a, b)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations on delete cascade,
  sender uuid not null references public.profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at);

-- The caller's profile id. security definer so RLS policies can use it without recursion.
create or replace function public.my_profile_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.profiles where user_id = auth.uid()
$$;

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles readable by signed-in" on public.profiles;
create policy "profiles readable by signed-in" on public.profiles for select to authenticated using (true);
drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile" on public.profiles for insert to authenticated with check (user_id = auth.uid() and not is_demo);
drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and not is_demo);

drop policy if exists "members read conversations" on public.conversations;
create policy "members read conversations" on public.conversations for select to authenticated
  using (public.my_profile_id() in (a, b));
drop policy if exists "members start conversations" on public.conversations;
create policy "members start conversations" on public.conversations for insert to authenticated
  with check (public.my_profile_id() in (a, b));

drop policy if exists "members read messages" on public.messages;
create policy "members read messages" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c where c.id = conversation_id and public.my_profile_id() in (c.a, c.b)));
drop policy if exists "members send messages" on public.messages;
create policy "members send messages" on public.messages for insert to authenticated
  with check (sender = public.my_profile_id()
    and exists (select 1 from public.conversations c where c.id = conversation_id and sender in (c.a, c.b)));

-- Demo buddies reply, so a fresh account can feel the whole loop on stage.
create or replace function public.demo_reply() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  other uuid;
  replies text[] := array[
    'Hey! So glad you reached out 😊 I''m usually free after 4 — coffee at the student center?',
    'Hi! Honestly I was hoping someone would message. Want to walk to the library together sometime?',
    'Hello! Low-key hangouts are my favourite. There''s a board game night Thursday — want to come?',
    'Hey there! Lunch this week? I know a quiet spot with great noodles 🍜'
  ];
begin
  select case when c.a = new.sender then c.b else c.a end into other
    from conversations c where c.id = new.conversation_id;
  if exists (select 1 from profiles where id = other and is_demo)
     and not exists (select 1 from profiles where id = new.sender and is_demo) then
    insert into messages (conversation_id, sender, body)
    values (new.conversation_id, other, replies[1 + floor(random() * array_length(replies, 1))::int]);
  end if;
  return new;
end $$;
drop trigger if exists demo_reply on public.messages;
create trigger demo_reply after insert on public.messages for each row execute function public.demo_reply();

do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;

insert into public.profiles (name, home, is_international, languages, interests, bubbles, pace, bio, is_demo)
select * from (values
  ('Aiko', 'Osaka, Japan', true, array['Japanese','English'], array['Anime','Cooking','Photography'], array['Introvert','New to campus','Homesick'], 'chill', 'First semester in the US. I make great onigiri and terrible small talk.', true),
  ('Diego', 'Monterrey, Mexico', true, array['Spanish','English'], array['Soccer','Music','Cooking'], array['New to campus','Night owl'], 'social', 'Looking for pickup soccer and people who like spicy food.', true),
  ('Maya', 'Detroit, Michigan', false, array['English','Spanish'], array['Hiking','Photography','Board games'], array['Introvert','Want more friends'], 'chill', 'Michigan local. Happy to show you the best quiet study spots.', true),
  ('Priya', 'Pune, India', true, array['Hindi','Marathi','English'], array['Dance','Board games','Coding'], array['Homesick','Want more friends'], 'social', 'Grad student in CS. Will trade chai for board game partners.', true),
  ('Jordan', 'Grand Rapids, Michigan', false, array['English'], array['Music','Gaming','Hiking'], array['Want more friends','Night owl'], 'chill', 'Guitar, video games, and late-night diner runs.', true)
) as v(name, home, is_international, languages, interests, bubbles, pace, bio, is_demo)
where not exists (select 1 from public.profiles where is_demo);

-- Live waves: an anonymized public feed of "Say hi" events (hometowns only), streamed on the landing page.
create table if not exists public.waves (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.conversations on delete cascade,
  from_home text not null default '',
  to_home text not null default '',
  created_at timestamptz not null default now()
);
alter table public.waves enable row level security;
drop policy if exists "waves are public" on public.waves;
create policy "waves are public" on public.waves for select to anon, authenticated using (true);

create or replace function public.record_wave() returns trigger
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id();
begin
  insert into waves (conversation_id, from_home, to_home)
  select new.id,
    (select home from profiles where id = coalesce(me, new.a)),
    (select home from profiles where id = case when coalesce(me, new.a) = new.a then new.b else new.a end);
  return new;
end $$;
drop trigger if exists record_wave on public.conversations;
create trigger record_wave after insert on public.conversations for each row execute function public.record_wave();

do $$ begin
  alter publication supabase_realtime add table public.waves;
exception when duplicate_object then null; end $$;

-- Column privileges: clients may only write the editable profile fields. id, is_demo and
-- created_at are server-owned (stops PK rotation and self-promotion to a demo buddy).
revoke insert, update on public.profiles from anon, authenticated;
grant insert (user_id, name, home, is_international, languages, interests, bubbles, pace, bio) on public.profiles to authenticated;
grant update (name, home, is_international, languages, interests, bubbles, pace, bio) on public.profiles to authenticated;
