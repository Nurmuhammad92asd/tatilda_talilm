begin;
create table public.school_notices (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(trim(title)) between 3 and 150),
 body text not null check(char_length(trim(body)) between 3 and 4000),
 class_id text references public.school_classes(id),
 author_id uuid not null references public.school_profiles(id),
 resource_url text check(resource_url is null or (char_length(resource_url)<=2000 and resource_url ~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*(:[0-9]+)?(/[^[:space:]]*)?$')),
 event_at timestamptz,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create index school_notices_class_idx on public.school_notices(class_id,active,created_at);
create index school_notices_author_idx on public.school_notices(author_id);
alter table public.school_notices enable row level security;
revoke all on public.school_notices from public,anon,authenticated;
grant select on public.school_notices to authenticated;
create policy notices_scoped on public.school_notices for select to authenticated using (
 ((select tatil_private.is_admin()) or (author_id=(select auth.uid()) and (select tatil_private.is_member()))) or
 (active and ((class_id is null and (select tatil_private.is_member())) or
 (class_id is not null and tatil_private.can_see_activity(split_part(class_id,'-',1)::smallint,class_id))))
);
create function tatil_private.publish_notice(p_title text,p_body text,p_class text,p_resource text,p_event timestamptz) returns uuid
 language plpgsql security definer set search_path='' as $$
declare notice_id uuid;
begin
 if not(tatil_private.is_admin() or (p_class is not null and tatil_private.can_manage(p_class))) then raise exception 'FORBIDDEN'; end if;
 if p_class is not null and not exists(select 1 from public.school_classes where id=p_class and active) then raise exception 'INVALID_CLASS'; end if;
 if p_resource is not null and (char_length(p_resource)>2000 or p_resource !~ '^https://[A-Za-z0-9][A-Za-z0-9.-]*(:[0-9]+)?(/[^[:space:]]*)?$') then raise exception 'INVALID_RESOURCE_URL'; end if;
 insert into public.school_notices(title,body,class_id,author_id,resource_url,event_at) values(trim(p_title),trim(p_body),p_class,auth.uid(),p_resource,p_event) returning school_notices.id into notice_id;
 return notice_id;
end $$;
create function tatil_private.archive_notice(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if not tatil_private.is_member() then raise exception 'FORBIDDEN'; end if;
 update public.school_notices set active=false where id=p_id and (tatil_private.is_admin() or (author_id=auth.uid() and tatil_private.can_manage(class_id)));
 if not found then raise exception 'FORBIDDEN'; end if;
end $$;
create function public.publish_notice(p_title text,p_body text,p_class text,p_resource text,p_event timestamptz) returns uuid language sql security invoker set search_path='' as $$select tatil_private.publish_notice(p_title,p_body,p_class,p_resource,p_event)$$;
create function public.archive_notice(p_id uuid) returns void language sql security invoker set search_path='' as $$select tatil_private.archive_notice(p_id)$$;
revoke execute on function tatil_private.publish_notice(text,text,text,text,timestamptz),tatil_private.archive_notice(uuid),public.publish_notice(text,text,text,text,timestamptz),public.archive_notice(uuid) from public,anon,authenticated;
grant execute on function tatil_private.publish_notice(text,text,text,text,timestamptz),tatil_private.archive_notice(uuid),public.publish_notice(text,text,text,text,timestamptz),public.archive_notice(uuid) to authenticated;
commit;
