import { customerCookie, ensureCustomerToken, json } from "@/lib/http";
import { listCustomerOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { token, setCookie } = ensureCustomerToken(request);
  const orders = await listCustomerOrders(token);
  const response = json({ orders });
  if (setCookie) response.headers.append("set-cookie", customerCookie(token, request));
  return response;
}
