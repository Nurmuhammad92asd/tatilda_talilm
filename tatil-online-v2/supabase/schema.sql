-- Tatil Online v2: install into a new, dedicated database only.
-- No school roster or authentic students are included.
begin;
create schema if not exists tatil_private;
revoke all on schema tatil_private from public, anon, authenticated;
grant usage on schema tatil_private to authenticated;

create table public.school_classes (
  id text primary key check (id ~ '^([1-9]|1[01])-[A-Z]$'),
  grade smallint not null check (grade between 1 and 11),
  active boolean not null default true,
  check (split_part(id,'-',1)::int = grade)
);
create table public.school_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  alias text not null unique default ('Bilimdon-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
  role text not null check (role in ('student','teacher','admin')),
  class_id text references public.school_classes(id),
  active boolean not null default true,
  leaderboard_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  check ((role = 'admin' and class_id is null) or (role in ('student','teacher') and class_id is not null))
);
create table tatil_private.invites (
  code_hash bytea primary key,
  role text not null check (role in ('student','teacher')),
  class_id text not null references public.school_classes(id),
  created_by uuid not null references public.school_profiles(id),
  expires_at timestamptz not null default (now() + interval '7 days'),
  used_at timestamptz
);
create table public.school_activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 150),
  description text not null check (char_length(description) between 1 and 16000),
  subject text not null check (char_length(trim(subject)) between 2 and 80),
  kind text not null check (kind in ('quiz','reading','assignment')),
  grade smallint not null check (grade between 1 and 11),
  class_id text references public.school_classes(id),
  author_id uuid references public.school_profiles(id),
  published_at timestamptz not null default now(),
  due_at timestamptz,
  minutes smallint not null default 10 check (minutes between 1 and 120),
  check (class_id is null or split_part(class_id,'-',1)::int = grade),
  check (due_at is null or due_at > published_at)
);
create table public.school_questions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.school_activities(id) on delete cascade,
  position smallint not null check (position between 1 and 30),
  prompt text not null check (char_length(trim(prompt)) between 3 and 1000),
  options jsonb not null check (jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 6),
  unique(activity_id, position)
);
create table tatil_private.answer_keys (
  question_id uuid primary key references public.school_questions(id) on delete cascade,
  correct_option smallint not null check (correct_option between 0 and 5)
);
create table public.school_submissions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.school_activities(id),
  student_id uuid not null references public.school_profiles(id) on delete cascade,
  class_id text not null references public.school_classes(id),
  answer_text text check (answer_text is null or char_length(answer_text) between 5 and 6000),
  score smallint check (score between 0 and 100),
  correct_count smallint,
  total_questions smallint,
  feedback text check (feedback is null or char_length(feedback) <= 2000),
  submitted_at timestamptz not null default now(),
  graded_at timestamptz,
  unique(activity_id, student_id)
);
create index school_profiles_class_active_idx on public.school_profiles(class_id,role,active);
create index school_activities_grade_class_idx on public.school_activities(grade,class_id,published_at);
create index school_submissions_student_idx on public.school_submissions(student_id);
create index school_submissions_class_idx on public.school_submissions(class_id,submitted_at);
create index school_invites_class_idx on tatil_private.invites(class_id);

alter table public.school_classes enable row level security;
alter table public.school_profiles enable row level security;
alter table public.school_activities enable row level security;
alter table public.school_questions enable row level security;
alter table public.school_submissions enable row level security;
alter table tatil_private.invites enable row level security;
alter table tatil_private.answer_keys enable row level security;
revoke all on public.school_classes,public.school_profiles,public.school_activities,public.school_questions,public.school_submissions from public,anon,authenticated;
grant select on public.school_classes,public.school_profiles,public.school_activities,public.school_questions,public.school_submissions to authenticated;
revoke all on all tables in schema tatil_private from public,anon,authenticated;

-- Private definer routines do narrowly scoped operations with auth.uid() checks.
-- Public RPC entry points below are invoker functions; private schema is NOT exposed.
create function tatil_private.is_member() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.school_profiles p left join public.school_classes c on c.id=p.class_id
 where p.id=(select auth.uid()) and p.active and (p.role='admin' or c.active))
