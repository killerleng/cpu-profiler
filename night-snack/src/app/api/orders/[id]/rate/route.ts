import { cleanText, fail, guardWrite, json, readCustomerToken } from "@/lib/http";
import { rateOrder } from "@/lib/orders";
import { RATING_TAGS } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) return fail("订单不存在", 404);
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  const token = readCustomerToken(request);
  if (!token) return fail("请重新打开点餐页", 401);
  let body: { rating?: unknown; tags?: unknown; comment?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return fail("评价内容读不出来");
  }
  const rating = Number(body.rating);
  const rawTags = Array.isArray(body.tags) ? body.tags : [];
  const tags = rawTags
    .filter((tag): tag is string => typeof tag === "string")
    .filter((tag) => (RATING_TAGS as readonly string[]).includes(tag))
    .slice(0, 6);
  try {
    const order = await rateOrder(token, id, rating, tags, cleanText(body.comment, 80));
    return json({ order });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "评价失败");
  }
}
