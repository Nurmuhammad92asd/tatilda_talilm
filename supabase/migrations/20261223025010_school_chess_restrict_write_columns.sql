revoke insert,update on public.school_chess_games from authenticated;
grant insert(white_name) on public.school_chess_games to authenticated;
grant update(black_id,black_name,moves) on public.school_chess_games to authenticated;