import { cleanText, fail, guardWrite, json } from "@/lib/http";
import { saveRiderNote } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f0-9]{32}$/.test(id)) return fail("订单不存在", 404);
  const blocked = guardWrite(request);
  if (blocked) return blocked;
  let riderNote = "";
  try {
    const body = (await request.json()) as { riderNote?: unknown };
    riderNote = cleanText(body.riderNote, 80);
  } catch {
    return fail("备注读不出来");
  }
  try {
    const order = await saveRiderNote(id, riderNote);
    return json({ order });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "保存失败");
  }
}
