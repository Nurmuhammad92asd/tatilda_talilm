alter table public.school_profiles add column if not exists activation_pending boolean not null default false;
create or replace function tatil_private.guard_teacher_activation() returns trigger language plpgsql set search_path='' as $$
begin
 if new.role='teacher' and new.activation_pending then new.active=false; end if;
 return new;
end $$;
drop trigger if exists guard_teacher_activation on public.school_profiles;
create trigger guard_teacher_activation before insert or update on public.school_profiles for each row execute function tatil_private.guard_teacher_activation();
create table if not exists public.school_teacher_activation_codes (
 directory_id uuid primary key references public.school_staff_directory(id) on delete cascade,
 code_hash text not null,
 expires_at timestamptz not null
);
alter table public.school_teacher_activation_codes enable row level security;
revoke all on public.school_teacher_activation_codes from public,anon,authenticated;
grant select,insert,update,delete on public.school_teacher_activation_codes to service_role;
update public.school_profiles p set activation_pending=true,active=false
from public.school_staff_directory d where d.auth_user_id=p.id and d.active and p.role='teacher';