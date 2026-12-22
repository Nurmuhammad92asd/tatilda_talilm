begin;
-- Reversible withdrawal of a published activity. Existing submissions are preserved.
alter table public.school_activities add column archived_at timestamptz;
create function tatil_private.can_read_archived(a_id uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.school_profiles p where p.id=auth.uid() and p.active and p.role in ('teacher','admin'))
 or exists(select 1 from public.school_submissions s where s.activity_id=a_id and s.student_id=auth.uid())
$$;
revoke execute on function tatil_private.can_read_archived(uuid) from public,anon,authenticated;
grant execute on function tatil_private.can_read_archived(uuid) to authenticated;
drop policy activities_scoped on public.school_activities;
create policy activities_scoped on public.school_activities for select to authenticated
 using (published_at<=now() and tatil_private.can_see_activity(grade,class_id) and (archived_at is null or tatil_private.can_read_archived(id)));
create function tatil_private.set_activity_archived(p_id uuid,p_archived boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if p_archived is null then raise exception 'INVALID_ARCHIVE_STATUS'; end if;
 update public.school_activities a set archived_at=case when p_archived then now() else null end
 where a.id=p_id and (tatil_private.is_admin() or (a.author_id=auth.uid() and a.class_id is not null and tatil_private.can_manage(a.class_id)));
 if not found then raise exception 'FORBIDDEN'; end if;
end $$;
create function public.set_activity_archived(p_id uuid,p_archived boolean) returns void language sql security invoker set search_path='' as $$select tatil_private.set_activity_archived(p_id,p_archived)$$;
revoke execute on function tatil_private.set_activity_archived(uuid,boolean),public.set_activity_archived(uuid,boolean) from public,anon,authenticated;
grant execute on function tatil_private.set_activity_archived(uuid,boolean),public.set_activity_archived(uuid,boolean) to authenticated;

create or replace function tatil_private.submit_activity(p_activity uuid,p_answers jsonb,p_text text)
 returns public.school_submissions language plpgsql security definer set search_path='' as $$
declare p public.school_profiles; a public.school_activities; q record; total int:=0; hits int:=0; answer text; result public.school_submissions;
begin
 select * into p from public.school_profiles where id=auth.uid() and active and role='student' for share;
 if not found or not tatil_private.is_member() then raise exception 'FORBIDDEN'; end if;
 select * into a from public.school_activities where id=p_activity and archived_at is null and published_at<=now() for share;
 if not found or not tatil_private.can_see_activity(a.grade,a.class_id) then raise exception 'ACTIVITY_NOT_AVAILABLE'; end if;
 if a.due_at is not null and a.due_at<now() then raise exception 'DEADLINE_PASSED'; end if;
 if exists(select 1 from public.school_submissions where activity_id=p_activity and student_id=p.id) then raise exception 'ALREADY_SUBMITTED'; end if;
 if a.kind='assignment' then
  if char_length(trim(coalesce(p_text,''))) not between 5 and 6000 then raise exception 'INVALID_ANSWER'; end if;
  insert into public.school_submissions(activity_id,student_id,class_id,answer_text) values(a.id,p.id,p.class_id,trim(p_text)) returning * into result;
 else
  if jsonb_typeof(p_answers) is distinct from 'object' then raise exception 'INVALID_ANSWERS'; end if;
  for q in select sq.id,sq.options,k.correct_option from public.school_questions sq join tatil_private.answer_keys k on k.question_id=sq.id where sq.activity_id=a.id loop
   total:=total+1; answer:=p_answers->>q.id::text;
   if coalesce(answer,'') !~ '^[0-5]$' then raise exception 'ANSWER_ALL_QUESTIONS'; end if;
   if answer::int>=jsonb_array_length(q.options) then raise exception 'INVALID_ANSWER'; end if;
   if answer::int=q.correct_option then hits:=hits+1; end if;
  end loop;
  if total=0 or (select count(*) from jsonb_object_keys(p_answers))<>total then raise exception 'INVALID_ANSWERS'; end if;
  insert into public.school_submissions(activity_id,student_id,class_id,score,correct_count,total_questions,graded_at)
  values(a.id,p.id,p.class_id,round(hits*100.0/total)::smallint,hits,total,now()) returning * into result;
 end if;
 return result;
exception when unique_violation then raise exception 'ALREADY_SUBMITTED';
end $$;

create or replace function tatil_private.ranking() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; my_class text; my_role text;
begin
 if not tatil_private.is_member() then raise exception 'FORBIDDEN'; end if;
 select class_id,role into my_class,my_role from public.school_profiles where id=auth.uid();
 with eligible as (
  select p.id,p.alias,p.class_id,p.leaderboard_opt_in,
   count(a.id) as opportunities,
   coalesce(sum(s.score),0) as points,
   count(s.id) filter(where s.score is not null) as completed, count(s.id) filter(where s.score is null) as pending
  from public.school_profiles p join public.school_classes c on c.id=p.class_id and c.active
  left join public.school_activities a on a.grade=c.grade and (a.class_id is null or a.class_id=p.class_id)
     and a.archived_at is null and a.published_at<=now() and (a.due_at is null or a.due_at>=p.created_at)
  left join public.school_submissions s on s.student_id=p.id and s.activity_id=a.id
  where p.active and p.role='student' group by p.id,p.alias,p.class_id,p.leaderboard_opt_in
 ), scores as (
  select *,case when opportunities>0 then round(points::numeric/opportunities,1) end as mastery
  from eligible
 ), placed as (
  select *,dense_rank() over (partition by class_id order by mastery desc nulls last) as class_rank,
    dense_rank() over (order by mastery desc nulls last) as school_rank from scores
 ), class_scores as (
  select class_id,count(*) as learners,count(mastery) as eligible,round(avg(mastery),1) as mastery,sum(completed) as completed
  from scores group by class_id
 ), class_placed as (
  select *,dense_rank() over (order by mastery desc nulls last) as rank from class_scores
 )
 select jsonb_build_object(
  'self',coalesce((select jsonb_build_object('alias',alias,'mastery',mastery,'points',points,'opportunities',opportunities,'completed',completed,'pending',pending,
      'class_rank',case when mastery is not null then class_rank end,'school_rank',case when mastery is not null then school_rank end) from placed where id=auth.uid()),'null'::jsonb),
  'school',coalesce((select jsonb_agg(to_jsonb(t)) from (select alias,class_id,mastery,school_rank as rank from placed where leaderboard_opt_in and mastery is not null and completed>0 order by school_rank,alias limit 20)t),'[]'::jsonb),
  'class',coalesce((select jsonb_agg(to_jsonb(t)) from (select alias,class_id,mastery,class_rank as rank from placed where class_id=my_class and leaderboard_opt_in and mastery is not null and completed>0 order by class_rank,alias limit 20)t),'[]'::jsonb),
  'classes',coalesce((select jsonb_agg(to_jsonb(t)) from (select class_id,learners,eligible,mastery,completed,rank from class_placed where mastery is not null and (my_role='admin' or learners>=3) order by rank,class_id)t),'[]'::jsonb)
 ) into result;
 return result;
end $$;

commit;
