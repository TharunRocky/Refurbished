import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function notifyOrderPlaced({ order }) {
  // Send message to CUSTOMER
  await sendWhatsAppTemplate({
    to: order.customerPhone,
    templateName: "order_confirmation",
    variables: [
      order.orderId,
      order.totalAmount,
      order.paymentMethod
    ]
  });

  // Send message to ADMIN
  await sendWhatsAppTemplate({
    to: process.env.ADMIN_WHATSAPP_NUMBER,
    templateName: "admin_new_order",
    variables: [
      order.orderId,
      order.customerName,
      order.customerPhone,
      order.totalAmount,
      order.paymentMethod
    ]
  });
}
