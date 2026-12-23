-- One row per resume. "id" is the id the browser already uses.
create table public.resumes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (id ~ '^\w{3,20}$'),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 600000),
  edited_at bigint not null default 0,
  deleted boolean not null default false,
  primary key (user_id, id)
);

-- The job tracker, one row per person.
create table public.trackers (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  jobs jsonb not null default '[]'::jsonb check (jsonb_typeof(jobs) = 'array' and octet_length(jobs::text) < 300000),
  edited_at bigint not null default 0
);

-- A share link exists only while its row exists.
create table public.shares (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  resume_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, resume_id),
  foreign key (user_id, resume_id) references public.resumes(user_id, id) on delete cascade
);

alter table public.resumes enable row level security;
alter table public.trackers enable row level security;
alter table public.shares enable row level security;

create policy "own resumes" on public.resumes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own tracker" on public.trackers for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own shares" on public.shares for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.resumes, public.trackers, public.shares from anon, authenticated;
grant select, insert, update, delete on public.resumes, public.trackers to authenticated;
grant select, delete on public.shares to authenticated;
grant insert (resume_id) on public.shares to authenticated;

-- Keeps one account from filling the free database.
create function public.limit_resumes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.resumes r where r.user_id = new.user_id) >= 100 then
    raise exception 'resume limit reached' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger limit_resumes before insert on public.resumes for each row execute function public.limit_resumes();

-- Deleting a resume also ends its share link.
create function public.end_share() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.shares s where s.user_id = new.user_id and s.resume_id = new.id;
  return new;
end $$;
create trigger end_share after update of deleted on public.resumes for each row when (new.deleted) execute function public.end_share();

-- The only thing a visitor without an account can call: one resume, by its secret link.
-- The cover letter, pasted job ad and file name are left out.
create function public.shared_resume(link uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select r.data - 'letter' - 'ad' - 'title'
  from public.shares s join public.resumes r on r.user_id = s.user_id and r.id = s.resume_id
  where s.token = link and not r.deleted
$$;

-- Lets a signed-in person erase their account and everything in it.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.limit_resumes(), public.end_share(), public.shared_resume(uuid), public.delete_my_account() from public, anon, authenticated;
grant execute on function public.shared_resume(uuid) to anon, authenticated;
grant execute on function public.delete_my_account() to authenticated;
