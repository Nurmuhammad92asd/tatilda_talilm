begin;
-- A teacher may teach multiple classes. Primary class comes from invitation;
-- assignments to additional classes may only be changed by an administrator.
create table public.school_teacher_classes (
 teacher_id uuid not null references public.school_profiles(id) on delete cascade,
 class_id text not null references public.school_classes(id),
 assigned_at timestamptz not null default now(),
 primary key(teacher_id,class_id)
);
create index school_teacher_classes_class_idx on public.school_teacher_classes(class_id);
alter table public.school_teacher_classes enable row level security;
revoke all on public.school_teacher_classes from public,anon,authenticated;
grant select on public.school_teacher_classes to authenticated;
create policy teacher_classes_select on public.school_teacher_classes for select to authenticated
 using ((teacher_id=(select auth.uid()) and (select tatil_private.is_member())) or (select tatil_private.is_admin()));

create or replace function tatil_private.can_manage(c text) returns boolean language sql stable security definer set search_path='' as $$
 select tatil_private.is_admin() or exists(select 1 from public.school_profiles p join public.school_classes sc on sc.id=c and sc.active
 where p.id=(select auth.uid()) and p.active and p.role='teacher' and
 (p.class_id=c or exists(select 1 from public.school_teacher_classes tc where tc.teacher_id=p.id and tc.class_id=c)))
$$;
create or replace function tatil_private.can_see_activity(a_grade smallint,a_class text) returns boolean language sql stable security definer set search_path='' as $$
 select tatil_private.is_admin() or exists(select 1 from public.school_profiles p join public.school_classes c on c.active
 where p.id=(select auth.uid()) and p.active and
 (c.id=p.class_id or (p.role='teacher' and exists(select 1 from public.school_teacher_classes tc where tc.teacher_id=p.id and tc.class_id=c.id))) and
 (a_class=c.id or (a_class is null and c.grade=a_grade)))
$$;
create function tatil_private.set_teacher_class(p_teacher uuid,p_class text,p_enabled boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not tatil_private.is_admin() then raise exception 'FORBIDDEN'; end if;
 if not exists(select 1 from public.school_profiles where id=p_teacher and role='teacher') or
 not exists(select 1 from public.school_classes where id=p_class and active) then raise exception 'INVALID_CLASS_OR_ROLE'; end if;
 if exists(select 1 from public.school_profiles where id=p_teacher and class_id=p_class) and not p_enabled then raise exception 'PRIMARY_CLASS'; end if;
 if p_enabled then
  insert into public.school_teacher_classes(teacher_id,class_id) values(p_teacher,p_class) on conflict do nothing;
 else
  delete from public.school_teacher_classes where teacher_id=p_teacher and class_id=p_class;
 end if;
end $$;
create function public.set_teacher_class(p_teacher uuid,p_class text,p_enabled boolean) returns void language sql security invoker set search_path='' as $$select tatil_private.set_teacher_class(p_teacher,p_class,p_enabled)$$;
revoke execute on function tatil_private.set_teacher_class(uuid,text,boolean),public.set_teacher_class(uuid,text,boolean) from public,anon,authenticated;
grant execute on function tatil_private.set_teacher_class(uuid,text,boolean),public.set_teacher_class(uuid,text,boolean) to authenticated;
commit;
