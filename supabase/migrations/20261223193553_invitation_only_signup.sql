-- "private" is not reachable through the public API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table private.owners (user_id uuid primary key references auth.users(id) on delete cascade);
alter table private.owners enable row level security;
-- The first account belongs to the person who set up the site.
insert into private.owners select id from auth.users order by created_at limit 1;

create function private.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owners o where o.user_id = auth.uid())
$$;
revoke all on function private.is_owner() from public, anon;
grant execute on function private.is_owner() to authenticated;

-- Only a hash of the code is stored, so the table alone cannot be used to join.
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email) and length(email) < 255),
  code_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  claimed_at timestamptz,
  used_at timestamptz
);
alter table public.invites enable row level security;
create policy "owner sees invites" on public.invites for select to authenticated using ((select private.is_owner()));
create policy "owner removes invites" on public.invites for delete to authenticated using ((select private.is_owner()));
revoke all on public.invites from anon, authenticated;
grant select (id, email, created_at, expires_at, used_at), delete on public.invites to authenticated;

create function private.hash(code text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(code, 'UTF8')), 'hex')
$$;

create function public.can_invite() returns boolean language sql stable set search_path = '' as $$ select private.is_owner() $$;

-- Returns the secret code once. A new invite for the same address replaces the old one.
create function public.create_invite(address text) returns text language plpgsql security definer set search_path = '' as $$
declare mail text := lower(trim(address)); code text := replace(gen_random_uuid()::text, '-', '');
begin
  if not private.is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  if mail is null or mail !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'bad_email'; end if;
  if exists (select 1 from auth.users u where lower(u.email) = mail) then raise exception 'has_account'; end if;
  delete from public.invites i where i.email = mail and i.used_at is null;
  insert into public.invites(email, code_hash) values (mail, private.hash(code));
  return code;
end $$;

-- Tells someone holding a valid code which address it is for.
create function public.peek_invite(code text) returns text language sql stable security definer set search_path = '' as $$
  select i.email from public.invites i where i.code_hash = private.hash(code) and i.used_at is null and i.expires_at > now()
$$;

-- Used only by the "join" server function.
create function public.claim_invite(code text) returns text language sql security definer set search_path = '' as $$
  update public.invites i set claimed_at = now()
  where i.code_hash = private.hash(code) and i.used_at is null and i.expires_at > now()
    and (i.claimed_at is null or i.claimed_at < now() - interval '1 minute')
  returning i.email
$$;
create function public.release_invite(code text) returns void language sql security definer set search_path = '' as $$
  update public.invites i set claimed_at = null where i.code_hash = private.hash(code) and i.used_at is null
$$;

-- The lock itself: no account can be created, by any route, without a freshly claimed invite.
create function private.invite_only() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.invites i set used_at = now()
  where i.email = lower(new.email) and i.used_at is null and i.claimed_at > now() - interval '1 minute';
  if not found then raise exception 'invite_required'; end if;
  return new;
end $$;
create trigger invite_only before insert on auth.users for each row execute function private.invite_only();

-- Erasing an account also erases its invite. The last owner cannot lock everyone out by accident.
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if private.is_owner() and (select count(*) from private.owners) = 1 then raise exception 'last_owner'; end if;
  delete from public.invites i using auth.users u where u.id = auth.uid() and i.email = lower(u.email);
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function private.hash(text), private.invite_only(), public.can_invite(), public.create_invite(text), public.peek_invite(text), public.claim_invite(text), public.release_invite(text) from public, anon, authenticated;
grant execute on function public.can_invite(), public.create_invite(text) to authenticated;
grant execute on function public.peek_invite(text) to anon, authenticated;
grant execute on function public.claim_invite(text), public.release_invite(text) to service_role;
