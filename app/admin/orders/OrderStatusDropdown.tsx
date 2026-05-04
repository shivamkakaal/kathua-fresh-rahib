"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const STATUS_MAP: Record<string, { label: string, color: string }> = {
  placed: { label: "Placed", color: "text-orange-700 bg-orange-100" },
  accepted: { label: "Accepted", color: "text-blue-700 bg-blue-100" },
  out_for_delivery: { label: "Out for Delivery", color: "text-purple-700 bg-purple-100" },
  delivered: { label: "Delivered", color: "text-green-700 bg-green-100" },
  cancelled: { label: "Cancelled", color: "text-red-700 bg-red-100" },
};

export default function OrderStatusDropdown({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setSelectedStatus(newStatus);
    setIsUpdating(true);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to update status");
      }
      
      router.refresh();
    } catch (err: any) {
      alert(err.message);
      setSelectedStatus(currentStatus); // revert on failure
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="relative inline-flex items-center gap-2">
      <select
        value={selectedStatus}
        onChange={handleStatusChange}
        disabled={isUpdating}
        className={`appearance-none font-bold uppercase text-xs px-3 py-1.5 rounded-full pr-8 cursor-pointer outline-none focus:ring-2 focus:ring-[var(--brand-primary)] border border-transparent transition-all ${STATUS_MAP[selectedStatus]?.color || "bg-gray-100 text-gray-700"}`}
      >
        <option value="placed">Placed</option>
        <option value="accepted">Accepted</option>
        <option value="out_for_delivery">Out for Delivery</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
      
      <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-current opacity-70">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {isUpdating && <Loader2 size={16} className="animate-spin text-gray-400 ml-1 absolute -right-6" />}
    </div>
  );
}
