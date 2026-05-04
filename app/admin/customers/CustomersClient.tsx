"use client";

import { useState } from "react";
import { format, differenceInDays } from "date-fns";
import { User, Mail, Phone, Calendar, ShoppingBag, ShieldAlert, CheckCircle, Copy, Users as UsersIcon, Star, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";

type Customer = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean | null;
  created_at: string | null;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string | null;
};

type Props = {
  customers: Customer[];
  stats: {
    totalUsers: number;
    activeUsers: number;
    blockedUsers: number;
  };
};

export default function CustomersClient({ customers, stats }: Props) {
  const [activeTab, setActiveTab] = useState<"all" | "segments">("all");
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const now = new Date();

  // Segmentation Logic
  const segments = {
    vip: customers.filter(c => c.totalOrders >= 5 || c.totalSpent >= 5000),
    new: customers.filter(c => c.created_at && differenceInDays(now, new Date(c.created_at)) <= 7),
    atRisk: customers.filter(c => c.lastOrderDate && differenceInDays(now, new Date(c.lastOrderDate)) >= 30),
    oneTime: customers.filter(c => c.totalOrders === 1),
  };

  const copyPhones = (label: string, list: Customer[]) => {
    const phones = list.map(c => c.phone).filter(Boolean).join(", ");
    navigator.clipboard.writeText(phones);
    setCopiedLink(label);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500">Manage your store's registered users and marketing segments</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === "all" ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          All Customers
        </button>
        <button
          onClick={() => setActiveTab("segments")}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === "segments" ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
          }`}
        >
          Marketing Segments
        </button>
      </div>

      {activeTab === "all" ? (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <User size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Customers</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                  <CheckCircle size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Active Accounts</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.activeUsers}</h3>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                  <ShieldAlert size={24} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Blocked Accounts</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stats.blockedUsers}</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Customers Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Orders</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Total Spent</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined / Last Order</th>
                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        No customers found.
                      </td>
                    </tr>
                  ) : (
                    customers.map((customer) => (
                      <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 font-bold flex items-center justify-center text-sm shrink-0 uppercase">
                              {customer.name ? customer.name.charAt(0) : "U"}
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">{customer.name || "Unknown User"}</div>
                              <div className="text-xs text-gray-500">ID: {customer.id.split('-')[0]}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-sm text-gray-900">
                              <Phone size={14} className="text-gray-400" />
                              {customer.phone}
                            </div>
                            {customer.email && (
                              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Mail size={12} className="text-gray-400" />
                                {customer.email}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 font-medium">
                          {customer.totalOrders}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-gray-900 font-medium">
                          ₹{customer.totalSpent.toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-sm text-gray-900">
                              <Calendar size={14} className="text-gray-400" />
                              {format(new Date(customer.created_at || new Date()), "MMM d, yyyy")}
                            </div>
                            {customer.lastOrderDate ? (
                              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <ShoppingBag size={12} className="text-gray-400" />
                                {format(new Date(customer.lastOrderDate), "MMM d, yyyy")}
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                No orders yet
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {customer.is_active ? (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Blocked
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* VIP Customers */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <Star size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">VIP / Loyal</h3>
                  <p className="text-xs text-gray-500">5+ orders or spent ₹5000+</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-amber-500">{segments.vip.length}</span>
            </div>
            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={() => copyPhones("vip", segments.vip)}
                disabled={segments.vip.length === 0}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-medium bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors disabled:opacity-50"
              >
                {copiedLink === "vip" ? <CheckCircle size={16} /> : <Copy size={16} />}
                {copiedLink === "vip" ? "Copied!" : "Copy WhatsApp Numbers"}
              </button>
            </div>
          </div>

          {/* New Customers */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                  <User size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">New Customers</h3>
                  <p className="text-xs text-gray-500">Registered in the last 7 days</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-blue-500">{segments.new.length}</span>
            </div>
            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={() => copyPhones("new", segments.new)}
                disabled={segments.new.length === 0}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors disabled:opacity-50"
              >
                {copiedLink === "new" ? <CheckCircle size={16} /> : <Copy size={16} />}
                {copiedLink === "new" ? "Copied!" : "Copy WhatsApp Numbers"}
              </button>
            </div>
          </div>

          {/* At-Risk Customers */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">At-Risk</h3>
                  <p className="text-xs text-gray-500">No orders in the last 30 days</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-red-500">{segments.atRisk.length}</span>
            </div>
            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={() => copyPhones("atRisk", segments.atRisk)}
                disabled={segments.atRisk.length === 0}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                {copiedLink === "atRisk" ? <CheckCircle size={16} /> : <Copy size={16} />}
                {copiedLink === "atRisk" ? "Copied!" : "Copy WhatsApp Numbers"}
              </button>
            </div>
          </div>

          {/* One-Time Buyers */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 flex items-center justify-center">
                  <Clock size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">One-Time Buyers</h3>
                  <p className="text-xs text-gray-500">Only placed 1 order total</p>
                </div>
              </div>
              <span className="text-2xl font-bold text-gray-500">{segments.oneTime.length}</span>
            </div>
            <div className="pt-4 border-t border-gray-100">
              <button
                onClick={() => copyPhones("oneTime", segments.oneTime)}
                disabled={segments.oneTime.length === 0}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                {copiedLink === "oneTime" ? <CheckCircle size={16} /> : <Copy size={16} />}
                {copiedLink === "oneTime" ? "Copied!" : "Copy WhatsApp Numbers"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
