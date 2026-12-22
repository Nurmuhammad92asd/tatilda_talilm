-- Owner-only; run BEFORE real enrollment, never alter used assessments.
begin;
do $$ begin
 if exists(select 1 from public.school_submissions) or exists(select 1 from public.school_profiles) then
  raise exception 'Starter shuffle only allowed before enrollment';
 end if;
end $$;
with ranked as materialized (
 select q.id,opt.value,opt.ordinality-1 old_index,
 (row_number() over(partition by q.id order by random())-1)::smallint new_index,k.correct_option
 from public.school_questions q
 join public.school_activities a on a.id=q.activity_id and a.author_id is null
 join tatil_private.answer_keys k on k.question_id=q.id
 cross join lateral jsonb_array_elements(q.options) with ordinality opt(value,ordinality)
), packed as materialized (
 select id,jsonb_agg(value order by new_index) options,max(new_index) filter(where old_index=correct_option) new_key
 from ranked group by id
), updated as (
 update public.school_questions q set options=p.options from packed p where q.id=p.id returning q.id
)
update tatil_private.answer_keys k set correct_option=p.new_key
 from packed p join updated u on u.id=p.id where k.question_id=p.id;
commit;
