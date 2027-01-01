-- Company-scoped API credentials and external payroll journal imports.
-- Keys are stored as SHA-256 hashes; only the one-time plaintext is shown to the owner.

create table public.company_api_keys (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  key_prefix text not null,
  key_hash text not null unique,
  scopes text[] not null default array['journal_entries:write']::text[],
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint company_api_keys_supported_scope
    check (scopes = array['journal_entries:write']::text[])
);

create index company_api_keys_company_idx on public.company_api_keys(company_id);
create index company_api_keys_active_hash_idx on public.company_api_keys(key_hash) where revoked_at is null;

alter table public.company_api_keys enable row level security;
revoke all on public.company_api_keys from anon, authenticated;
grant select (id, company_id, name, key_prefix, scopes, last_used_at, revoked_at, created_at)
  on public.company_api_keys to authenticated;
grant insert (company_id, created_by, name, key_prefix, key_hash, scopes)
  on public.company_api_keys to authenticated;
grant update (revoked_at) on public.company_api_keys to authenticated;

create policy "company admins can view API keys"
  on public.company_api_keys for select to authenticated
  using (
    public.is_company_admin(company_id)
    or exists (
      select 1 from public.companies c
      where c.id = company_api_keys.company_id and c.user_id = auth.uid()
    )
  );

create policy "company admins can create API keys"
  on public.company_api_keys for insert to authenticated
  with check (
    created_by = auth.uid()
    and scopes = array['journal_entries:write']::text[]
    and (
      public.is_company_admin(company_id)
      or exists (
        select 1 from public.companies c
        where c.id = company_api_keys.company_id and c.user_id = auth.uid()
      )
    )
  );

create policy "company admins can revoke API keys"
  on public.company_api_keys for update to authenticated
  using (
    revoked_at is null
    and (
      public.is_company_admin(company_id)
      or exists (
        select 1 from public.companies c
        where c.id = company_api_keys.company_id and c.user_id = auth.uid()
      )
    )
  )
  with check (
    revoked_at is not null
    and (
      public.is_company_admin(company_id)
      or exists (
        select 1 from public.companies c
        where c.id = company_api_keys.company_id and c.user_id = auth.uid()
      )
    )
  );

create table public.company_api_rate_limits (
  api_key_id uuid primary key references public.company_api_keys(id) on delete cascade,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.company_api_rate_limits enable row level security;
revoke all on public.company_api_rate_limits from anon, authenticated;

create table public.external_journal_imports (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  api_key_id uuid not null references public.company_api_keys(id),
  journal_entry_id uuid not null unique references public.journal_entries(id),
  external_source text not null check (char_length(external_source) between 1 and 80),
  external_id text not null check (char_length(external_id) between 1 and 120),
  payload_hash text not null check (payload_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  constraint external_journal_imports_source_id_unique
    unique (company_id, external_source, external_id)
);
create index external_journal_imports_company_created_idx
  on public.external_journal_imports(company_id, created_at desc);
alter table public.external_journal_imports enable row level security;
revoke all on public.external_journal_imports from anon, authenticated;

create or replace function public.consume_company_api_rate_limit(
  p_api_key_id uuid,
  p_now timestamptz default now(),
  p_limit integer default 60
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_count integer;
begin
  if p_limit < 1 or p_limit > 600 then
    raise exception 'Invalid rate limit';
  end if;

  insert into public.company_api_rate_limits as limits
    (api_key_id, window_started_at, request_count, updated_at)
  values (p_api_key_id, p_now, 1, p_now)
  on conflict (api_key_id) do update
    set request_count = case
          when limits.window_started_at <= p_now - interval '1 minute' then 1
          else limits.request_count + 1
        end,
        window_started_at = case
          when limits.window_started_at <= p_now - interval '1 minute' then p_now
          else limits.window_started_at
        end,
        updated_at = p_now
  returning request_count into v_count;

  return v_count <= p_limit;
end;
$function$;

revoke all on function public.consume_company_api_rate_limit(uuid, timestamptz, integer)
  from public, anon, authenticated;
grant execute on function public.consume_company_api_rate_limit(uuid, timestamptz, integer)
  to service_role;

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

-- Allow the established reversal workflow to reverse imported payroll journals.
create or replace function public.void_manual_journal_entry(p_entry_id uuid)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog
as $function$
declare
  v_entry public.journal_entries%rowtype;
  v_reversal_id uuid;
  v_line_count integer;
  v_actor_role public.company_member_role;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_entry
    from public.journal_entries
   where id = p_entry_id
   for update;

  if not found or not v_entry.is_posted
     or v_entry.source_type not in ('manual', 'external_payroll')
     or v_entry.voided_at is not null
     or v_entry.reversed_by_entry_id is not null
     or v_entry.reverses_entry_id is not null then
    raise exception 'Only an active posted manual or imported payroll journal entry can be voided';
  end if;

  v_actor_role := public.get_company_role(v_entry.company_id);
  if not public.is_company_member(v_entry.company_id)
     or v_actor_role is null
     or v_actor_role not in (
       'owner'::public.company_member_role,
       'admin'::public.company_member_role,
       'accountant'::public.company_member_role
     ) then
    raise exception 'Not permitted to void this journal entry';
  end if;

  perform public.assert_journal_entry_balanced(v_entry.id);

  select pg_catalog.count(*) into v_line_count
    from public.journal_lines
   where entry_id = v_entry.id;

  if v_line_count < 2 then
    raise exception 'Journal entry has no valid lines to reverse';
  end if;

  insert into public.journal_entries (
    company_id, user_id, entry_date, reference, memo, source_type,
    reverses_entry_id, is_posted
  )
  values (
    v_entry.company_id, auth.uid(), current_date,
    case when v_entry.reference is null then null else v_entry.reference || '-VOID' end,
    'Reversal of ' || coalesce(v_entry.reference, v_entry.id::text)
      || case when v_entry.memo is null then '' else ': ' || v_entry.memo end,
    'reversal', v_entry.id, false
  )
  returning id into v_reversal_id;

  insert into public.journal_lines (
    company_id, user_id, entry_id, account_id, debit, credit, description
  )
  select
    v_entry.company_id, auth.uid(), v_reversal_id, jl.account_id,
    jl.credit, jl.debit,
    case when jl.description is null then 'Reversal' else 'Reversal: ' || jl.description end
  from public.journal_lines jl
  where jl.entry_id = v_entry.id;

  update public.journal_entries
     set is_posted = true
   where id = v_reversal_id;

  update public.journal_entries
     set voided_at = pg_catalog.now(),
         voided_by = auth.uid(),
         reversed_by_entry_id = v_reversal_id
   where id = v_entry.id;

  return v_reversal_id;
end;
$function$;
