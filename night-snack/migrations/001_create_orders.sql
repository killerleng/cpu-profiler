create table if not exists orders (
  id text primary key,
  customer_token text not null,
  customer_name text not null default '亲爱的',
  status text not null,
  items jsonb not null,
  remark text not null default '',
  rider_name text not null default 'QCC',
  rider_note text not null default '',
  nudge_count integer not null default 0,
  last_nudged_at timestamptz,
  rating smallint,
  rating_tags jsonb not null default '[]'::jsonb,
  rating_comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  accepted_at timestamptz,
  delivering_at timestamptz,
  delivered_at timestamptz,
  confirmed_at timestamptz,
  rated_at timestamptz,
  cancelled_at timestamptz
);

create index if not exists orders_customer_token_idx on orders (customer_token, created_at desc);
create index if not exists orders_status_idx on orders (status, created_at desc);
create index if not exists orders_created_at_idx on orders (created_at desc);
