begin;
create table if not exists public.school_staff_directory(
 id uuid primary key default gen_random_uuid(),
 full_name text not null check(char_length(trim(full_name)) between 2 and 100),
 subject text not null check(char_length(trim(subject)) between 1 and 100),
 login text not null unique check(login ~ '^[a-z][a-z0-9.]{3,45}$'),
 active boolean not null default true,
 auth_user_id uuid unique references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
alter table public.school_staff_directory enable row level security;
revoke all on public.school_staff_directory from public,anon,authenticated;
grant select on public.school_staff_directory to authenticated;
grant insert(full_name,subject,login,active),update(full_name,subject,active) on public.school_staff_directory to authenticated;
grant all on public.school_staff_directory to service_role;
create policy directory_admin_select on public.school_staff_directory for select to authenticated using ((select tatil_private.is_admin()));
create policy directory_admin_insert on public.school_staff_directory for insert to authenticated with check ((select tatil_private.is_admin()));
create policy directory_admin_update on public.school_staff_directory for update to authenticated using ((select tatil_private.is_admin())) with check ((select tatil_private.is_admin()));
insert into public.school_staff_directory(full_name,subject,login) values ('SOBIROVA DILOROM ULUG‘BEK QIZI','Kimyo','ustoz.sobirova.dilorom'),
('TO‘RABOYEV QAXRAMON TOXIRJONOVICH','Chaqiruvga qadar boshlangʼich tayyorgarlik','ustoz.toraboyev.qaxramon'),
('NURMATOVA DURDONA QODIR QIZI','Boshlang''ich ta''lim','ustoz.nurmatova.durdona'),
('SOBIRJONOVA ZEBOXON KOMILJON QIZI','Ingliz tili','ustoz.sobirjonova.zeboxon'),
('ERKINJONOVA DILOBARXON IBROXIMJON QIZI','Davlat va huquq asoslari','ustoz.erkinjonova.dilobarxon'),
('TURG‘UNPO‘LATOVA DILDORA SOLIJON QIZI','Boshlang''ich ta''lim','ustoz.turgunpolatova.dildora'),
('ABDURAXMONOVA DILFUZA SHARIFJON QIZI','Matematika','ustoz.abduraxmonova.dilfuza'),
('ASLONOVA MAXLIYOXON SHAVKATJON QIZI','Ona tili va adabiyot (O‘zb)','ustoz.aslonova.maxliyoxon'),
('IMOMALIYEV NURIDDIN UMMATALI O‘G‘LI','Ingliz tili','ustoz.imomaliyev.nuriddin'),
('OLIMOV RASULJON KUCHKAROVICH','Jismoniy tarbiya','ustoz.olimov.rasuljon'),
('RAUFJONOVA NOZIMA MAMAZOXIT QIZI','Matematika','ustoz.raufjonova.nozima'),
('ERGASHEVA IQLIMAXON NIMATJON QIZI','Rus tili','ustoz.ergasheva.iqlimaxon'),
('IBRAGIMOV OYBEK ISROILOVICH','Kasbiy ta''lim','ustoz.ibragimov.oybek'),
('ISROILOVA SABOHAT OYBEK QIZI','Rus tili','ustoz.isroilova.sabohat'),
('ABDULXAPIZOVA MOXLAROYIM BEKMUROD QIZI','Ingliz tili','ustoz.abdulxapizova.moxlaroyim'),
('TALATBEKOV NURMUXAMMADBEK TOLIBBEK O‘G‘LI','Ingliz tili','ustoz.talatbekov.nurmuxammadbek'),
('NASRIDDINOV NODIRJON RUXIDDINOVICH','Ona tili va adabiyot (O‘zb)','ustoz.nasriddinov.nodirjon'),
('SOBIROVA DILDORA ABDILXAYEVNA','Tarix','ustoz.sobirova.dildora'),
('AXMADJONOVA ZEBINISO MA’RUFJON QIZI','Ona tili va adabiyot (O‘zb)','ustoz.axmadjonova.zebiniso'),
('JO‘RAYEV SHERZOD RAXIMJONOVICH','Jismoniy tarbiya','ustoz.jorayev.sherzod'),
('BURXONOVA FERUZAXON SIROJIDDINOVNA','Biologiya','ustoz.burxonova.feruzaxon'),
('SHOKIROVA MUNOJAT XASANBAYEVNA','Adabiyot','ustoz.shokirova.munojat'),
('AKRAMOVA MUSLIMAXON AXAD QIZI','Boshlang''ich ta''lim','ustoz.akramova.muslimaxon'),
('PIRMATOVA SAPURA','Geografiya','ustoz.pirmatova.sapura'),
('AZIMJONOVA ZULAYXO','Informatika','ustoz.azimjonova.zulayxo') on conflict(login) do nothing;
create or replace function tatil_private.sync_directory_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.auth_user_id is not null then
 update public.school_profiles set full_name=new.full_name,active=new.active where id=new.auth_user_id and role='teacher';
 end if;
 return new;
end $$;
revoke all on function tatil_private.sync_directory_profile() from public,anon,authenticated;
create trigger sync_directory_profile after update of full_name,active,auth_user_id on public.school_staff_directory for each row execute function tatil_private.sync_directory_profile();
create or replace function tatil_private.public_staff_directory() returns table(full_name text,subject text) language sql stable security definer set search_path='' as $$
 select d.full_name,d.subject from public.school_staff_directory d where d.active order by d.full_name $$;
revoke all on function tatil_private.public_staff_directory() from public;
grant execute on function tatil_private.public_staff_directory() to anon,authenticated;
create or replace function public.school_teachers_public() returns table(full_name text,subject text) language sql stable security invoker set search_path='' as $$select * from tatil_private.public_staff_directory()$$;
revoke all on function public.school_teachers_public() from public;
grant execute on function public.school_teachers_public() to anon,authenticated;
grant select on public.school_student_roster to authenticated;
grant insert(student_id,full_name,class_id,active),update(full_name,class_id,active) on public.school_student_roster to authenticated;
create policy roster_admin_select on public.school_student_roster for select to authenticated using ((select tatil_private.is_admin()));
create policy roster_admin_insert on public.school_student_roster for insert to authenticated with check ((select tatil_private.is_admin()) and char_length(trim(full_name)) between 2 and 150 and exists(select 1 from public.school_classes c where c.id=class_id and c.active));
create policy roster_admin_update on public.school_student_roster for update to authenticated using ((select tatil_private.is_admin())) with check ((select tatil_private.is_admin()) and char_length(trim(full_name)) between 2 and 150 and exists(select 1 from public.school_classes c where c.id=class_id and c.active));
create table if not exists public.school_staff_messages(
 id uuid primary key default gen_random_uuid(),
 teacher_id uuid not null references public.school_profiles(id) on delete cascade,
 sender_id uuid not null default auth.uid() references public.school_profiles(id) on delete cascade,
 body text not null check(char_length(trim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
alter table public.school_staff_messages enable row level security;
revoke all on public.school_staff_messages from public,anon,authenticated;
grant select,insert(teacher_id,body) on public.school_staff_messages to authenticated;
grant all on public.school_staff_messages to service_role;
create index if not exists staff_messages_thread_idx on public.school_staff_messages(teacher_id,created_at);
create or replace function tatil_private.can_access_staff_thread(p_teacher uuid) returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and exists(select 1 from public.school_profiles p where p.id=p_teacher and p.role='teacher' and p.active) and (tatil_private.is_admin() or p_teacher=auth.uid()) $$;
revoke all on function tatil_private.can_access_staff_thread(uuid) from public,anon;
grant execute on function tatil_private.can_access_staff_thread(uuid) to authenticated;
create policy staff_threads_read on public.school_staff_messages for select to authenticated using (tatil_private.can_access_staff_thread(teacher_id));
create policy staff_threads_send on public.school_staff_messages for insert to authenticated with check (sender_id=(select auth.uid()) and tatil_private.can_access_staff_thread(teacher_id));
create or replace function tatil_private.admin_staff_monitor() returns table(directory_id uuid,award_count bigint,awarded_points bigint,assignment_count bigint,last_activity timestamptz) language sql stable security definer set search_path='' as $$
 select d.id,(select count(*) from public.school_point_awards a where a.awarded_by=d.auth_user_id),
 (select coalesce(sum(a.points),0)::bigint from public.school_point_awards a where a.awarded_by=d.auth_user_id),
 (select count(*) from public.school_activities a where a.author_id=d.auth_user_id and a.kind='assignment' and a.archived_at is null),
 greatest((select max(a.created_at) from public.school_point_awards a where a.awarded_by=d.auth_user_id),(select max(a.published_at) from public.school_activities a where a.author_id=d.auth_user_id))
 from public.school_staff_directory d where tatil_private.is_admin() $$;
revoke all on function tatil_private.admin_staff_monitor() from public,anon;
grant execute on function tatil_private.admin_staff_monitor() to authenticated;
create or replace function public.admin_staff_monitor() returns table(directory_id uuid,award_count bigint,awarded_points bigint,assignment_count bigint,last_activity timestamptz) language sql stable security invoker set search_path='' as $$select * from tatil_private.admin_staff_monitor()$$;
revoke all on function public.admin_staff_monitor() from public,anon;
grant execute on function public.admin_staff_monitor() to authenticated;
commit;
update public.school_staff_directory d set login=v.new_login from (values ('ustoz.sobirova.dilorom','dilorom'),('ustoz.toraboyev.qaxramon','qaxramon'),('ustoz.nurmatova.durdona','durdona'),('ustoz.sobirjonova.zeboxon','zeboxon'),('ustoz.erkinjonova.dilobarxon','dilobarxon'),('ustoz.turgunpolatova.dildora','dildora'),('ustoz.abduraxmonova.dilfuza','dilfuza'),('ustoz.aslonova.maxliyoxon','maxliyoxon'),('ustoz.imomaliyev.nuriddin','nuriddin'),('ustoz.olimov.rasuljon','rasuljon'),('ustoz.raufjonova.nozima','nozima'),('ustoz.ergasheva.iqlimaxon','iqlimaxon'),('ustoz.ibragimov.oybek','oybek'),('ustoz.isroilova.sabohat','sabohat'),('ustoz.abdulxapizova.moxlaroyim','moxlaroyim'),('ustoz.talatbekov.nurmuxammadbek','nurmuxammadbek'),('ustoz.nasriddinov.nodirjon','nodirjon'),('ustoz.sobirova.dildora','dildora2'),('ustoz.axmadjonova.zebiniso','zebiniso'),('ustoz.jorayev.sherzod','sherzod'),('ustoz.burxonova.feruzaxon','feruzaxon'),('ustoz.shokirova.munojat','munojat'),('ustoz.akramova.muslimaxon','muslimaxon'),('ustoz.pirmatova.sapura','sapura'),('ustoz.azimjonova.zulayxo','zulayxo')) as v(old_login,new_login) where d.login=v.old_login and d.auth_user_id is null;
begin;
insert into public.school_staff_directory(full_name,subject,login) values ('ISOMUHAMEDOVA KAMILA','Sinf rahbari','kamila'),('MULLABOYEVA MO‘TABAR','Sinf rahbari','motabar'),('BOZOROVA MUHAYYO','Sinf rahbari','muhayyo') on conflict(login) do nothing;
create table public.school_class_leaders(class_id text primary key references public.school_classes(id),directory_id uuid not null references public.school_staff_directory(id),updated_at timestamptz not null default now());
alter table public.school_class_leaders enable row level security;
revoke all on public.school_class_leaders from public,anon,authenticated;
grant select,insert,update on public.school_class_leaders to authenticated;
grant all on public.school_class_leaders to service_role;
create policy class_leaders_admin on public.school_class_leaders for all to authenticated using ((select tatil_private.is_admin())) with check ((select tatil_private.is_admin()));
create or replace function tatil_private.class_leaders_public() returns table(class_id text,full_name text) language sql stable security definer set search_path='' as $$select l.class_id,d.full_name from public.school_class_leaders l join public.school_staff_directory d on d.id=l.directory_id join public.school_classes c on c.id=l.class_id where d.active and c.active order by l.class_id$$;
revoke all on function tatil_private.class_leaders_public() from public;
grant execute on function tatil_private.class_leaders_public() to anon,authenticated;
create or replace function public.school_class_leaders_public() returns table(class_id text,full_name text) language sql stable security invoker set search_path='' as $$select * from tatil_private.class_leaders_public()$$;
revoke all on function public.school_class_leaders_public() from public;
grant execute on function public.school_class_leaders_public() to anon,authenticated;
commit;
insert into public.school_class_leaders(class_id,directory_id) select v.class_id,d.id from (values ('1-A','munojat'),('1-D','kamila'),('2-A','durdona'),('2-D','motabar'),('3-A','nodirjon'),('4-A','muhayyo'),('4-D','dildora'),('5-A','nuriddin'),('5-D','nozima'),('6-A','maxliyoxon'),('7-A','zebiniso'),('8-A','oybek'),('9-A','dildora2'),('11-A','dilfuza')) v(class_id,login) join public.school_staff_directory d on d.login=v.login on conflict(class_id) do update set directory_id=excluded.directory_id,updated_at=now();