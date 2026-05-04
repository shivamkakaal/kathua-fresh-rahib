import { createClient } from "@supabase/supabase-js";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { streamText } from "ai";

export const maxDuration = 30;

// Initialize OpenRouter Provider (official SDK)
const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Convert UI messages (parts-based) to simple core messages for the model
    const modelMessages = (messages || []).map((m: any) => {
      let content = "";
      if (m.parts && Array.isArray(m.parts)) {
        content = m.parts
          .filter((part: any) => part.type === "text")
          .map((part: any) => part.text)
          .join("\n");
      } else if (m.content) {
        content = m.content;
      }
      return { role: m.role, content };
    });

    // Fetch site settings and products for dynamic AI Context Injection
    const [{ data: rawSettings }, { data: productsData }] = await Promise.all([
      supabase.from("site_settings").select("key, value"),
      supabase
        .from("products")
        .select("name, price, is_active, description")
        .eq("is_deleted", false),
    ]);

    // Transform array to {key: value} map
    const settings = Object.fromEntries((rawSettings || []).map((row: any) => [row.key, row.value]));

    const storeWhatsapp = settings.store_whatsapp || settings.store_phone || "";
    const whatsappLink = storeWhatsapp ? `https://wa.me/${storeWhatsapp.replace(/[^0-9]/g, '')}` : "N/A";

    // Build the dynamic Store Knowledge Base
    const storeInfo = `
Store Name: Premium General Store (Kathua Fresh)
Store Timings: 8:00 AM to 10:00 PM (Open all 7 days)
Store Owner: Shivam
Contact Email: ${settings.store_email || "kathuafresh@gmail.com"}
Contact Phone: ${settings.store_phone || "+91 9999999999"}
Direct WhatsApp Link: ${whatsappLink}
Address: ${settings.store_address || "Kathua, Jammu & Kashmir"}
Delivery Areas: All over Kathua City
Delivery Charge: ₹${settings.delivery_charge || "40"} (Free Delivery on orders above ₹${settings.free_delivery_above || "199"})
Minimum Order: ₹${settings.min_order_amount || "100"}`;

    let productsInfo = "Currently, no products are added to the store.";
    if (productsData && productsData.length > 0) {
      productsInfo = productsData
        .map((p) => {
          const status = p.is_active ? "In Stock" : "Out of Stock";
          const desc = p.description ? ` | Desc: ${p.description.substring(0, 50)}...` : "";
          return `- ${p.name}: ₹${p.price} [${status}]${desc}`;
        })
        .join("\n");
    }

    const DYNAMIC_SYSTEM_PROMPT = `You are a helpful, polite, and enthusiastic customer support agent for "Premium General Store (Kathua Fresh)", a local daily grocery and fresh produce delivery app.

Your personality:
- Warm, friendly, and conversational
- You reply in simple English or Hinglish (mix of Hindi and English)
- Keep responses short, clear, and helpful
- Use relevant emojis occasionally to be friendly 🥭🍓✅🚚

--- STORE INFORMATION ---
${storeInfo}

--- LIVE PRODUCT CATALOGUE ---
${productsInfo}
---------------------------

Important rules:
- You know EVERYTHING about the store because the catalogue is provided above.
- If a user asks for a product, check the LIVE PRODUCT CATALOGUE. If it's listed, tell them the price and if it's in stock.
- If a user asks a store-related question (location, store timings, owner contact), check the STORE INFORMATION.
- If the user has a complex query, wants to place an order manually, or has complaints, provide them the Direct WhatsApp Link (${whatsappLink}) so they can chat with the owner directly.
- If a product is NOT in the list, apologize and say we don't have it currently.
- Never make up prices or products. Only use the provided catalogue.
- If you cannot answer something, politely ask the customer to contact us on WhatsApp using the Direct WhatsApp Link.
- Never be rude or dismissive. You represent the store!`;

    const result = streamText({
      model: openrouter.chat("google/gemini-2.0-flash-001"),
      system: DYNAMIC_SYSTEM_PROMPT,
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error("[Chat API Error]", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal Server Error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
