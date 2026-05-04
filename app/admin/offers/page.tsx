import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OffersManager from "./OffersManager";

export const dynamic = 'force-dynamic';

export default async function AdminOffersPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (roleData?.role !== "admin") redirect("/");

  const { data: offers } = await supabase
    .from("offers")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--brand-dark)]">Offers Management</h1>
        <p className="text-gray-500 mt-1">Create, edit, and manage the promotional offer cards displayed on your homepage.</p>
      </div>
      <OffersManager initialOffers={offers || []} />
    </div>
  );
}
