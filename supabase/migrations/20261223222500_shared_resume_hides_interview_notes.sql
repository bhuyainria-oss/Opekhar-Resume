-- Interview notes stay private, like the letter and the job ad
CREATE OR REPLACE FUNCTION public.shared_resume(link uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''
AS $function$
  select (r.data - 'letter' - 'ad' - 'title' - 'job' - 'prep') || case when jsonb_typeof(r.data->'sections') = 'array' then jsonb_build_object('sections',
    coalesce((select jsonb_agg(x.s order by x.n) from jsonb_array_elements(r.data->'sections') with ordinality x(s, n) where x.s->>'hidden' is distinct from 'true'), '[]'::jsonb)) else '{}'::jsonb end
  from public.shares s join public.resumes r on r.user_id = s.user_id and r.id = s.resume_id
  where s.token = link and not r.deleted
$function$;
