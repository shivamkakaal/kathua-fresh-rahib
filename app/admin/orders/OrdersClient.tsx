"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import OrderStatusDropdown from "./OrderStatusDropdown";

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrders = useMemo(() => {
    return initialOrders.filter((order) => {
      const searchLower = searchQuery.toLowerCase();
      const orderNumber = order.order_number?.toLowerCase() || "";
      const customerName = order.users?.name?.toLowerCase() || "";
      const customerPhone = order.users?.phone?.toLowerCase() || "";
      const orderId = order.id?.toLowerCase() || "";
      
      return (
        orderNumber.includes(searchLower) ||
        customerName.includes(searchLower) ||
        customerPhone.includes(searchLower) ||
        orderId.includes(searchLower)
      );
    });
  }, [initialOrders, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--brand-dark)]">Order Management</h1>
          <p className="text-gray-500 mt-1">View, track, update, and search all customer orders.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Search by order number, customer name, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Order Details</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {!filteredOrders || filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {initialOrders.length === 0 
                      ? "No orders have been placed yet." 
                      : `No orders found matching "${searchQuery}"`}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-[var(--brand-dark)]">{order.order_number}</div>
                      <div className="text-xs text-gray-400">{order.id.split('-')[0]}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-[var(--brand-dark)]">{order.users?.name || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{order.users?.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-[var(--brand-dark)]">₹{order.total_amount}</div>
                      <div className="text-xs uppercase text-gray-500">{order.payment_method}</div>
                    </td>
                    <td className="px-6 py-4">
                      <OrderStatusDropdown orderId={order.id} currentStatus={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/admin/orders/${order.id}`}
                        className="text-[var(--brand-primary)] font-medium hover:underline p-2"
                      >
                        View Full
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