$$;
create function tatil_private.is_admin() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.school_profiles p where p.id=(select auth.uid()) and p.active and p.role='admin')
$$;
create function tatil_private.can_manage(c text) returns boolean language sql stable security definer set search_path='' as $$
 select tatil_private.is_admin() or exists(select 1 from public.school_profiles p join public.school_classes sc on sc.id=p.class_id
 where p.id=(select auth.uid()) and p.active and p.role='teacher' and p.class_id=c and sc.active)
$$;
create function tatil_private.can_see_activity(a_grade smallint,a_class text) returns boolean language sql stable security definer set search_path='' as $$
 select tatil_private.is_admin() or exists(select 1 from public.school_profiles p join public.school_classes c on c.id=p.class_id
 where p.id=(select auth.uid()) and p.active and c.active and
 (a_class=p.class_id or (a_class is null and c.grade=a_grade)))
$$;
create policy classes_member_read on public.school_classes for select to authenticated using ((select tatil_private.is_member()));
create policy profile_self_or_staff on public.school_profiles for select to authenticated
 using (id=(select auth.uid()) or (select tatil_private.is_admin()) or (role='student' and tatil_private.can_manage(class_id)));
create policy activities_scoped on public.school_activities for select to authenticated
 using (published_at <= now() and tatil_private.can_see_activity(grade,class_id));
create policy questions_scoped on public.school_questions for select to authenticated
 using (exists(select 1 from public.school_activities a where a.id=activity_id));
create policy submissions_scoped on public.school_submissions for select to authenticated
 using ((student_id=(select auth.uid()) and (select tatil_private.is_member())) or tatil_private.can_manage(class_id));

create function tatil_private.redeem_invite(p_code text,p_name text) returns public.school_profiles
 language plpgsql security definer set search_path='' as $$
declare inv tatil_private.invites; result public.school_profiles;
begin
 if auth.uid() is null then raise exception 'SIGN_IN_REQUIRED'; end if;
 if not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then raise exception 'EMAIL_NOT_VERIFIED'; end if;
 if exists(select 1 from public.school_profiles where id=auth.uid()) then raise exception 'PROFILE_EXISTS'; end if;
 if char_length(trim(coalesce(p_name,''))) not between 2 and 100 then raise exception 'INVALID_NAME'; end if;
 select * into inv from tatil_private.invites where code_hash=sha256(convert_to(lower(trim(p_code)),'UTF8'))
  and used_at is null and expires_at > now() for update;
 if not found or not exists(select 1 from public.school_classes where id=inv.class_id and active) then raise exception 'INVALID_INVITE'; end if;
 insert into public.school_profiles(id,full_name,role,class_id) values(auth.uid(),trim(p_name),inv.role,inv.class_id) returning * into result;
 update tatil_private.invites set used_at=now() where code_hash=inv.code_hash;
 return result;
end $$;

create function tatil_private.issue_invite(p_class text,p_role text) returns text
 language plpgsql security definer set search_path='' as $$
declare code text;
begin
 if not (tatil_private.is_admin() or (p_role='student' and tatil_private.can_manage(p_class))) then raise exception 'FORBIDDEN'; end if;
 if p_role not in ('student','teacher') or not exists(select 1 from public.school_classes where id=p_class and active) then raise exception 'INVALID_CLASS_OR_ROLE'; end if;
 code:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 insert into tatil_private.invites(code_hash,role,class_id,created_by) values(sha256(convert_to(code,'UTF8')),p_role,p_class,auth.uid());
 return code;
end $$;
create function tatil_private.add_class(p_id text) returns public.school_classes
 language plpgsql security definer set search_path='' as $$
declare result public.school_classes;
begin
 if not tatil_private.is_admin() then raise exception 'FORBIDDEN'; end if;
 p_id:=upper(trim(p_id));
 if p_id !~ '^([1-9]|1[01])-[A-Z]$' then raise exception 'INVALID_CLASS'; end if;
 insert into public.school_classes(id,grade) values(p_id,split_part(p_id,'-',1)::smallint)
 on conflict(id) do update set active=true returning * into result;
 return result;
