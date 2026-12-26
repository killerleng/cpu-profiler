import { fail, guardWrite, json, readCustomerToken } from "@/lib/http";
import { confirmOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) return fail("订单不存在", 404);
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  const token = readCustomerToken(request);
  if (!token) return fail("请重新打开点餐页", 401);
  try {
    const order = await confirmOrder(token, id);
    return json({ order });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "确认失败");
  }
}
