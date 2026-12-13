create table if not exists public.product_costs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  material_cost numeric(12,2) not null default 0 check (material_cost >= 0),
  labor_cost numeric(12,2) not null default 0 check (labor_cost >= 0),
  overhead_cost numeric(12,2) not null default 0 check (overhead_cost >= 0),
  total_unit_cost numeric(12,2) generated always as (material_cost + labor_cost + overhead_cost) stored,
  effective_date date not null default current_date,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint product_costs_product_effective_date_key unique(product_id, effective_date)
);
create index if not exists product_costs_product_effective_date_idx on public.product_costs(product_id, effective_date desc);
alter table public.product_costs enable row level security;
grant select, insert, update, delete on public.product_costs to authenticated;
drop policy if exists "Admins can view product costs" on public.product_costs;
create policy "Admins can view product costs" on public.product_costs for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins can insert product costs" on public.product_costs;
create policy "Admins can insert product costs" on public.product_costs for insert to authenticated with check ((select public.is_admin()) and (created_by is null or created_by = (select auth.uid())));
drop policy if exists "Admins can update product costs" on public.product_costs;
create policy "Admins can update product costs" on public.product_costs for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete product costs" on public.product_costs;
create policy "Admins can delete product costs" on public.product_costs for delete to authenticated using ((select public.is_admin()));
