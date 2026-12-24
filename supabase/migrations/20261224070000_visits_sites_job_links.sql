-- ---------- how often a shared resume or a personal page was opened ----------
-- Only a number per day. Nothing about the visitor is stored: no address, no device, no time of day.
create table public.visits (
  user_id uuid not null,
  resume_id text not null,
  place text not null check (place in ('link', 'site')),
  day date not null default current_date,
  views integer not null default 0,
  saves integer not null default 0,
  primary key (user_id, resume_id, place, day),
  foreign key (user_id, resume_id) references public.resumes(user_id, id) on delete cascade
);
alter table public.visits enable row level security;
create policy "own visits" on public.visits for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.visits from anon, authenticated;
grant select on public.visits to authenticated;

-- ---------- personal page ----------
create table public.sites (
  user_id uuid not null default auth.uid(),
  resume_id text not null,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' and slug !~ '--' and slug not in ('preview', 'admin', 'opekhar', 'support', 'help', 'login', 'about')),
  look jsonb not null default '{}'::jsonb check (jsonb_typeof(look) = 'object' and octet_length(look::text) < 4000),
  created_at timestamptz not null default now(),
  primary key (user_id, resume_id),
  foreign key (user_id, resume_id) references public.resumes(user_id, id) on delete cascade
);
alter table public.sites enable row level security;
create policy "own sites" on public.sites for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.sites from anon, authenticated;
grant select, delete on public.sites to authenticated;
grant insert (resume_id, slug, look), update (slug, look) on public.sites to authenticated;

-- Deleting a resume also ends its link and its page.
create or replace function public.end_share() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.shares s where s.user_id = new.user_id and s.resume_id = new.id;
  delete from public.sites s where s.user_id = new.user_id and s.resume_id = new.id;
  delete from public.visits v where v.user_id = new.user_id and v.resume_id = new.id;
  return new;
end $$;

-- What a visitor of a personal page gets. Phone, email, city and photo are left out here, on the server, unless the owner shows them.
create function public.open_site(page text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('look', s.look, 'data',
    (r.data - 'letter' - 'ad' - 'title' - 'job' - 'prep' - 'p')
    || jsonb_build_object('p', coalesce(r.data->'p', '{}'::jsonb)
      - (case when s.look->>'phone' = 'true' then array[]::text[] else array['phone'] end
      || case when s.look->>'email' = 'true' then array[]::text[] else array['email'] end
      || case when s.look->>'city' = 'true' then array[]::text[] else array['city'] end
      || case when s.look->>'photo' = 'true' then array[]::text[] else array['photo'] end))
    || jsonb_build_object('sections', case when jsonb_typeof(r.data->'sections') = 'array' then coalesce((
      select jsonb_agg(x.s order by x.n) from jsonb_array_elements(r.data->'sections') with ordinality x(s, n)
      where x.s->>'hidden' is distinct from 'true' and not coalesce(s.look->'skip', '["refs"]'::jsonb) ? (x.s->>'kind')), '[]'::jsonb) else '[]'::jsonb end))
  from public.sites s join public.resumes r on r.user_id = s.user_id and r.id = s.resume_id
  where s.slug = lower(page) and not r.deleted
$$;

-- Adds one to today's number. At most 2000 a day for one resume, so nobody can fill the table or fake a crowd without end.
create function public.count_visit(link uuid default null, page text default null, saved boolean default false) returns void language plpgsql volatile security definer set search_path = '' as $$
declare u uuid; i text; w text;
begin
  if link is not null then select s.user_id, s.resume_id, 'link' into u, i, w from public.shares s where s.token = link;
  elsif page is not null then select s.user_id, s.resume_id, 'site' into u, i, w from public.sites s where s.slug = lower(page); end if;
  if u is null or u = auth.uid() then return; end if;
  insert into public.visits as v (user_id, resume_id, place, views, saves) values (u, i, w, case when saved then 0 else 1 end, case when saved then 1 else 0 end)
  on conflict (user_id, resume_id, place, day) do update set views = least(2000, v.views + excluded.views), saves = least(2000, v.saves + excluded.saves);
  delete from public.visits v where v.user_id = u and v.resume_id = i and v.day < current_date - 365;
end $$;

-- ---------- job ads by link ----------
-- Keeps the function that reads a job ad from being misused. "who" is a fingerprint that changes every day.
create table private.fetches (who text not null, hour timestamptz not null, n integer not null default 1, primary key (who, hour));
alter table private.fetches enable row level security;
revoke all on private.fetches from anon, authenticated;
create function public.claim_fetch(who text) returns boolean language plpgsql volatile security definer set search_path = '' as $$
declare h timestamptz := date_trunc('hour', now()); mine integer; everyone integer;
begin
  delete from private.fetches f where f.hour < now() - interval '1 day';
  insert into private.fetches as f (who, hour) values (left(claim_fetch.who, 64), h) on conflict on constraint fetches_pkey do update set n = f.n + 1 returning f.n into mine;
  select sum(f.n) into everyone from private.fetches f where f.hour = h;
  return mine <= 30 and everyone <= 600;
end $$;

revoke all on function public.open_site(text), public.count_visit(uuid, text, boolean), public.claim_fetch(text) from public, anon, authenticated;
grant execute on function public.open_site(text), public.count_visit(uuid, text, boolean) to anon, authenticated;
grant execute on function public.claim_fetch(text) to service_role;
