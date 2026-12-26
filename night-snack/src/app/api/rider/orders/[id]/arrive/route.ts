import { fail, json } from "@/lib/http";
import { markDelivered } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) return fail("订单不存在", 404);
  try {
    const order = await markDelivered(id);
    return json({ order });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "送达失败");
  }
}
