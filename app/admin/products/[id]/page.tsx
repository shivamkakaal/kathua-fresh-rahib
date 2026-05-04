import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ProductForm from "./ProductForm";

export const dynamic = 'force-dynamic';

export default async function ProductEditPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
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

  // Fetch Categories for the dropdown
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .eq("is_active", true)
    .order("name", { ascending: true });

  let product = null;

  if (params.id !== "new") {
    const { data: existingProduct, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error || !existingProduct) {
      redirect("/admin/products"); // Redirect back if product not found
    }
    product = existingProduct;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ProductForm 
        initialData={product} 
        categories={categories || []} 
        isNew={params.id === "new"} 
      />
    </div>
  );
}
