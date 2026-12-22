begin;
alter table public.school_activities add column resource_url text
 check (resource_url is null or (char_length(resource_url)<=2000 and resource_url ~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*(:[0-9]+)?(/[^[:space:]]*)?$'));
alter table tatil_private.invites add column expected_name text check(expected_name is null or char_length(trim(expected_name)) between 2 and 100);

-- Server checks both one-time code and the expected name when the school preassigns it.
create or replace function tatil_private.redeem_invite(p_code text,p_name text) returns public.school_profiles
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
 if inv.expected_name is not null and lower(trim(inv.expected_name))<>lower(trim(p_name)) then raise exception 'NAME_MISMATCH'; end if;
 insert into public.school_profiles(id,full_name,role,class_id) values(auth.uid(),coalesce(inv.expected_name,trim(p_name)),inv.role,inv.class_id) returning * into result;
 update tatil_private.invites set used_at=now(),expected_name=null where code_hash=inv.code_hash;
 return result;
end $$;

create function tatil_private.issue_named_invites(p_class text,p_role text,p_names jsonb) returns jsonb
 language plpgsql security definer set search_path='' as $$
declare n jsonb; name text; code text; result jsonb:='[]';
begin
 if not (tatil_private.is_admin() or (p_role='student' and tatil_private.can_manage(p_class))) then raise exception 'FORBIDDEN'; end if;
 if jsonb_typeof(p_names) is distinct from 'array' or jsonb_array_length(p_names) not between 1 and 30 then raise exception 'INVALID_NAMES'; end if;
 for n in select value from jsonb_array_elements(p_names) loop
  if jsonb_typeof(n) is distinct from 'string' then raise exception 'INVALID_NAME'; end if;
  name:=trim(n#>>'{}');
  if char_length(name) not between 2 and 100 then raise exception 'INVALID_NAME'; end if;
  code:=tatil_private.issue_invite(p_class,p_role);
  update tatil_private.invites set expected_name=name where code_hash=sha256(convert_to(code,'UTF8'));
  result:=result||jsonb_build_array(jsonb_build_object('name',name,'code',code));
 end loop;
 return result;
end $$;
create function public.issue_named_invites(p_class text,p_role text,p_names jsonb) returns jsonb language sql security invoker set search_path='' as $$select tatil_private.issue_named_invites(p_class,p_role,p_names)$$;
revoke execute on function tatil_private.issue_named_invites(text,text,jsonb),public.issue_named_invites(text,text,jsonb) from public,anon,authenticated;
grant execute on function tatil_private.issue_named_invites(text,text,jsonb),public.issue_named_invites(text,text,jsonb) to authenticated;

create function tatil_private.publish_activity(p_title text,p_description text,p_subject text,p_kind text,
 p_grade smallint,p_class text,p_minutes smallint,p_due timestamptz,p_questions jsonb,p_resource text) returns uuid
 language plpgsql security definer set search_path='' as $$
declare activity uuid;
begin
 if p_resource is not null and (char_length(p_resource)>2000 or p_resource !~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*(:[0-9]+)?(/[^[:space:]]*)?$') then raise exception 'INVALID_RESOURCE_URL'; end if;
 activity:=tatil_private.create_activity(p_title,p_description,p_subject,p_kind,p_grade,p_class,p_minutes,p_due,p_questions);
 update public.school_activities set resource_url=p_resource where id=activity;
 return activity;
end $$;
create function public.publish_activity(p_title text,p_description text,p_subject text,p_kind text,p_grade smallint,p_class text,p_minutes smallint,p_due timestamptz,p_questions jsonb,p_resource text) returns uuid language sql security invoker set search_path='' as $$select tatil_private.publish_activity(p_title,p_description,p_subject,p_kind,p_grade,p_class,p_minutes,p_due,p_questions,p_resource)$$;
revoke execute on function tatil_private.publish_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb,text),public.publish_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb,text) from public,anon,authenticated;
grant execute on function tatil_private.publish_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb,text),public.publish_activity(text,text,text,text,smallint,text,smallint,timestamptz,jsonb,text) to authenticated;
commit;
