-- Saving an existing resume must never hit the limit, and deleted ones should not count towards 100.
create or replace function public.limit_resumes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.resumes r where r.user_id = new.user_id and r.id = new.id) then return new; end if;
  if (select count(*) filter (where not r.deleted) >= 100 or count(*) >= 900 from public.resumes r where r.user_id = new.user_id) then
    raise exception 'resume limit reached' using errcode = 'P0001';
  end if;
  return new;
end $$;
