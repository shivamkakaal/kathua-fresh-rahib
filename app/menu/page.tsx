import { createClient } from "@/lib/supabase/server";
import MenuClient from "./MenuClient";

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
  const supabase = await createClient();

  // Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  // Fetch all products
  const { data: products } = await supabase
    .from("products")
    .select("*, categories(name)")
    .eq("is_active", true)
    .eq("is_deleted", false);

  return (
    <MenuClient 
      initialCategories={categories || []} 
      initialProducts={(products || []) as any} 
    />
  );
}
