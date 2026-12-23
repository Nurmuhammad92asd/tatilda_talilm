begin;
alter table public.school_student_roster add column if not exists rank_alias text not null default ('Bilimdon-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)));
create unique index if not exists school_student_roster_rank_alias_idx on public.school_student_roster(rank_alias);
create or replace function tatil_private.can_award_roster_student(p_student text)
returns boolean language sql stable security definer set search_path=''
as $$ select auth.uid() is not null and exists(select 1 from public.school_student_roster r join public.school_classes c on c.id=r.class_id and c.active where r.student_id=p_student and r.active and tatil_private.can_manage(r.class_id)) $$;
revoke all on function tatil_private.can_award_roster_student(text) from public,anon;
grant execute on function tatil_private.can_award_roster_student(text) to authenticated;
drop policy if exists staff_points_insert on public.school_point_awards;
create policy staff_points_insert on public.school_point_awards for insert to authenticated with check (
 awarded_by=(select auth.uid()) and created_at between now()-interval '1 minute' and now()+interval '1 minute' and tatil_private.can_award_roster_student(student_id)
);
drop policy if exists staff_own_points_read on public.school_point_awards;
create policy staff_own_points_read on public.school_point_awards for select to authenticated using (
 awarded_by=(select auth.uid()) and tatil_private.can_award_roster_student(student_id)
);
create or replace function tatil_private.roster_points_rank(p_class text,p_period text)
returns table(rank bigint,alias text,class_id text,points bigint)
language sql stable security definer set search_path=''
as $$
 with totals as (
 select r.rank_alias as alias,r.class_id,sum(a.points)::bigint as points
 from public.school_student_roster r join public.school_classes c on c.id=r.class_id and c.active
 join public.school_point_awards a on a.student_id=r.student_id
 where r.active and (p_class is null or r.class_id=p_class)
 and (p_period='all' or (p_period='week' and a.created_at>=date_trunc('week',now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent') or (p_period='month' and a.created_at>=date_trunc('month',now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent'))
 group by r.rank_alias,r.class_id
 ) select dense_rank() over(order by t.points desc),t.alias,t.class_id,t.points from totals t order by t.points desc,t.alias limit 20
$$;
revoke all on function tatil_private.roster_points_rank(text,text) from public;
grant execute on function tatil_private.roster_points_rank(text,text) to anon,authenticated;
create or replace function public.school_points_ranking(p_class text default null,p_period text default 'all')
returns table(rank bigint,alias text,class_id text,points bigint) language sql stable security invoker set search_path=''
as $$select * from tatil_private.roster_points_rank(p_class,p_period)$$;
revoke all on function public.school_points_ranking(text,text) from public;
grant execute on function public.school_points_ranking(text,text) to anon,authenticated;
create or replace function tatil_private.roster_class_points(p_period text)
returns table(class_id text,learners bigint,points bigint,average numeric) language sql stable security definer set search_path=''
as $$
 with t as (select c.id class_id,count(distinct r.student_id) learners,coalesce(sum(a.points),0)::bigint points
 from public.school_classes c left join public.school_student_roster r on r.class_id=c.id and r.active
 left join public.school_point_awards a on a.student_id=r.student_id and (p_period='all' or (p_period='week' and a.created_at>=date_trunc('week',now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent') or (p_period='month' and a.created_at>=date_trunc('month',now() at time zone 'Asia/Tashkent') at time zone 'Asia/Tashkent'))
 where c.active group by c.id)
 select t.class_id,t.learners,t.points,coalesce(round(t.points::numeric/nullif(t.learners,0),2),0) average from t order by average desc,t.class_id
$$;
revoke all on function tatil_private.roster_class_points(text) from public;
grant execute on function tatil_private.roster_class_points(text) to anon,authenticated;
create or replace function public.school_class_points(p_period text default 'all')
returns table(class_id text,learners bigint,points bigint,average numeric) language sql stable security invoker set search_path=''
as $$select * from tatil_private.roster_class_points(p_period)$$;
revoke all on function public.school_class_points(text) from public;
grant execute on function public.school_class_points(text) to anon,authenticated;
commit;
-- Access to only audited private ranking functions; no private-table privileges.
grant usage on schema tatil_private to anon;
create or replace function tatil_private.staff_class_student_points(p_class_id text)
returns table(student_id text,full_name text,points bigint) language sql stable security definer set search_path=''
as $$ select r.student_id,r.full_name,coalesce(sum(a.points),0)::bigint from public.school_student_roster r left join public.school_point_awards a on a.student_id=r.student_id where r.active and r.class_id=p_class_id and auth.uid() is not null and tatil_private.can_manage(p_class_id) group by r.student_id,r.full_name order by coalesce(sum(a.points),0) desc,r.full_name $$;
revoke all on function tatil_private.staff_class_student_points(text) from public,anon;
grant execute on function tatil_private.staff_class_student_points(text) to authenticated;
create or replace function public.staff_class_points(p_class_id text) returns table(student_id text,full_name text,points bigint) language sql stable security invoker set search_path='' as $$select * from tatil_private.staff_class_student_points(p_class_id)$$;
revoke all on function public.staff_class_points(text) from public,anon;
grant execute on function public.staff_class_points(text) to authenticated;
