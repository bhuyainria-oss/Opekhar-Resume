-- ---------- earlier versions: at most one a day and the newest seven per resume ----------
create table public.versions (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  resume_id text not null,
  day date not null default current_date,
  saved_at timestamptz not null default now(),
  data jsonb not null,
  unique (user_id, resume_id, day),
  foreign key (user_id, resume_id) references public.resumes(user_id, id) on delete cascade
);
alter table public.versions enable row level security;
create policy "own versions" on public.versions for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.versions from anon, authenticated;
grant select on public.versions to authenticated;

create function private.keep_version() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.deleted then                                    -- deleting a resume really removes it
    delete from public.versions v where v.user_id = new.user_id and v.resume_id = new.id;
  elsif not old.deleted and old.data is distinct from new.data then
    insert into public.versions(user_id, resume_id, data) values (old.user_id, old.id, old.data) on conflict do nothing;
    delete from public.versions v where v.user_id = new.user_id and v.resume_id = new.id and v.id not in
      (select x.id from public.versions x where x.user_id = new.user_id and x.resume_id = new.id order by x.day desc limit 7);
  end if;
  return new;
end $$;
create trigger keep_version after update on public.resumes for each row execute function private.keep_version();

-- ---------- password reset links, created by the owner for people they know ----------
create table private.resets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code_hash text not null unique,
  expires_at timestamptz not null default now() + interval '24 hours'
);
alter table private.resets enable row level security;

create function public.create_reset(address text) returns text language plpgsql security definer set search_path = '' as $$
declare who uuid; code text := replace(gen_random_uuid()::text, '-', '');
begin
  if not private.is_owner() then raise exception 'not allowed' using errcode = '42501'; end if;
  select u.id into who from auth.users u where lower(u.email) = lower(trim(address));
  if who is null then raise exception 'no_account'; end if;
  if exists (select 1 from private.owners o where o.user_id = who) then raise exception 'is_owner'; end if;
  insert into private.resets(user_id, code_hash) values (who, private.hash(code))
    on conflict (user_id) do update set code_hash = excluded.code_hash, expires_at = now() + interval '24 hours';
  return code;
end $$;

create function public.peek_reset(code text) returns text language sql stable security definer set search_path = '' as $$
  select u.email::text from private.resets r join auth.users u on u.id = r.user_id where r.code_hash = private.hash(code) and r.expires_at > now()
$$;

-- Uses the code up and signs the person out everywhere. Called only by the server function.
create function public.claim_reset(code text) returns uuid language plpgsql security definer set search_path = '' as $$
declare who uuid;
begin
  delete from private.resets r where r.code_hash = private.hash(code) and r.expires_at > now() returning r.user_id into who;
  if who is not null then delete from auth.sessions s where s.user_id = who; end if;
  return who;
end $$;

-- ---------- feedback ----------
create table public.feedback (
  id bigint generated always as identity primary key,
  message text not null check (length(message) between 3 and 2000),
  reply_to text check (length(reply_to) < 255),
  page text check (length(page) < 60),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
create policy "owner reads feedback" on public.feedback for select to authenticated using ((select private.is_owner()));
create policy "owner removes feedback" on public.feedback for delete to authenticated using ((select private.is_owner()));
revoke all on public.feedback from anon, authenticated;
grant select, delete on public.feedback to authenticated;

create function public.send_feedback(message text, reply_to text default null, page text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.feedback f where f.created_at < now() - interval '180 days';
  if (select count(*) from public.feedback f where f.created_at > now() - interval '1 day') >= 100 then raise exception 'feedback_full'; end if;
  insert into public.feedback(message, reply_to, page) values (trim(send_feedback.message), nullif(trim(send_feedback.reply_to), ''), send_feedback.page);
end $$;

revoke all on function private.keep_version(), public.create_reset(text), public.peek_reset(text), public.claim_reset(text), public.send_feedback(text, text, text) from public, anon, authenticated;
grant execute on function public.create_reset(text) to authenticated;
grant execute on function public.peek_reset(text), public.send_feedback(text, text, text) to anon, authenticated;
grant execute on function public.claim_reset(text) to service_role;
