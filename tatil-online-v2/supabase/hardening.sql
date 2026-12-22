begin;
create index school_activities_author_idx on public.school_activities(author_id);
create index school_activities_class_idx on public.school_activities(class_id);
create index school_invites_creator_idx on tatil_private.invites(created_by);
create policy answer_keys_no_client_access on tatil_private.answer_keys for all to authenticated using(false) with check(false);
create policy invites_no_client_access on tatil_private.invites for all to authenticated using(false) with check(false);
commit;
