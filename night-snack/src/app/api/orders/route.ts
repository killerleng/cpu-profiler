import { cleanText, customerCookie, ensureCustomerToken, fail, guardWrite, json } from "@/lib/http";
import { buildItems, createOrder, listCustomerOrders, type CartLine } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { token, setCookie } = ensureCustomerToken(request);
  const orders = await listCustomerOrders(token);
  const response = json({ orders });
  if (setCookie) response.headers.append("set-cookie", customerCookie(token, request));
  return response;
}

export async function POST(request: Request) {
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  const { token, setCookie } = ensureCustomerToken(request);
  let body: { customerName?: unknown; remark?: unknown; items?: unknown; riderName?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return fail("下单内容读不出来");
  }
  if (body.riderName !== "QCC") return fail("今晚只有骑手 QCC");
  try {
    const items = buildItems((body.items ?? []) as CartLine[]);
    const order = await createOrder({
      token,
      customerName: cleanText(body.customerName, 12) || "亲爱的",
      items,
      remark: cleanText(body.remark, 120),
    });
    const response = json({ order }, 201);
    if (setCookie) response.headers.append("set-cookie", customerCookie(token, request));
    return response;
  } catch (error) {
    return fail(error instanceof Error ? error.message : "下单失败");
  }
}
