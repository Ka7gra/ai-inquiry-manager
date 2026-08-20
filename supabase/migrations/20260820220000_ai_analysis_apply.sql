-- Phase 2: persist validated AI analysis atomically and allow run updates.
-- Do not rewrite 20260820120000_init.sql.

grant update on table public.ai_analysis_runs to authenticated;

create policy "authenticated users can update analysis runs"
  on public.ai_analysis_runs
  for update
  to authenticated
  using (true)
  with check (true);

-- At most one in-flight analysis per inquiry. Completed/failed runs remain in history.
create unique index if not exists ai_analysis_runs_one_pending_per_inquiry
  on public.ai_analysis_runs (inquiry_id)
  where status = 'PENDING';

create or replace function public.apply_ai_analysis_success(
  p_run_id uuid,
  p_inquiry_id uuid,
  p_raw_response jsonb,
  p_parsed_result jsonb,
  p_category_code text,
  p_priority text,
  p_summary text,
  p_suggested_reply text
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_category_id uuid;
  v_updated integer;
begin
  if p_priority not in ('LOW', 'MEDIUM', 'HIGH', 'URGENT') then
    raise exception 'INVALID_PRIORITY';
  end if;

  select id
    into v_category_id
    from public.inquiry_categories
   where code = p_category_code
     and is_active = true;

  if v_category_id is null then
    raise exception 'UNKNOWN_CATEGORY';
  end if;

  update public.ai_analysis_runs
     set status = 'SUCCEEDED',
         raw_response = p_raw_response,
         parsed_result = p_parsed_result,
         error_message = null
   where id = p_run_id
     and inquiry_id = p_inquiry_id
     and status = 'PENDING';

  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    raise exception 'RUN_NOT_FOUND';
  end if;

  update public.inquiries
     set category_id = v_category_id,
         priority = p_priority,
         ai_summary = p_summary,
         ai_suggested_reply = p_suggested_reply
   where id = p_inquiry_id;

  get diagnostics v_updated = row_count;

  if v_updated = 0 then
    raise exception 'INQUIRY_NOT_FOUND';
  end if;
end;
$$;

revoke all on function public.apply_ai_analysis_success(
  uuid, uuid, jsonb, jsonb, text, text, text, text
) from public, anon;

grant execute on function public.apply_ai_analysis_success(
  uuid, uuid, jsonb, jsonb, text, text, text, text
) to authenticated;
