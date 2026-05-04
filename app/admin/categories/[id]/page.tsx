import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CategoryForm from "./CategoryForm";

export const dynamic = 'force-dynamic';

export default async function CategoryEditPage(props: { params: Promise<{ id: string }> }) {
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

  let category = null;

  if (params.id !== "new") {
    const { data: existingCategory, error } = await supabase
      .from("categories")
      .select("*")
      .eq("id", params.id)
      .single();

    if (error || !existingCategory) {
      redirect("/admin/categories"); // Redirect back if not found
    }
    category = existingCategory;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <CategoryForm 
        initialData={category} 
        isNew={params.id === "new"} 
      />
    </div>
  );
}
