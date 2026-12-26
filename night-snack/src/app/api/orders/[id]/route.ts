import { customerCookie, ensureCustomerToken, fail, json } from "@/lib/http";
import { getCustomerOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) return fail("订单不存在", 404);
  const { token, setCookie } = ensureCustomerToken(request);
  const order = await getCustomerOrder(token, id);
  if (!order) return fail("订单不存在", 404);
  const response = json({ order });
  if (setCookie) response.headers.append("set-cookie", customerCookie(token, request));
  return response;
}
