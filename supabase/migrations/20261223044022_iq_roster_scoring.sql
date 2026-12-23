create table tatil_private.iq_roster_access (
 student_id text primary key references public.school_student_roster(student_id),
 activity_id uuid not null references public.school_activities(id),
 code text not null unique,
 issued_by uuid not null references public.school_profiles(id),
 submitted_at timestamptz,
 score smallint check(score between 0 and 100),
 correct_count smallint check(correct_count between 0 and 20)
);
alter table tatil_private.iq_roster_access enable row level security;
revoke all on tatil_private.iq_roster_access from public,anon,authenticated;

create function tatil_private.iq_issue(p_student text) returns text language plpgsql security definer set search_path='' as $$
declare r public.school_student_roster; a uuid; c text; 
begin
 if auth.uid() is null then raise exception 'FORBIDDEN'; end if;
 select * into r from public.school_student_roster where student_id=p_student and active;
 if not found or not tatil_private.can_manage(r.class_id) then raise exception 'FORBIDDEN'; end if;
 select sa.id into a from public.school_activities sa join public.school_classes sc on sc.id=r.class_id and sc.active and sc.grade=sa.grade where sa.title='IQ testi — 20 ta mantiqiy savol ('||sc.grade||'-sinf)' and sa.archived_at is null and sa.published_at<=now() and sa.grade in (3,4) limit 1;
 if a is null then raise exception 'UNAVAILABLE'; end if;
 c:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,16));
 insert into tatil_private.iq_roster_access(student_id,activity_id,code,issued_by) values(r.student_id,a,c,auth.uid())
 on conflict(student_id) do update set code=excluded.code,issued_by=excluded.issued_by,activity_id=excluded.activity_id where tatil_private.iq_roster_access.submitted_at is null returning code into c;
 if not found then raise exception 'ALREADY_SUBMITTED'; end if;
 return c;
end $$;
create function tatil_private.iq_start(p_code text) returns jsonb language plpgsql security definer set search_path='' as $$
declare x tatil_private.iq_roster_access; cl text;
begin
 if auth.uid() is null then raise exception 'FORBIDDEN'; end if;
 select i.* into x from tatil_private.iq_roster_access i join public.school_student_roster r on r.student_id=i.student_id and r.active join public.school_classes c on c.id=r.class_id and c.active join public.school_activities a on a.id=i.activity_id and a.grade=c.grade and a.archived_at is null and a.published_at<=now() where i.code=upper(trim(p_code));
 if not found then raise exception 'INVALID_CODE'; end if;
 select class_id into cl from public.school_student_roster where student_id=x.student_id;
 if x.submitted_at is not null then return jsonb_build_object('done',true,'score',x.score,'correct',x.correct_count,'class_id',cl); end if;
 return jsonb_build_object('done',false,'class_id',cl,'questions',(select jsonb_agg(jsonb_build_object('id',q.id,'position',q.position,'prompt',q.prompt,'options',q.options) order by q.position) from public.school_questions q where q.activity_id=x.activity_id));
end $$;
create function tatil_private.iq_submit(p_code text,p_answers jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare x tatil_private.iq_roster_access; q record; answer text; hits int:=0; total int:=0; result_score int;
begin
 if auth.uid() is null then raise exception 'FORBIDDEN'; end if;
 select i.* into x from tatil_private.iq_roster_access i join public.school_student_roster r on r.student_id=i.student_id and r.active join public.school_classes c on c.id=r.class_id and c.active join public.school_activities a on a.id=i.activity_id and a.grade=c.grade and a.archived_at is null and a.published_at<=now() where i.code=upper(trim(p_code)) for update of i;
 if not found then raise exception 'INVALID_CODE'; end if;
 if x.submitted_at is not null then return jsonb_build_object('done',true,'score',x.score,'correct',x.correct_count); end if;
 if jsonb_typeof(p_answers) is distinct from 'object' then raise exception 'INVALID_ANSWERS'; end if;
 for q in select s.id,s.options,k.correct_option from public.school_questions s join tatil_private.answer_keys k on k.question_id=s.id where s.activity_id=x.activity_id loop
   total:=total+1; answer:=p_answers->>q.id::text;
   if coalesce(answer,'') !~ '^[0-3]$' then raise exception 'INVALID_ANSWERS'; end if;
   if answer::int>=jsonb_array_length(q.options) then raise exception 'INVALID_ANSWERS'; end if;
   if answer::int=q.correct_option then hits:=hits+1; end if;
 end loop;
 if total<>20 or (select count(*) from jsonb_object_keys(p_answers))<>20 then raise exception 'INVALID_ANSWERS'; end if;
 result_score:=hits*5;
 if result_score>0 then insert into public.school_point_awards(student_id,points,reason,awarded_by) values(x.student_id,result_score,'IQ testi – 20 savol (avtomatik)',x.issued_by); end if;
 update tatil_private.iq_roster_access set submitted_at=now(),score=result_score,correct_count=hits where student_id=x.student_id;
 return jsonb_build_object('done',true,'score',result_score,'correct',hits);
end $$;
create function public.school_iq_issue(p_student text) returns text language sql security invoker set search_path='' as $$select tatil_private.iq_issue(p_student)$$;
create function public.school_iq_start(p_code text) returns jsonb language sql security invoker set search_path='' as $$select tatil_private.iq_start(p_code)$$;
create function public.school_iq_submit(p_code text,p_answers jsonb) returns jsonb language sql security invoker set search_path='' as $$select tatil_private.iq_submit(p_code,p_answers)$$;
revoke execute on function tatil_private.iq_issue(text),tatil_private.iq_start(text),tatil_private.iq_submit(text,jsonb),public.school_iq_issue(text),public.school_iq_start(text),public.school_iq_submit(text,jsonb) from public,anon,authenticated;
grant execute on function tatil_private.iq_issue(text),tatil_private.iq_start(text),tatil_private.iq_submit(text,jsonb),public.school_iq_issue(text),public.school_iq_start(text),public.school_iq_submit(text,jsonb) to authenticated;