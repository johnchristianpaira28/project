-- Keep customer order status in sync when an admin confirms payment.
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
  set payment_status = 'paid',
      status = case when status = 'pending' then 'confirmed' else status end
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
