begin;
-- Named invitations only. Administrators and teachers can also audit/revoke unused codes.
alter table tatil_private.invites add column invite_id uuid not null default gen_random_uuid() unique;
alter table tatil_private.invites add column created_at timestamptz not null default now();
alter table tatil_private.invites add column revoked_at timestamptz;
revoke execute on function public.issue_invite(text,text),tatil_private.issue_invite(text,text) from authenticated,anon,public;

create or replace function tatil_private.redeem_invite(p_code text,p_name text) returns public.school_profiles
 language plpgsql security definer set search_path='' as $$
declare inv tatil_private.invites; result public.school_profiles;
begin
 if auth.uid() is null then raise exception 'SIGN_IN_REQUIRED'; end if;
 if not exists(select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null) then raise exception 'EMAIL_NOT_VERIFIED'; end if;
 if exists(select 1 from public.school_profiles where id=auth.uid()) then raise exception 'PROFILE_EXISTS'; end if;
 if char_length(trim(coalesce(p_name,''))) not between 2 and 100 then raise exception 'INVALID_NAME'; end if;
 select * into inv from tatil_private.invites where code_hash=sha256(convert_to(lower(trim(p_code)),'UTF8'))
  and used_at is null and revoked_at is null and expires_at > now() and expected_name is not null for update;
 if not found or not exists(select 1 from public.school_classes where id=inv.class_id and active) then raise exception 'INVALID_INVITE'; end if;
 if lower(trim(inv.expected_name))<>lower(trim(p_name)) then raise exception 'NAME_MISMATCH'; end if;
 insert into public.school_profiles(id,full_name,role,class_id) values(auth.uid(),inv.expected_name,inv.role,inv.class_id) returning * into result;
 update tatil_private.invites set used_at=now(),expected_name=null where code_hash=inv.code_hash;
 return result;
end $$;
create function tatil_private.list_invites() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare response jsonb;
begin
 if not tatil_private.is_admin() and not exists(select 1 from public.school_profiles p where p.id=auth.uid() and p.role='teacher' and p.active) then raise exception 'FORBIDDEN'; end if;
 select coalesce(jsonb_agg(to_jsonb(v) order by v.created_at desc),'[]'::jsonb) into response from (
  select i.invite_id as id, i.class_id,i.role,i.expected_name as name,i.created_at,i.expires_at,
   case when i.used_at is not null then 'used' when i.revoked_at is not null then 'revoked' when i.expires_at<=now() then 'expired' else 'pending' end as status
  from tatil_private.invites i
  where tatil_private.is_admin() or (i.role='student' and tatil_private.can_manage(i.class_id))
  order by i.created_at desc, i.invite_id limit 500
 ) v;
 return response;
end $$;
create function tatil_private.revoke_invite(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 update tatil_private.invites i set revoked_at=now(),expected_name=null
 where i.invite_id=p_id and i.used_at is null and i.revoked_at is null and i.expires_at>now()
 and (tatil_private.is_admin() or (i.role='student' and tatil_private.can_manage(i.class_id)));
 if not found then raise exception 'INVITE_NOT_REVOKABLE'; end if;
end $$;
create function public.list_invites() returns jsonb language sql stable security invoker set search_path='' as $$select tatil_private.list_invites()$$;
create function public.revoke_invite(p_id uuid) returns void language sql security invoker set search_path='' as $$select tatil_private.revoke_invite(p_id)$$;
revoke execute on function tatil_private.list_invites(),public.list_invites(),tatil_private.revoke_invite(uuid),public.revoke_invite(uuid) from public,anon,authenticated;
grant execute on function tatil_private.list_invites(),public.list_invites(),tatil_private.revoke_invite(uuid),public.revoke_invite(uuid) to authenticated;
commit;
