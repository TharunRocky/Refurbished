import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function POST(req) {
  try {
    const body = await req.json();

    const { phone, template, variables } = body;

    if (!phone || !template) {
      return Response.json(
        { error: "Missing fields" },
        { status: 400 }
      );
    }

    await sendWhatsAppTemplate({
      to: phone,
      templateName: template,
    });

    return Response.json({ success: true });
  } catch (err) {
    return Response.json(
      { error: "Failed to send WhatsApp" },
      { status: 500 }
    );
  }
}
