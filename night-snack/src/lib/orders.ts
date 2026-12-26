import { sql } from "./db";
import { getDish, SPICY_LEVELS } from "./menu";
import type { Order, OrderItem, OrderStatus } from "./types";
import { ACTIVE_STATUSES, ORDER_STATUSES } from "./types";
import { cleanText, newId } from "./http";

type OrderRow = {
  id: string;
  customer_token: string;
  customer_name: string;
  status: string;
  items: OrderItem[] | string;
  remark: string;
  rider_name: string;
  rider_note: string;
  nudge_count: number;
  last_nudged_at: string | Date | null;
  rating: number | null;
  rating_tags: string[] | string;
  rating_comment: string;
  created_at: string | Date;
  updated_at: string | Date;
  accepted_at: string | Date | null;
  delivering_at: string | Date | null;
  delivered_at: string | Date | null;
  confirmed_at: string | Date | null;
  rated_at: string | Date | null;
  cancelled_at: string | Date | null;
};

function iso(value: string | Date | null): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function parseJson<T>(value: T | string, fallback: T): T {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function toOrder(row: OrderRow): Order {
  const status = ORDER_STATUSES.includes(row.status as OrderStatus)
    ? (row.status as OrderStatus)
    : "placed";
  return {
    id: row.id,
    customerName: row.customer_name,
    status,
    items: parseJson(row.items, []),
    remark: row.remark,
    riderName: row.rider_name,
    riderNote: row.rider_note,
    nudgeCount: Number(row.nudge_count) || 0,
    lastNudgedAt: iso(row.last_nudged_at),
    rating: row.rating,
    ratingTags: parseJson(row.rating_tags, []),
    ratingComment: row.rating_comment,
    createdAt: iso(row.created_at) ?? new Date().toISOString(),
    updatedAt: iso(row.updated_at) ?? new Date().toISOString(),
    acceptedAt: iso(row.accepted_at),
    deliveringAt: iso(row.delivering_at),
    deliveredAt: iso(row.delivered_at),
    confirmedAt: iso(row.confirmed_at),
    ratedAt: iso(row.rated_at),
    cancelledAt: iso(row.cancelled_at),
  };
}

export type CartLine = {
  id: string;
  qty: number;
  spicy: string;
  note: string;
};

export function buildItems(lines: CartLine[]): OrderItem[] {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("先选几样想吃的");
  }
  if (lines.length > 20) throw new Error("一单最多 20 种菜");
  const items: OrderItem[] = [];
  const seen = new Set<string>();
  for (const line of lines) {
    const dish = getDish(String(line?.id ?? ""));
    if (!dish) throw new Error("菜单里没有这道菜");
    const key = `${dish.id}|${line.spicy}|${line.note}`;
    if (seen.has(key)) throw new Error("同一口味请合并数量");
    seen.add(key);
    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new Error("数量不对");
    const spicy = dish.spicy
      ? SPICY_LEVELS.includes(line.spicy as (typeof SPICY_LEVELS)[number])
        ? line.spicy
        : "微辣"
      : "不辣";
    items.push({
      id: dish.id,
      name: dish.name,
      emoji: dish.emoji,
      price: dish.price,
      qty,
      spicy,
      note: cleanText(line.note, 40),
    });
  }
  return items;
}

export async function listCustomerOrders(token: string): Promise<Order[]> {
  const rows = await sql<OrderRow>(
    "select * from orders where customer_token = $1 order by created_at desc limit 20",
    [token],
  );
  return rows.map(toOrder);
}

