import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { IndianRupee, ShoppingBag, Users, Clock } from "lucide-react";
import AnalyticsCharts from "@/components/admin/AnalyticsCharts";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = await createClient();

  // Validate Admin Access server-side just in case
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "admin") redirect("/");

  // Fetch KPI Data
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();

  // 1. Today's Revenue & Total Orders
  const { data: todayOrders } = await supabase
    .from("orders")
    .select("total_amount, status")
    .gte("created_at", todayISO)
    .neq("status", "cancelled");

  const todaysRevenue = todayOrders?.reduce((sum, order) => sum + Number(order.total_amount), 0) || 0;
  const totalOrdersToday = todayOrders?.length || 0;

  // 2. Pending Orders
  const { data: pendingOrders } = await supabase
    .from("orders")
    .select("id")
    .eq("status", "placed");
  
  const totalPending = pendingOrders?.length || 0;

  // 3. New Customers Today
  const { data: newCustomers } = await supabase
    .from("users")
    .select("id")
    .gte("created_at", todayISO);
  
  const totalNewCustomers = newCustomers?.length || 0;

  // 4. Analytics Data (Last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoISO = thirtyDaysAgo.toISOString();

  const { data: thirtyDaysOrders } = await supabase
    .from("orders")
    .select("total_amount, created_at")
    .gte("created_at", thirtyDaysAgoISO)
    .neq("status", "cancelled");

  // 5. Recent Orders (Last 10)
  const { data: recentOrders } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      total_amount,
      status,
      created_at,
      payment_method,
      users ( name, phone )
    `)
    .order("created_at", { ascending: false })
    .limit(10);

  const kpis = [
    { label: "Today's Revenue", value: `₹${todaysRevenue.toLocaleString()}`, icon: IndianRupee, color: "bg-green-100 text-green-600" },
    { label: "Orders Today", value: totalOrdersToday, icon: ShoppingBag, color: "bg-blue-100 text-blue-600" },
    { label: "Pending Orders", value: totalPending, icon: Clock, color: "bg-orange-100 text-orange-600" },
    { label: "New Customers", value: totalNewCustomers, icon: Users, color: "bg-purple-100 text-purple-600" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-[var(--brand-dark)]">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Welcome back. Here's what's happening with Kathua Fresh today.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${kpi.color}`}>
                <Icon size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium mb-1">{kpi.label}</p>
                <h3 className="text-2xl font-bold text-[var(--brand-dark)]">{kpi.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Chart */}
      <AnalyticsCharts orders={thirtyDaysOrders || []} />

      {/* Recent Orders Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-[var(--brand-dark)]">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
            View All Orders
          </Link>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!recentOrders || recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-[var(--brand-dark)]">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-[var(--brand-dark)]">{order.users?.name || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{order.users?.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-[var(--brand-dark)]">
                      ₹{order.total_amount}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          order.status === 'placed' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-blue-100 text-blue-700'
                      }`}>
                          {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/admin/orders/${order.id}`} className="text-[var(--brand-primary)] font-medium hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
