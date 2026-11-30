begin;

create table if not exists public.comfy_orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'confirmed', 'preparing', 'shipped', 'completed', 'cancelled')),
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  delivery_address text not null,
  customer_note text not null default '',
  subtotal integer not null check (subtotal >= 0),
  shipping_status text not null default 'to_confirm'
    check (shipping_status in ('to_confirm', 'confirmed'))
);

create table if not exists public.comfy_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.comfy_orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  quantity integer not null check (quantity between 1 and 30),
  unit_price integer not null check (unit_price >= 0)
);

create index if not exists comfy_orders_created_at_idx on public.comfy_orders (created_at desc);
create index if not exists comfy_order_items_order_id_idx on public.comfy_order_items (order_id);

alter table public.comfy_orders enable row level security;
alter table public.comfy_order_items enable row level security;

revoke all on table public.comfy_orders from public, anon, authenticated;
revoke all on table public.comfy_order_items from public, anon, authenticated;
grant insert, select (id) on table public.comfy_orders to service_role;
grant insert on table public.comfy_order_items to service_role;

create or replace function public.create_comfy_order(p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  new_order_id uuid;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 then
    raise exception 'Order must contain at least one item';
  end if;

  insert into public.comfy_orders (
    order_code,
    created_at,
    status,
    customer_name,
    customer_phone,
    customer_email,
    delivery_address,
    customer_note,
    subtotal,
    shipping_status
  ) values (
    p_order ->> 'order_code',
    coalesce((p_order ->> 'created_at')::timestamptz, now()),
    'pending_payment',
    p_order ->> 'customer_name',
    p_order ->> 'customer_phone',
    p_order ->> 'customer_email',
    p_order ->> 'delivery_address',
    coalesce(p_order ->> 'customer_note', ''),
    (p_order ->> 'subtotal')::integer,
    'to_confirm'
  ) returning id into new_order_id;

  insert into public.comfy_order_items (
    order_id,
    product_id,
    product_name,
    quantity,
    unit_price
  )
  select
    new_order_id,
    item.product_id,
    item.product_name,
    item.quantity,
    item.unit_price
  from jsonb_to_recordset(p_items) as item(
    product_id text,
    product_name text,
    quantity integer,
    unit_price integer
  );

  return new_order_id;
end;
$$;

revoke all on function public.create_comfy_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.create_comfy_order(jsonb, jsonb) to service_role;

commit;
