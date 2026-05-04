import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import CustomersClient from "./CustomersClient";

export const dynamic = 'force-dynamic';

export default async function CustomersPage() {
  const supabase = createClient();

  // Verify admin access
  const { data: { user }, error: authError } = await (await supabase).auth.getUser();
  if (authError || !user) {
    redirect("/admin/login");
  }

  const { data: roleData } = await (await supabase)
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (!roleData || roleData.role !== "admin") {
    redirect("/");
  }

  // Fetch all customers with their orders mapping
  const { data: customers, error } = await (await supabase)
    .from("users")
    .select(`
      id,
      name,
      phone,
      email,
      avatar_url,
      is_active,
      created_at,
      orders (
        id,
        total_amount,
        created_at
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching customers:", error);
  }

  // Process data to calculate totals
  const processedCustomers = (customers || []).map((customer) => {
    const ordersArray = Array.isArray(customer.orders) ? customer.orders : [];
    const totalOrders = ordersArray.length;
    const totalSpent = ordersArray.reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);
    
    // Find last order date
    let lastOrderDate = null;
    if (ordersArray.length > 0) {
      const sortedDates = ordersArray
        .map(o => o.created_at)
        .filter(Boolean)
        .sort((a, b) => new Date(b as string).getTime() - new Date(a as string).getTime());
      
      if (sortedDates.length > 0) {
        lastOrderDate = sortedDates[0];
      }
    }

    return {
      ...customer,
      totalOrders,
      totalSpent,
      lastOrderDate,
    };
  });

  const totalUsers = processedCustomers.length;
  const activeUsers = processedCustomers.filter(c => c.is_active).length;
  const blockedUsers = totalUsers - activeUsers;

  return (
    <CustomersClient 
      customers={processedCustomers} 
      stats={{ totalUsers, activeUsers, blockedUsers }} 
    />
  );
}
