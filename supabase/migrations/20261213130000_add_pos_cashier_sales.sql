-- Point of Sale cashier sales: store tendered cash, change and channel.
alter table public.transactions
  add column if not exists cash_received numeric(12,2),
  add column if not exists change_due numeric(12,2),
  add column if not exists sale_channel text not null default 'online';

create or replace function public.create_pos_sale(
  p_items jsonb,
  p_customer_id uuid default null,
  p_payment_method text default 'Cash',
  p_cash_received numeric default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cashier uuid := auth.uid();
  v_customer uuid;
  v_order_id uuid;
  v_order_number text;
  v_total numeric(12,2) := 0;
  v_cash numeric(12,2);
  v_change numeric(12,2) := 0;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
begin
  if v_cashier is null or not public.is_admin() then
    raise exception 'Administrator access required.';
  end if;
  if p_payment_method not in ('Cash','Card','E-wallet') then
    raise exception 'Invalid payment method.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Add at least one product to the cart.';
  end if;
  v_customer := coalesce(p_customer_id, v_cashier);
  if p_customer_id is not null and not exists (
    select 1 from public.profiles
    where id = p_customer_id and role = 'customer' and is_active = true
  ) then
    raise exception 'Selected customer is unavailable.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if coalesce(v_item->>'product_id','') = '' then raise exception 'Invalid product in cart.'; end if;
    begin v_qty := (v_item->>'quantity')::integer;
    exception when others then raise exception 'Invalid item quantity.'; end;
    if v_qty <= 0 then raise exception 'Item quantity must be greater than zero.'; end if;
    select * into v_product from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true for update;
    if not found then raise exception 'A product in the cart is unavailable.'; end if;
    if v_product.stock_quantity < v_qty then
      raise exception 'Insufficient stock for % (available: %).', v_product.name, v_product.stock_quantity;
    end if;
    v_total := v_total + (v_product.price * v_qty);
  end loop;

  if p_payment_method = 'Cash' then
    v_cash := coalesce(p_cash_received,0);
    if v_cash < v_total then raise exception 'Cash received is less than the total amount.'; end if;
    v_change := v_cash - v_total;
  else
    v_cash := v_total;
  end if;

  insert into public.orders(customer_id,total_amount,payment_method,payment_status,status,delivery_address,contact_number,notes)
  values(v_customer,v_total,p_payment_method,'paid','delivered','In-store pickup',null,
    case when p_customer_id is null then 'POS walk-in sale' else 'POS in-store sale' end)
  returning id,order_number into v_order_id,v_order_number;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product from public.products
    where id = (v_item->>'product_id')::uuid and is_active = true for update;
    insert into public.order_items(order_id,product_id,product_name,quantity,unit_price,subtotal)
    values(v_order_id,v_product.id,v_product.name,v_qty,v_product.price,v_product.price*v_qty);
    update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product.id;
    insert into public.inventory_movements(product_id,movement_type,quantity,previous_quantity,new_quantity,remarks,created_by)
    values(v_product.id,'sale',-v_qty,v_product.stock_quantity,v_product.stock_quantity-v_qty,'POS sale '||v_order_number,v_cashier);
  end loop;

  insert into public.transactions(order_id,amount,payment_method,payment_status,reference_number,cash_received,change_due,sale_channel)
  values(v_order_id,v_total,p_payment_method,'paid',v_order_number,
    case when p_payment_method='Cash' then v_cash else null end,
    case when p_payment_method='Cash' then v_change else null end,'pos');

  return jsonb_build_object('order_id',v_order_id,'order_number',v_order_number,'total',v_total,
    'cash_received',case when p_payment_method='Cash' then v_cash else null end,
    'change_due',case when p_payment_method='Cash' then v_change else null end);
end;
$$;
revoke all on function public.create_pos_sale(jsonb,uuid,text,numeric) from public, anon;
grant execute on function public.create_pos_sale(jsonb,uuid,text,numeric) to authenticated;
