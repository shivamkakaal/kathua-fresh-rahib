import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProductsClient from "./ProductsClient";

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const supabase = await createClient();

  // Validate Admin Access server-side
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "admin") redirect("/");

  // Fetch Products with their Categories
  const { data: products } = await supabase
    .from("products")
    .select(`
      *,
      categories ( name )
    `)
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });

  return <ProductsClient initialProducts={products || []} />;
}
