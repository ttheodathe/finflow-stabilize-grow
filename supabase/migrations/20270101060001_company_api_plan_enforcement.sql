-- Enforce the Business/Enterprise API Access entitlement.
-- API keys are inserted by an authenticated server function, not directly by browser clients.

create or replace function public.company_has_api_access(p_company_id uuid, p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog
as $function$
declare
  v_owner_id uuid;
  v_plan text;
  v_status text;
begin
  if p_company_id is null or p_user_id is null then return false; end if;

  select c.user_id into v_owner_id
    from public.companies c where c.id = p_company_id;
  if not found or v_owner_id is null then return false; end if;

  if p_user_id <> v_owner_id and not exists (
    select 1 from public.company_members cm
    where cm.company_id = p_company_id
      and cm.user_id = p_user_id
      and cm.status::text = 'active'
      and cm.role::text in ('owner', 'admin')
  ) then
    return false;
  end if;

  select s.plan, s.status into v_plan, v_status
    from public.subscriptions s
   where s.company_id = p_company_id
     and (s.owner_id = v_owner_id or s.user_id = v_owner_id)
   order by s.updated_at desc
   limit 1;

  if not found then
    select s.plan, s.status into v_plan, v_status
      from public.subscriptions s
     where s.owner_id = v_owner_id or s.user_id = v_owner_id
     order by s.updated_at desc
     limit 1;
  end if;

  return lower(coalesce(v_plan, '')) in ('business', 'enterprise', 'growth', 'team', 'custom')
     and v_status in ('active', 'trialing');
end;
$function$;

revoke all on function public.company_has_api_access(uuid, uuid) from public, anon, authenticated;
grant execute on function public.company_has_api_access(uuid, uuid) to service_role;

revoke insert on public.company_api_keys from anon, authenticated;
grant insert (company_id, created_by, name, key_prefix, key_hash, scopes)
  on public.company_api_keys to service_role;

create or replace function public.import_external_payroll_journal(
  p_company_id uuid,
  p_created_by uuid,
  p_api_key_id uuid,
  p_entry_date date,
  p_reference text,
  p_memo text,
  p_external_source text,
  p_external_id text,
  p_payload_hash text,
  p_lines jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_existing_entry_id uuid;
  v_existing_hash text;
  v_entry_id uuid;
  v_line jsonb;
  v_account_id uuid;
  v_account_ids uuid[] := array[]::uuid[];
  v_index integer := 0;
  v_line_count integer;
  v_debit numeric;
  v_credit numeric;
  v_total_debit numeric := 0;
  v_total_credit numeric := 0;
  v_code text;
begin
  if p_company_id is null or p_created_by is null or p_api_key_id is null then
    raise exception 'Missing company, creator, or API key';
  end if;
  if p_external_source is null or char_length(btrim(p_external_source)) not between 1 and 80
     or p_external_id is null or char_length(btrim(p_external_id)) not between 1 and 120 then
    raise exception 'External source and external id are required';
  end if;
  if p_payload_hash is null or p_payload_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid payload hash';
  end if;
  if jsonb_typeof(p_lines) <> 'array' then
    raise exception 'Journal lines must be an array';
  end if;

  select count(*) into v_line_count from jsonb_array_elements(p_lines);
  if v_line_count < 2 or v_line_count > 100 then
    raise exception 'A journal must contain between 2 and 100 lines';
  end if;

  if not exists (
    select 1 from public.company_api_keys k
    where k.id = p_api_key_id
      and k.company_id = p_company_id
      and k.created_by = p_created_by
      and k.revoked_at is null
      and k.scopes @> array['journal_entries:write']::text[]
  ) then
    raise exception 'API key is not active or not permitted for this company';
  end if;

  if not exists (
    select 1 from public.companies c
    where c.id = p_company_id
      and (
        c.user_id = p_created_by
        or exists (
          select 1 from public.company_members cm
          where cm.company_id = p_company_id
            and cm.user_id = p_created_by
            and cm.status = 'active'::public.company_member_status
            and cm.role in (
              'owner'::public.company_member_role,
              'admin'::public.company_member_role
            )
        )
      )
  ) then
    raise exception 'API key creator is no longer an active company owner or admin';
  end if;

  if not public.company_has_api_access(p_company_id, p_created_by) then
    raise exception 'API access requires an active Business or Enterprise plan and an active company owner or administrator';
  end if;

  -- Serialize retries for the same company/source/external id.
  perform pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_company_id::text || ':' || p_external_source || ':' || p_external_id, 0)
  );

  select journal_entry_id, payload_hash
    into v_existing_entry_id, v_existing_hash
    from public.external_journal_imports
   where company_id = p_company_id
     and external_source = p_external_source
     and external_id = p_external_id
   for update;

  if found then
    if v_existing_hash <> p_payload_hash then
      raise exception 'Idempotency conflict: this external id was already used with a different payload';
    end if;
    return pg_catalog.jsonb_build_object(
      'journal_entry_id', v_existing_entry_id,
      'duplicate', true,
      'status', 'posted'
    );
  end if;

  -- Validate every line and resolve each account inside the company boundary.
  for v_line in select value from jsonb_array_elements(p_lines) as lines(value)
  loop
    v_index := v_index + 1;
    v_code := nullif(btrim(v_line->>'account_code'), '');
    if v_code is null then
      raise exception 'Every line requires an account_code';
    end if;

    v_debit := coalesce(nullif(v_line->>'debit', '')::numeric, 0);
    v_credit := coalesce(nullif(v_line->>'credit', '')::numeric, 0);

    if v_debit < 0 or v_credit < 0
       or v_debit::text in ('NaN', 'Infinity', '-Infinity')
       or v_credit::text in ('NaN', 'Infinity', '-Infinity')
       or v_debit <> round(v_debit, 2)
       or v_credit <> round(v_credit, 2) then
      raise exception 'Line amounts must be finite, non-negative, and limited to two decimal places';
    end if;
    if (v_debit = 0 and v_credit = 0) or (v_debit > 0 and v_credit > 0) then
      raise exception 'Each line must contain either a positive debit or a positive credit';
    end if;

    select a.id into v_account_id
      from public.accounts a
     where a.company_id = p_company_id
       and a.code = v_code
       and a.is_active = true;

    if v_account_id is null then
      raise exception 'Account code % is not active in this company chart of accounts', v_code;
    end if;

    v_account_ids := pg_catalog.array_append(v_account_ids, v_account_id);
    v_total_debit := v_total_debit + v_debit;
    v_total_credit := v_total_credit + v_credit;
    v_account_id := null;
  end loop;

  if round(v_total_debit, 2) <= 0
     or round(v_total_debit, 2) <> round(v_total_credit, 2) then
    raise exception 'Journal debits must equal credits and be greater than zero';
  end if;

  insert into public.journal_entries (
    company_id, user_id, entry_date, reference, memo, source_type, source_id, is_posted
  )
  values (
    p_company_id,
    p_created_by,
    p_entry_date,
    coalesce(nullif(btrim(p_reference), ''), p_external_source || ':' || p_external_id),
    nullif(btrim(p_memo), ''),
    'external_payroll',
    null,
    true
  )
  returning id into v_entry_id;

  v_index := 0;
  for v_line in select value from jsonb_array_elements(p_lines) as lines(value)
  loop
    v_index := v_index + 1;
    v_debit := coalesce(nullif(v_line->>'debit', '')::numeric, 0);
    v_credit := coalesce(nullif(v_line->>'credit', '')::numeric, 0);

    insert into public.journal_lines (
      company_id, user_id, entry_id, account_id, debit, credit, description
    )
    values (
      p_company_id,
      p_created_by,
      v_entry_id,
      v_account_ids[v_index],
      v_debit,
      v_credit,
      nullif(btrim(v_line->>'description'), '')
    );
  end loop;

  insert into public.external_journal_imports (
    company_id, api_key_id, journal_entry_id, external_source, external_id, payload_hash
  )
  values (
    p_company_id, p_api_key_id, v_entry_id, p_external_source, p_external_id, p_payload_hash
  );

  insert into public.audit_logs (
    company_id, user_id, action, entity_type, entity_id, metadata
  ) values (
    p_company_id, p_created_by, 'external_payroll_journal_imported',
    'journal_entries', v_entry_id,
    pg_catalog.jsonb_build_object(
      'external_source', p_external_source,
      'external_id', p_external_id,
      'line_count', v_line_count,
      'total_debit', round(v_total_debit, 2)
    )
  );

  return pg_catalog.jsonb_build_object(
    'journal_entry_id', v_entry_id,
    'duplicate', false,
    'status', 'posted'
  );
end;
$function$;

revoke all on function public.import_external_payroll_journal(
  uuid, uuid, uuid, date, text, text, text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.import_external_payroll_journal(
  uuid, uuid, uuid, date, text, text, text, text, text, jsonb
) to service_role;
