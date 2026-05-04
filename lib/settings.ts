import { createClient } from "@/lib/supabase/server";

/**
 * Fetch all site settings as a key->value map.
 * Cached for 60 seconds by Next.js so the DB isn't hit on every request.
 */
export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("key, value");
    return Object.fromEntries((data || []).map(r => [r.key, r.value ?? ""]));
  } catch {
    return {};
  }
}

/**
 * Fetch all active offers ordered by sort_order.
 */
export async function getActiveOffers() {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("offers")
      .select("id, title, description, discount_label, code, emoji, gradient_from, gradient_to")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    return data || [];
  } catch {
    return [];
  }
}
