
create table public.school_chess_games (
 id uuid primary key default gen_random_uuid(),
 white_id uuid not null default auth.uid(),
 black_id uuid,
 white_name text not null check (char_length(white_name) between 3 and 80 and white_name ~ '[^[:space:]]+[[:space:]]+[^[:space:]]+'),
 black_name text check (char_length(black_name) between 3 and 80 and black_name ~ '[^[:space:]]+[[:space:]]+[^[:space:]]+'),
 moves text[] not null default '{}',
 updated_at timestamptz not null default now(),
 check ((black_id is null) = (black_name is null)),
 check (black_id is distinct from white_id),
 check (cardinality(moves) <= 600)
);
create index school_chess_games_recent on public.school_chess_games(updated_at desc);
alter table public.school_chess_games enable row level security;
revoke all on public.school_chess_games from anon, authenticated;
grant select(id,white_name,black_name,moves,updated_at) on public.school_chess_games to anon;
grant select,insert,update on public.school_chess_games to authenticated;
create policy chess_read on public.school_chess_games for select to anon,authenticated using (true);
create policy chess_create on public.school_chess_games for insert to authenticated with check (white_id=(select auth.uid()) and black_id is null and cardinality(moves)=0);
create policy chess_edit on public.school_chess_games for update to authenticated using (white_id=(select auth.uid()) or black_id=(select auth.uid()) or black_id is null) with check (white_id=(select auth.uid()) or black_id=(select auth.uid()));
create function public.school_chess_guard() returns trigger language plpgsql set search_path = '' as $$
declare player uuid := auth.uid(); n integer := cardinality(old.moves);
begin
 if player is null or new.id is distinct from old.id or new.white_id is distinct from old.white_id or new.white_name is distinct from old.white_name then raise exception 'Not allowed'; end if;
 if old.black_id is null then
  if player=old.white_id or new.black_id is distinct from player or new.black_name is null or new.moves is distinct from old.moves then raise exception 'Seat unavailable'; end if;
 else
  if new.black_id is distinct from old.black_id or new.black_name is distinct from old.black_name or player is distinct from (case when n%2=0 then old.white_id else old.black_id end) then raise exception 'Not your turn'; end if;
  if cardinality(new.moves)<>n+1 or new.moves is distinct from array_append(old.moves,new.moves[n+1]) or new.moves[n+1] is null or new.moves[n+1] !~ '^[a-h][1-8][a-h][1-8][qrbn]?$' then raise exception 'Invalid move'; end if;
 end if;
 new.updated_at=now();
 return new;
end; $$;
revoke all on function public.school_chess_guard() from public,anon,authenticated;
create trigger school_chess_guard before update on public.school_chess_games for each row execute function public.school_chess_guard();
alter publication supabase_realtime add table public.school_chess_games;
