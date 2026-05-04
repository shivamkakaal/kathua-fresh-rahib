"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Loader2, Eye, EyeOff, Save, X, Edit2, Search } from "lucide-react";

type Offer = {
  id: string;
  title: string;
  description: string;
  discount_label: string;
  code: string;
  promo_code?: string;
  discount_amount?: number | null;
  discount_percent?: number | null;
  emoji: string;
  gradient_from: string;
  gradient_to: string;
  is_active: boolean;
  sort_order: number;
};

const BLANK_OFFER: Omit<Offer, "id" | "sort_order"> = {
  title: "",
  description: "",
  discount_label: "",
  code: "",
  promo_code: "",
  discount_amount: null,
  discount_percent: null,
  emoji: "🎉",
  gradient_from: "#16A34A",
  gradient_to: "#22C55E",
  is_active: true,
};

const PRESET_GRADIENTS = [
  { from: "#16A34A", to: "#22C55E", label: "Green" },
  { from: "#F97316", to: "#FFA726", label: "Orange" },
  { from: "#8B5CF6", to: "#A78BFA", label: "Purple" },
  { from: "#EC4899", to: "#F9A8D4", label: "Pink" },
  { from: "#0EA5E9", to: "#38BDF8", label: "Blue" },
  { from: "#EF4444", to: "#F87171", label: "Red" },
  { from: "#D97706", to: "#FBBF24", label: "Amber" },
];

const EMOJI_OPTIONS = ["🎉","🍓","🥤","🍊","🥑","💪","⭐","🎁","🔥","🌿"];

