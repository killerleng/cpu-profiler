import { json } from "@/lib/http";
import { listRiderOrders } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET() {
  const orders = await listRiderOrders();
  return json({ orders, riderName: "QCC" });
}
