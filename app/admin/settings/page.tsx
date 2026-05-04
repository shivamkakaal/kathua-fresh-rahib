import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import SiteSettingsForm from "./SiteSettingsForm";

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (roleData?.role !== "admin") redirect("/");

  // Fetch all settings
  const { data: settingsRows } = await supabase.from("site_settings").select("key, value");
  const settings: Record<string, string> = Object.fromEntries(
    (settingsRows || []).map(r => [r.key, r.value ?? ""])
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--brand-dark)]">Site Settings</h1>
        <p className="text-gray-500 mt-1">Customize every aspect of your storefront. Changes are live immediately.</p>
      </div>
      <SiteSettingsForm initialSettings={settings} />
    </div>
  );
}
