import { notifyOrderPlaced } from "@/lib/orderNotification";

export async function POST(req) {
  const order = await req.json();

  // 1️⃣ Save order to DB here
  // await Order.create(order);

  // 2️⃣ Send WhatsApp notifications
  await notifyOrderPlaced({ order });

  return Response.json({ success: true });
}
