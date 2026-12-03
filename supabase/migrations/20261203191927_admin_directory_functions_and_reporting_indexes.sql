-- Admin directory RPCs and reporting indexes. Applied to Supabase on 2026-12-03.
create index if not exists orders_customer_date_idx on public.orders(customer_id,order_date desc);
create index if not exists orders_date_status_idx on public.orders(order_date desc,status);
create index if not exists inventory_movements_product_date_idx on public.inventory_movements(product_id,created_at desc);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    nullif(new.raw_user_meta_data->>'phone','')
  );
  return new;
end;
$$;

create or replace function public.admin_customer_directory()
returns table (
  id uuid,
  full_name text,
  email text,
  phone text,
  address text,
  orders_count bigint,
  total_spent numeric,
  is_active boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  return query
  select p.id, p.full_name, u.email,
         p.phone, p.address,
         count(o.id)::bigint,
         coalesce(sum(o.total_amount),0)::numeric,
         p.is_active, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.orders o on o.customer_id = p.id
  where p.role = 'customer'::public.app_role
  group by p.id, p.full_name, u.email, p.phone, p.address, p.is_active, p.created_at
  order by p.created_at desc;
end;
$$;

create or replace function public.admin_user_directory()
returns table (
  id uuid,
  full_name text,
  email text,
  role text,
  is_active boolean,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized';
  end if;
  return query
  select p.id, p.full_name, u.email, p.role::text, p.is_active, p.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_customer_directory() from public, anon;
revoke all on function public.admin_user_directory() from public, anon;
grant execute on function public.admin_customer_directory() to authenticated;
grant execute on function public.admin_user_directory() to authenticated;
