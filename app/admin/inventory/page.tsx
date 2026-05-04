"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { AlertTriangle, Package, CheckCircle, Pencil, Save, X } from "lucide-react";

type InventoryItem = {
  id: string;
  product_id: string;
  stock_quantity: number | null;
  reorder_level: number | null;
  updated_at: string | null;
  product_name: string;
  product_slug: string;
  is_active: boolean | null;
};

export default function InventoryPage() {
  const supabase = createClient();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState<number>(0);
  const [editReorder, setEditReorder] = useState<number>(5);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("inventory")
      .select(`
        id, product_id, stock_quantity, reorder_level, updated_at,
        products (name, slug, is_active)
      `)
      .order("stock_quantity", { ascending: true });

    const items = (data || []).map((row: Record<string, unknown>) => {
      const product = row.products as { name: string; slug: string; is_active: boolean | null } | null;
      return {
        id: row.id as string,
        product_id: row.product_id as string,
        stock_quantity: row.stock_quantity as number | null,
        reorder_level: row.reorder_level as number | null,
        updated_at: row.updated_at as string | null,
        product_name: product?.name ?? "Unknown Product",
        product_slug: product?.slug ?? "",
        is_active: product?.is_active ?? null,
      };
    });
    setInventory(items);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const startEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setEditStock(item.stock_quantity ?? 0);
    setEditReorder(item.reorder_level ?? 5);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (item: InventoryItem) => {
    setSaving(true);
    await supabase
      .from("inventory")
      .update({ stock_quantity: editStock, reorder_level: editReorder, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    // If stock reaches 0, mark product as inactive
    if (editStock === 0) {
      await supabase.from("products").update({ is_active: false }).eq("id", item.product_id);
    } else if ((item.stock_quantity ?? 0) === 0 && editStock > 0) {
      await supabase.from("products").update({ is_active: true }).eq("id", item.product_id);
    }

    setInventory((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? { ...i, stock_quantity: editStock, reorder_level: editReorder, is_active: editStock > 0 }
          : i
      )
    );
    setEditingId(null);
    setSaving(false);
  };

  const outOfStock = inventory.filter((i) => (i.stock_quantity ?? 0) === 0);
  const lowStock = inventory.filter(
    (i) => (i.stock_quantity ?? 0) > 0 && (i.stock_quantity ?? 0) <= (i.reorder_level ?? 5)
  );
  const inStock = inventory.filter((i) => (i.stock_quantity ?? 0) > (i.reorder_level ?? 5));

  const filtered = filter === "out" ? outOfStock : filter === "low" ? lowStock : inventory;

  const getStockStatus = (item: InventoryItem) => {
    const qty = item.stock_quantity ?? 0;
    if (qty === 0) return { label: "Out of Stock", color: "bg-red-100 text-red-700" };
    if (qty <= (item.reorder_level ?? 5)) return { label: "Low Stock", color: "bg-amber-100 text-amber-700" };
    return { label: "In Stock", color: "bg-green-100 text-green-700" };
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <p className="text-sm text-gray-500">Track stock levels and manage reorder thresholds</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <CheckCircle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">In Stock</p>
            <h3 className="text-2xl font-bold text-gray-900">{inStock.length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Low Stock</p>
            <h3 className="text-2xl font-bold text-gray-900">{lowStock.length}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Package size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Out of Stock</p>
            <h3 className="text-2xl font-bold text-gray-900">{outOfStock.length}</h3>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "low", "out"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all ${
              filter === f
                ? "bg-green-600 text-white shadow-md"
                : "bg-white border border-gray-200 text-gray-600 hover:border-green-300"
            }`}
          >
            {f === "all" ? `All (${inventory.length})` : f === "low" ? `Low Stock (${lowStock.length})` : `Out of Stock (${outOfStock.length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-20 text-gray-400">Loading inventory…</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No items in this view.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Stock Qty</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Reorder Level</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((item) => {
                  const status = getStockStatus(item);
                  const isEditing = editingId === item.id;
                  return (
                    <tr key={item.id} className={`hover:bg-gray-50 transition-colors ${(item.stock_quantity ?? 0) === 0 ? "opacity-70" : ""}`}>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900">{item.product_name}</div>
                        <div className="text-xs text-gray-400">{item.product_slug}</div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={editStock}
                            onChange={(e) => setEditStock(Number(e.target.value))}
                            className="w-24 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:border-green-500"
                          />
                        ) : (
                          <span className="font-bold text-gray-900">{item.stock_quantity ?? 0}</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={editReorder}
                            onChange={(e) => setEditReorder(Number(e.target.value))}
                            className="w-24 border border-gray-200 rounded-lg px-2 py-1 text-sm text-right focus:outline-none focus:border-green-500"
                          />
                        ) : (
                          <span className="text-gray-600">{item.reorder_level ?? 5}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => saveEdit(item)}
                              disabled={saving}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                            >
                              <Save size={14} /> {saving ? "Saving…" : "Save"}
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-500 border border-gray-200 hover:bg-gray-50"
                            >
                              <X size={14} /> Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(item)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-green-600 bg-green-50 hover:bg-green-100 ml-auto"
                          >
                            <Pencil size={14} /> Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
