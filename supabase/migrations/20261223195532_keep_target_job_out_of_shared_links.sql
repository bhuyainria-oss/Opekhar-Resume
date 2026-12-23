-- A shared resume must not reveal which job it was tailored for, or sections the person has hidden.
create or replace function public.shared_resume(link uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select (r.data - 'letter' - 'ad' - 'title' - 'job') || case when jsonb_typeof(r.data->'sections') = 'array' then jsonb_build_object('sections',
    coalesce((select jsonb_agg(x.s order by x.n) from jsonb_array_elements(r.data->'sections') with ordinality x(s, n) where x.s->>'hidden' is distinct from 'true'), '[]'::jsonb)) else '{}'::jsonb end
  from public.shares s join public.resumes r on r.user_id = s.user_id and r.id = s.resume_id
  where s.token = link and not r.deleted
$$;