export async function getCustomerOrder(token: string, id: string): Promise<Order | null> {
  const rows = await sql<OrderRow>(
    "select * from orders where id = $1 and customer_token = $2 limit 1",
    [id, token],
  );
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function getOrder(id: string): Promise<Order | null> {
  const rows = await sql<OrderRow>("select * from orders where id = $1 limit 1", [id]);
  return rows[0] ? toOrder(rows[0]) : null;
}

export async function listRiderOrders(): Promise<Order[]> {
  const rows = await sql<OrderRow>(
    `select * from orders
     where status in ('placed', 'accepted', 'delivering', 'delivered', 'confirmed')
        or (status = 'rated' and rated_at > now() - interval '12 hours')
     order by created_at desc
     limit 30`,
  );
  return rows.map(toOrder);
}

export async function createOrder(input: {
  token: string;
  customerName: string;
  items: OrderItem[];
  remark: string;
}): Promise<Order> {
  const active = await sql<{ id: string }>(
    `select id from orders
     where customer_token = $1 and status = any($2::text[])
     limit 1`,
    [input.token, ACTIVE_STATUSES],
  );
  if (active[0]) throw new Error("还有一单没吃完，先等这单结束");

  const recent = await sql<{ count: string }>(
    `select count(*)::text as count from orders
     where customer_token = $1 and created_at > now() - interval '1 hour'`,
    [input.token],
  );
  if (Number(recent[0]?.count ?? 0) >= 8) throw new Error("今晚点得有点勤，稍后再点");

  const waiting = await sql<{ count: string }>(
    "select count(*)::text as count from orders where status = 'placed'",
  );
  if (Number(waiting[0]?.count ?? 0) >= 5) throw new Error("现在待接的单有点多，稍后再点");

  const burst = await sql<{ count: string }>(
    "select count(*)::text as count from orders where created_at > now() - interval '10 minutes'",
  );
  if (Number(burst[0]?.count ?? 0) >= 8) throw new Error("下单太频繁，稍后再试");

  const id = newId();
  const rows = await sql<OrderRow>(
    `insert into orders (id, customer_token, customer_name, status, items, remark, rider_name)
     values ($1, $2, $3, 'placed', $4::jsonb, $5, 'QCC')
     returning *`,
    [id, input.token, input.customerName, JSON.stringify(input.items), input.remark],
  );
  return toOrder(rows[0]);
}

async function transition(
  id: string,
  from: OrderStatus,
  to: OrderStatus,
  extraSql: string,
  extraParams: unknown[] = [],
): Promise<Order> {
  const rows = await sql<OrderRow>(
    `update orders
     set status = $3, updated_at = now()${extraSql}
     where id = $1 and status = $2
     returning *`,
    [id, from, to, ...extraParams],
  );
  if (!rows[0]) throw new Error("这一步现在做不了，刷新看看最新状态");
  return toOrder(rows[0]);
}

export async function cancelOrder(token: string, id: string): Promise<Order> {
  const rows = await sql<OrderRow>(
    `update orders
     set status = 'cancelled', cancelled_at = now(), updated_at = now()
     where id = $1 and customer_token = $2 and status = 'placed'
     returning *`,
    [id, token],
  );
  if (!rows[0]) throw new Error("骑手已经接单，这单不能取消了");
  return toOrder(rows[0]);
}

export async function nudgeOrder(token: string, id: string): Promise<Order> {
  const rows = await sql<OrderRow>(
    `update orders
     set nudge_count = nudge_count + 1, last_nudged_at = now(), updated_at = now()
     where id = $1 and customer_token = $2
       and status in ('placed', 'accepted', 'delivering')
       and (last_nudged_at is null or last_nudged_at < now() - interval '2 minutes')
     returning *`,
    [id, token],
  );
  if (!rows[0]) throw new Error("刚催过了，再等一会儿");
  return toOrder(rows[0]);
}

export async function confirmOrder(token: string, id: string): Promise<Order> {
  const rows = await sql<OrderRow>(
    `update orders
     set status = 'confirmed', confirmed_at = now(), updated_at = now()
     where id = $1 and customer_token = $2 and status = 'delivered'
     returning *`,
    [id, token],
  );
  if (!rows[0]) throw new Error("还没送到，先等骑手点完成");
  return toOrder(rows[0]);
}

export async function rateOrder(
  token: string,
  id: string,
  rating: number,
  tags: string[],
  comment: string,
): Promise<Order> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error("请先点星星");
  const rows = await sql<OrderRow>(
    `update orders
     set status = 'rated', rating = $3, rating_tags = $4::jsonb, rating_comment = $5,
         rated_at = now(), updated_at = now()
     where id = $1 and customer_token = $2 and status = 'confirmed'
     returning *`,
    [id, token, rating, JSON.stringify(tags), comment],
  );
  if (!rows[0]) throw new Error("确认收到之后才能评价");
  return toOrder(rows[0]);
}

export async function acceptOrder(id: string): Promise<Order> {
  return transition(id, "placed", "accepted", ", accepted_at = now()");
}

export async function startDelivery(id: string, riderNote: string): Promise<Order> {
  return transition(id, "accepted", "delivering", ", delivering_at = now(), rider_note = $4", [riderNote]);
}

export async function markDelivered(id: string): Promise<Order> {
  return transition(id, "delivering", "delivered", ", delivered_at = now()");
}

export async function saveRiderNote(id: string, riderNote: string): Promise<Order> {
  const rows = await sql<OrderRow>(
    `update orders
     set rider_note = $2, updated_at = now()
     where id = $1 and status in ('accepted', 'delivering')
     returning *`,
    [id, riderNote],
  );
  if (!rows[0]) throw new Error("现在不能改采购备注");
  return toOrder(rows[0]);
}
