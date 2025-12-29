import axios from "axios";

export async function sendWhatsAppTemplate({
  to,
  templateName,
  variables = []
}) {
  try {
    const res = await axios.post(
      `https://graph.facebook.com/v19.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: "en_US" },
          components: [
            {
              type: "body",
              parameters: variables.map(v => ({
                type: "text",
                text: String(v)
              }))
            }
          ]
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    return res.data;
  } catch (err) {
    console.error("WhatsApp Error:", err.response?.data || err.message);
    throw err;
  }
}
