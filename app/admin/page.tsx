import { redirect } from "next/navigation";

// /admin → /admin/dashboard
export default function AdminPage() {
  redirect("/admin/dashboard");
}