export default function OffersManager({ initialOffers }: { initialOffers: Offer[] }) {
  const router = useRouter();
  const [offers, setOffers] = useState<Offer[]>(initialOffers);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newOffer, setNewOffer] = useState({ ...BLANK_OFFER });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredOffers = useMemo(() => {
    return offers.filter(offer => 
      offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (offer.promo_code && offer.promo_code.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (offer.description && offer.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [offers, searchQuery]);

  const handleCreateOrUpdate = async () => {
    if (!newOffer.title) return;
    setSavingId(editingId ? "updating" : "new");
    try {
      const isEditing = !!editingId;
      const url = isEditing ? `/api/admin/offers/${editingId}` : "/api/admin/offers";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEditing ? newOffer : { ...newOffer, sort_order: offers.length + 1 }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      
      if (isEditing) {
        setOffers(prev => prev.map(o => o.id === editingId ? json.offer : o));
      } else {
        setOffers(prev => [...prev, json.offer]);
      }
      
      setIsAdding(false);
      setEditingId(null);
      setNewOffer({ ...BLANK_OFFER });
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleEditClick = (offer: Offer) => {
    setNewOffer({ ...offer });
    setEditingId(offer.id);
    setIsAdding(true);
    // Scroll to top where the editor usually opens
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleActive = async (offer: Offer) => {
    setSavingId(offer.id);
    try {
      const res = await fetch(`/api/admin/offers/${offer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !offer.is_active }),
      });
      if (!res.ok) throw new Error("Failed");
      setOffers(prev => prev.map(o => o.id === offer.id ? { ...o, is_active: !o.is_active } : o));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this offer card?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/offers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setOffers(prev => prev.filter(o => o.id !== id));
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Offer card preview component
  const OfferPreview = ({ offer }: { offer: typeof newOffer | Offer }) => (
    <div
      className="relative overflow-hidden rounded-2xl p-5 text-white"
      style={{ background: `linear-gradient(135deg, ${offer.gradient_from}, ${offer.gradient_to})` }}
    >
      <div className="absolute -top-4 -right-4 text-7xl opacity-20 rotate-12 select-none">{offer.emoji}</div>
      <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold backdrop-blur-sm mb-3">
        {offer.discount_label || "DISCOUNT"}
      </span>
      <h3 className="text-lg font-bold mb-1">{offer.title || "Offer Title"}</h3>
      <p className="text-white/80 text-xs mb-3">{offer.description || "Offer description goes here"}</p>
      <div className="flex items-center gap-2">
        <span className="px-3 py-1 bg-white/20 rounded-lg text-xs font-mono font-bold border border-white/30">
          {offer.code || "CODE"}
        </span>
        <span className="text-white/60 text-xs">Use at checkout</span>
      </div>
    </div>
  );

  const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none";

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Search offers by title, code, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
          />
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setNewOffer({ ...BLANK_OFFER });
              setEditingId(null);
              setIsAdding(true);
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2 bg-[var(--brand-primary)] text-white rounded-xl font-semibold text-sm hover:bg-green-600 transition-colors shadow-sm whitespace-nowrap"
          >
            <Plus size={18} />
            Create Offer
          </button>
        )}
      </div>

      {/* Existing Offers Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredOffers.map(offer => (
          <div key={offer.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 flex-1">
              <OfferPreview offer={offer} />
            </div>
            <div className="px-4 pb-4 flex items-center justify-between gap-2 border-t border-gray-50 pt-3 mt-auto">
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${offer.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {offer.is_active ? "Active" : "Hidden"}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEditClick(offer)}
                  className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-500"
                  title="Edit offer"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleToggleActive(offer)}
                  disabled={savingId === offer.id}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                  title={offer.is_active ? "Hide offer" : "Show offer"}
                >
                  {savingId === offer.id ? <Loader2 size={16} className="animate-spin" /> : offer.is_active ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <button
                  onClick={() => handleDelete(offer.id)}
                  disabled={deletingId === offer.id}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-500"
                  title="Delete offer"
                >
                  {deletingId === offer.id ? <Loader2 size={16} className="animate-spin text-red-400" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* Add New Card Slot */}
        {!isAdding && (
          <button
            onClick={() => {
              setNewOffer({ ...BLANK_OFFER });
              setEditingId(null);
              setIsAdding(true);
            }}
            className="rounded-2xl border-2 border-dashed border-gray-200 hover:border-[var(--brand-primary)] transition-colors flex flex-col items-center justify-center gap-3 p-8 text-gray-400 hover:text-[var(--brand-primary)] min-h-[200px] bg-gray-50 hover:bg-green-50"
          >
            <Plus size={32} />
            <span className="font-medium">Add New Offer</span>
          </button>
        )}
      </div>

      {filteredOffers.length === 0 && offers.length > 0 && (
        <div className="text-center py-12 text-gray-500 border-2 border-dashed border-gray-100 rounded-2xl">
          No offers found matching "{searchQuery}"
        </div>
      )}

      {/* New Offer / Edit Offer Editor */}
      {isAdding && (
        <div className="bg-white rounded-2xl border border-[var(--brand-primary)] shadow-lg shadow-[var(--brand-light-green)] p-6 space-y-5 relative">
          <div className="absolute -top-3 left-6 bg-[var(--brand-primary)] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            {editingId ? "Edit Mode Active" : "Creation Mode Active"}
          </div>
          <div className="flex items-center justify-between pt-2">
            <h2 className="text-xl font-bold text-[var(--brand-dark)]">{editingId ? "Update Offer Details" : "Create New Offer Card"}</h2>
            <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-400 transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Form */}
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Card Title *</label>
                  <input type="text" className={inputCls} value={newOffer.title} onChange={e => setNewOffer(p => ({ ...p, title: e.target.value }))} placeholder="First Order Special" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Discount Label (Badge)</label>
                  <input type="text" className={inputCls} value={newOffer.discount_label} onChange={e => setNewOffer(p => ({ ...p, discount_label: e.target.value }))} placeholder="20% OFF" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Promo Code (Used at Checkout) *</label>
                  <input type="text" required className={inputCls} value={newOffer.promo_code || ""} onChange={e => setNewOffer(p => ({ ...p, promo_code: e.target.value.toUpperCase(), code: p.code ? p.code : e.target.value.toUpperCase() }))} placeholder="FRESH20" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Card Display Code</label>
                  <input type="text" className={inputCls} value={newOffer.code} onChange={e => setNewOffer(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="FRESH20" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Discount Amount (₹)</label>
                  <input type="number" className={inputCls} value={newOffer.discount_amount || ""} onChange={e => setNewOffer(p => ({ ...p, discount_amount: e.target.value ? Number(e.target.value) : null, discount_percent: null }))} placeholder="e.g. 50" min="0" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Or Discount Percent (%)</label>
                  <input type="number" className={inputCls} value={newOffer.discount_percent || ""} onChange={e => setNewOffer(p => ({ ...p, discount_percent: e.target.value ? Number(e.target.value) : null, discount_amount: null }))} placeholder="e.g. 10" min="0" max="100" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Card Description</label>
                  <input type="text" className={inputCls} value={newOffer.description} onChange={e => setNewOffer(p => ({ ...p, description: e.target.value }))} placeholder="Get 20% off on your first order" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Emoji</label>
                <div className="flex gap-2 flex-wrap">
                  {EMOJI_OPTIONS.map(emoji => (
                    <button key={emoji} onClick={() => setNewOffer(p => ({ ...p, emoji }))}
                      className={`text-xl p-2 rounded-lg transition-all ${newOffer.emoji === emoji ? "bg-green-100 ring-2 ring-green-500 scale-110" : "hover:bg-gray-100"}`}>
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Card Color</label>
                <div className="flex gap-2 flex-wrap">
                  {PRESET_GRADIENTS.map(g => (
                    <button key={g.label} onClick={() => setNewOffer(p => ({ ...p, gradient_from: g.from, gradient_to: g.to }))}
                      className={`w-10 h-10 rounded-xl transition-transform hover:scale-110 ${newOffer.gradient_from === g.from ? "ring-3 ring-offset-2 ring-gray-900 scale-110" : ""}`}
                      style={{ background: `linear-gradient(135deg, ${g.from}, ${g.to})` }}
                      title={g.label} />
                  ))}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">Preview</label>
              <OfferPreview offer={newOffer} />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button onClick={() => setIsAdding(false)} className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
              Cancel
            </button>
            <button
              onClick={handleCreateOrUpdate}
              disabled={!newOffer.title || savingId === "new" || savingId === "updating"}
              className="flex items-center gap-2 px-6 py-2.5 bg-[var(--brand-primary)] text-white rounded-xl font-semibold text-sm hover:bg-green-600 transition-colors disabled:opacity-50 shadow-sm"
            >
              {savingId === "new" || savingId === "updating" ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {editingId ? "Save Changes" : "Publish Offer"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