end $$;
create function tatil_private.set_member_active(p_id uuid,p_active boolean) returns void
 language plpgsql security definer set search_path='' as $$
begin
 if not tatil_private.is_admin() or p_id=auth.uid() then raise exception 'FORBIDDEN'; end if;
 update public.school_profiles set active=p_active where id=p_id and role<>'admin';
 if not found then raise exception 'MEMBER_NOT_FOUND'; end if;
end $$;
create function tatil_private.set_ranking(p_opt_in boolean) returns void
 language plpgsql security definer set search_path='' as $$
begin
 if not tatil_private.is_member() then raise exception 'FORBIDDEN'; end if;
 update public.school_profiles set leaderboard_opt_in=p_opt_in where id=auth.uid() and role='student';
end $$;

create function tatil_private.create_activity(p_title text,p_description text,p_subject text,p_kind text,
 p_grade smallint,p_class text,p_minutes smallint,p_due timestamptz,p_questions jsonb) returns uuid
 language plpgsql security definer set search_path='' as $$
declare activity uuid; q jsonb; n int:=0; qid uuid; correct int; opt jsonb;
begin
 if not (tatil_private.is_admin() or (p_class is not null and tatil_private.can_manage(p_class))) then raise exception 'FORBIDDEN'; end if;
 if p_class is not null and not exists(select 1 from public.school_classes where id=p_class and active and grade=p_grade) then raise exception 'INVALID_CLASS'; end if;
 if p_kind not in ('quiz','reading','assignment') then raise exception 'INVALID_KIND'; end if;
 if jsonb_typeof(p_questions) is distinct from 'array' then raise exception 'INVALID_QUESTIONS'; end if;
 if (p_kind='assignment' and jsonb_array_length(p_questions)<>0) or
    (p_kind<>'assignment' and jsonb_array_length(p_questions) not between 1 and 30) then raise exception 'INVALID_QUESTIONS'; end if;
 insert into public.school_activities(title,description,subject,kind,grade,class_id,author_id,minutes,due_at)
 values(trim(p_title),p_description,trim(p_subject),p_kind,p_grade,p_class,auth.uid(),p_minutes,p_due) returning id into activity;
 for q in select value from jsonb_array_elements(p_questions) loop
  n:=n+1;
  if jsonb_typeof(q->'options') is distinct from 'array' then raise exception 'INVALID_OPTIONS'; end if;
  if jsonb_array_length(q->'options') not between 2 and 6 then raise exception 'INVALID_OPTIONS'; end if;
  for opt in select value from jsonb_array_elements(q->'options') loop
   if jsonb_typeof(opt)<>'string' or char_length(trim(opt#>>'{}')) not between 1 and 500 then raise exception 'INVALID_OPTION'; end if;
  end loop;
  if coalesce(q->>'correct','') !~ '^[0-5]$' then raise exception 'INVALID_CORRECT_OPTION'; end if;
  correct:=(q->>'correct')::int;
  if correct>=jsonb_array_length(q->'options') then raise exception 'INVALID_CORRECT_OPTION'; end if;
  insert into public.school_questions(activity_id,position,prompt,options) values(activity,n,q->>'prompt',q->'options') returning id into qid;
  insert into tatil_private.answer_keys(question_id,correct_option) values(qid,correct);
 end loop;
 return activity;
end $$;

create function tatil_private.submit_activity(p_activity uuid,p_answers jsonb,p_text text)
 returns public.school_submissions language plpgsql security definer set search_path='' as $$
declare p public.school_profiles; a public.school_activities; q record; total int:=0; hits int:=0; answer text; result public.school_submissions;
begin
 select * into p from public.school_profiles where id=auth.uid() and active and role='student' for share;
 if not found or not tatil_private.is_member() then raise exception 'FORBIDDEN'; end if;
 select * into a from public.school_activities where id=p_activity and published_at<=now();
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

create function tatil_private.grade_submission(p_id uuid,p_score smallint,p_feedback text) returns public.school_submissions
 language plpgsql security definer set search_path='' as $$
declare sub public.school_submissions; result public.school_submissions;
begin
 select s.* into sub from public.school_submissions s join public.school_activities a on a.id=s.activity_id
 where s.id=p_id and a.kind='assignment' for update of s;
 if not found or not tatil_private.can_manage(sub.class_id) then raise exception 'FORBIDDEN'; end if;
 if sub.score is not null then raise exception 'ALREADY_GRADED'; end if;
 if p_score is null or p_score not between 0 and 100 or char_length(coalesce(p_feedback,''))>2000 then raise exception 'INVALID_SCORE'; end if;
 update public.school_submissions set score=p_score,feedback=p_feedback,graded_at=now() where id=p_id returning * into result;
 return result;
end $$;

-- Rankings: score earned / available points, equal weighting; pending reviews are counted as not-yet-earned until graded.
-- Actual published activities available since enrollment; also include starter content available at enrollment.
-- Students with no scored/available work have null mastery; class ranking averages all eligible students.
create function tatil_private.ranking() returns jsonb language plpgsql stable security definer set search_path='' as $$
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
     and a.published_at<=now() and (a.due_at is null or a.due_at>=p.created_at)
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

-- Exposed invoker wrappers. Only authenticated users can execute, private routines also
-- require auth.uid() + membership/role. No role, score or answer key is client-writable.
create function public.redeem_invite(p_code text,p_name text) returns public.school_profiles language sql security invoker set search_path='' as $$select tatil_private.redeem_invite(p_code,p_name)$$;
create function public.issue_invite(p_class text,p_role text) returns text language sql security invoker set search_path='' as $$select tatil_private.issue_invite(p_class,p_role)$$;
create function public.add_class(p_id text) returns public.school_classes language sql security invoker set search_path='' as $$select tatil_private.add_class(p_id)$$;
create function public.set_member_active(p_id uuid,p_active boolean) returns void language sql security invoker set search_path='' as $$select tatil_private.set_member_active(p_id,p_active)$$;
create function public.set_ranking(p_opt_in boolean) returns void language sql security invoker set search_path='' as $$select tatil_private.set_ranking(p_opt_in)$$;
create function public.create_activity(p_title text,p_description text,p_subject text,p_kind text,p_grade smallint,p_class text,p_minutes smallint,p_due timestamptz,p_questions jsonb) returns uuid language sql security invoker set search_path='' as $$select tatil_private.create_activity(p_title,p_description,p_subject,p_kind,p_grade,p_class,p_minutes,p_due,p_questions)$$;
create function public.submit_activity(p_activity uuid,p_answers jsonb,p_text text) returns public.school_submissions language sql security invoker set search_path='' as $$select tatil_private.submit_activity(p_activity,p_answers,p_text)$$;
create function public.grade_submission(p_id uuid,p_score smallint,p_feedback text) returns public.school_submissions language sql security invoker set search_path='' as $$select tatil_private.grade_submission(p_id,p_score,p_feedback)$$;
create function public.get_ranking() returns jsonb language sql stable security invoker set search_path='' as $$select tatil_private.ranking()$$;
revoke execute on all functions in schema tatil_private from public,anon,authenticated;
grant execute on all functions in schema tatil_private to authenticated;
-- Dedicated new project: explicitly revoke default RPC permissions for these endpoints.
revoke execute on function public.redeem_invite(text,text),public.issue_invite(text,text),public.add_class(text),public.set_member_active(uuid,boolean),public.set_ranking(boolean),public.create_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb),public.submit_activity(uuid,jsonb,text),public.grade_submission(uuid,smallint,text),public.get_ranking() from public,anon,authenticated;
grant execute on function public.redeem_invite(text,text),public.issue_invite(text,text),public.add_class(text),public.set_member_active(uuid,boolean),public.set_ranking(boolean),public.create_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb),public.submit_activity(uuid,jsonb,text),public.grade_submission(uuid,smallint,text),public.get_ranking() to authenticated;
commit;
