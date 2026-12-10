create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  table_name text not null,
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  record_id text,
  actor_id uuid,
  changed_at timestamptz not null default now(),
  old_data jsonb,
  new_data jsonb
);

create index if not exists audit_events_changed_at_idx on public.audit_events (changed_at desc);
create index if not exists audit_events_table_record_idx on public.audit_events (table_name, record_id);
create index if not exists audit_events_actor_idx on public.audit_events (actor_id, changed_at desc);

alter table public.audit_events enable row level security;
revoke all on public.audit_events from anon, authenticated;
grant select on public.audit_events to authenticated;
drop policy if exists "Admins can read audit events" on public.audit_events;
create policy "Admins can read audit events"
  on public.audit_events for select to authenticated
  using (public.is_admin());

create or replace function public.capture_audit_event()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_old jsonb;
  v_new jsonb;
  v_row jsonb;
  v_record_id text;
begin
  if tg_op = 'INSERT' then
    v_new := to_jsonb(new);
    v_row := v_new;
  elsif tg_op = 'UPDATE' then
    v_old := to_jsonb(old);
    v_new := to_jsonb(new);
    v_row := v_new;
  else
    v_old := to_jsonb(old);
    v_row := v_old;
  end if;

  v_record_id := coalesce(
    v_row->>'id',
    v_row->>'user_id',
    v_row->>'material_id',
    v_row->>'org_id',
    v_row->>'order_id',
    v_row->>'delivery_id'
  );

  insert into public.audit_events(table_name, operation, record_id, actor_id, old_data, new_data)
  values (tg_table_name, tg_op, v_record_id, auth.uid(), v_old, v_new);

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

revoke all on function public.capture_audit_event() from public, anon, authenticated;

do $$
declare
  r record;
begin
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname <> 'audit_events'
  loop
    execute format('drop trigger if exists audit_capture_row_change on public.%I', r.relname);
    execute format(
      'create trigger audit_capture_row_change after insert or update or delete on public.%I for each row execute function public.capture_audit_event()',
      r.relname
    );
  end loop;
end;
$$;

create or replace function public.confirm_order_payment(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Administrator access required.';
  end if;

  update public.orders
  set payment_status = 'paid'
  where id = p_order_id;

  if not found then
    raise exception 'Order not found.';
  end if;

  update public.transactions
  set payment_status = 'paid', transaction_date = now()
  where order_id = p_order_id;
end;
$$;

revoke all on function public.confirm_order_payment(uuid) from public, anon;
grant execute on function public.confirm_order_payment(uuid) to authenticated;
