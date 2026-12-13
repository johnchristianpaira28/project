-- Preserve the actual walk-in/customer label on POS-created orders.
alter table public.orders add column if not exists customer_name text;
-- The live create_pos_sale function is updated in the same migration to write this field.
