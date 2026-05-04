"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, Globe, Package, Megaphone, Phone, Plus, Trash2, GripVertical, Image as ImageIcon, LayoutTemplate, Upload, X } from "lucide-react";

const TABS = [
  { id: "hero", label: "Hero Section", icon: Globe },
  { id: "store", label: "Store Config", icon: Package },
  { id: "announcements", label: "Announcement Bar", icon: Megaphone },
  { id: "contact", label: "Contact & Social", icon: Phone },
  { id: "branding", label: "Branding", icon: ImageIcon },
  { id: "homepage", label: "Homepage CMS", icon: LayoutTemplate },
];

interface Props {
  initialSettings: Record<string, string>;
}

export default function SiteSettingsForm({ initialSettings }: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("hero");
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // All settings state
  const [settings, setSettings] = useState<Record<string, string>>(initialSettings);

  // Announcement items (parsed from JSON string)
  const [announcements, setAnnouncements] = useState<string[]>(() => {
    try { return JSON.parse(initialSettings.announcement_items || "[]"); }
    catch { return []; }
  });

  // How it works steps
  const [howItWorksSteps, setHowItWorksSteps] = useState<any[]>(() => {
    try { 
      const parsed = JSON.parse(initialSettings.how_it_works_steps || "[]"); 
      if (parsed && parsed.length > 0) return parsed;
    } catch {}
    return [
      { id: "1", title: "Browse & Select", desc: "Choose your favorite fresh bowls, sprouts, and juices from our wide menu.", emoji: "🛒" },
      { id: "2", title: "Freshly Prepared", desc: "Your order is handcrafted with love using the freshest, premium ingredients.", emoji: "🥗" },
      { id: "3", title: "Pickup or Delivery", desc: "Collect from our store or get it delivered straight to your doorstep in Kathua.", emoji: "🚚" },
      { id: "4", title: "Enjoy Your Order", desc: "Sit back, relax, and relish your healthy, freshly prepared treat.", emoji: "💚" }
    ];
  });

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const base64 = await fileToBase64(file);
      updateSetting(key, base64);
    } catch {
      setError("Failed to process image.");
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);

    // Merge announcements back into settings
    const finalSettings = {
      ...settings,
      announcement_items: JSON.stringify(announcements),
      how_it_works_steps: JSON.stringify(howItWorksSteps),
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: finalSettings }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save");

      setSavedAt(new Date().toLocaleTimeString());
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const addAnnouncement = () => {
    setAnnouncements(prev => [...prev, "🆕 New announcement"]);
  };

  const removeAnnouncement = (idx: number) => {
    setAnnouncements(prev => prev.filter((_, i) => i !== idx));
  };

  const updateAnnouncement = (idx: number, value: string) => {
    setAnnouncements(prev => prev.map((a, i) => i === idx ? value : a));
  };

  const updateHowItWorks = (idx: number, field: string, value: string) => {
    setHowItWorksSteps(prev => prev.map((step, i) => i === idx ? { ...step, [field]: value } : step));
  };

  const inputCls = "w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all bg-white text-sm";
  const labelCls = "block text-sm font-semibold text-gray-700 mb-1.5";
  const sectionCls = "bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5";
  const sectionTitleCls = "text-base font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-3 mb-5";

  return (
    <div className="space-y-4">
      {/* Tabs + Save Button row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-[var(--brand-dark)] shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          {savedAt && !error && (
            <span className="text-xs text-green-600 font-medium">✓ Saved at {savedAt}</span>
          )}
          {error && <span className="text-xs text-red-600 font-medium">⚠ {error}</span>}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-[var(--brand-primary)] text-white rounded-xl font-semibold hover:bg-green-600 transition-colors disabled:opacity-60 shadow-md shadow-green-500/20"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Changes
          </button>
        </div>
      </div>

      {/* ============ TAB: HERO SECTION ============ */}
      {activeTab === "hero" && (
        <div className="space-y-5 animate-in fade-in">
          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🏠 Hero Section Text</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Badge Text (top pill)</label>
                <input type="text" className={inputCls} value={settings.hero_badge_text || ""} onChange={e => updateSetting("hero_badge_text", e.target.value)} placeholder="🍊 Freshness Delivered Daily" />
              </div>
              <div>
                <label className={labelCls}>Headline Line 1</label>
                <input type="text" className={inputCls} value={settings.hero_title_line1 || ""} onChange={e => updateSetting("hero_title_line1", e.target.value)} placeholder="Pure. Fresh." />
              </div>
              <div>
                <label className={labelCls}>Highlight Word (shown in green)</label>
                <input type="text" className={inputCls} value={settings.hero_title_highlight || ""} onChange={e => updateSetting("hero_title_highlight", e.target.value)} placeholder="Yours." />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Subtitle / Description</label>
                <textarea rows={2} className={inputCls} value={settings.hero_subtitle || ""} onChange={e => updateSetting("hero_subtitle", e.target.value)} placeholder="Handpicked fruits & healthy bowls, prepared fresh daily..." />
              </div>
            </div>
          </div>

          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🔘 Hero Buttons</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Primary Button Text</label>
                <input type="text" className={inputCls} value={settings.hero_cta_primary_text || ""} onChange={e => updateSetting("hero_cta_primary_text", e.target.value)} placeholder="🛒 Order Now" />
              </div>
              <div>
                <label className={labelCls}>Primary Button URL</label>
                <input type="text" className={inputCls} value={settings.hero_cta_primary_url || ""} onChange={e => updateSetting("hero_cta_primary_url", e.target.value)} placeholder="/menu" />
              </div>
              <div>
                <label className={labelCls}>Secondary Button Text</label>
                <input type="text" className={inputCls} value={settings.hero_cta_secondary_text || ""} onChange={e => updateSetting("hero_cta_secondary_text", e.target.value)} placeholder="Explore Menu →" />
              </div>
              <div>
                <label className={labelCls}>Secondary Button URL</label>
                <input type="text" className={inputCls} value={settings.hero_cta_secondary_url || ""} onChange={e => updateSetting("hero_cta_secondary_url", e.target.value)} placeholder="/menu" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB: STORE CONFIG ============ */}
      {activeTab === "store" && (
        <div className="space-y-5 animate-in fade-in">
          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🚚 Delivery & Order Settings</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Delivery Charge (₹)</label>
                <input type="number" className={inputCls} value={settings.delivery_charge || "40"} onChange={e => updateSetting("delivery_charge", e.target.value)} placeholder="40" />
              </div>
              <div>
                <label className={labelCls}>Free Delivery Above (₹)</label>
                <input type="number" className={inputCls} value={settings.free_delivery_above || "199"} onChange={e => updateSetting("free_delivery_above", e.target.value)} placeholder="199" />
              </div>
              <div>
                <label className={labelCls}>Minimum Order Amount (₹)</label>
                <input type="number" className={inputCls} value={settings.min_order_amount || "100"} onChange={e => updateSetting("min_order_amount", e.target.value)} placeholder="100" />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" className="w-5 h-5 rounded text-green-600 accent-green-500" checked={settings.delivery_enabled === "true"} onChange={e => updateSetting("delivery_enabled", e.target.checked ? "true" : "false")} />
                <span className="font-semibold text-gray-700 group-hover:text-gray-900">Enable Home Delivery</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" className="w-5 h-5 rounded accent-green-500" checked={settings.pickup_enabled === "true"} onChange={e => updateSetting("pickup_enabled", e.target.checked ? "true" : "false")} />
                <span className="font-semibold text-gray-700 group-hover:text-gray-900">Enable Store Pickup</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB: ANNOUNCEMENT BAR ============ */}
      {activeTab === "announcements" && (
        <div className="space-y-5 animate-in fade-in">
          <div className={sectionCls}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[var(--brand-dark)]">📢 Scrolling Announcement Bar</h2>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-sm text-gray-600">Enabled</span>
                <div className="relative">
                  <input type="checkbox" className="sr-only peer" checked={settings.announcement_bar_enabled === "true"} onChange={e => updateSetting("announcement_bar_enabled", e.target.checked ? "true" : "false")} />
                  <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-green-500 transition-colors"></div>
                  <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5"></div>
                </div>
              </label>
            </div>

            <div className="space-y-3">
              {announcements.map((msg, idx) => (
                <div key={idx} className="flex items-center gap-3 group">
                  <GripVertical size={16} className="text-gray-300 shrink-0" />
                  <input
                    type="text"
                    className={`${inputCls} flex-1`}
                    value={msg}
                    onChange={e => updateAnnouncement(idx, e.target.value)}
                  />
                  <button onClick={() => removeAnnouncement(idx)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button onClick={addAnnouncement} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[var(--brand-primary)] border-2 border-dashed border-green-200 rounded-xl hover:bg-green-50 transition-colors w-full justify-center mt-2">
                <Plus size={16} />
                Add Announcement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB: CONTACT & SOCIAL ============ */}
      {activeTab === "contact" && (
        <div className="space-y-5 animate-in fade-in">
          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>📞 Contact Information</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Phone Number</label>
                <input type="text" className={inputCls} value={settings.store_phone || ""} onChange={e => updateSetting("store_phone", e.target.value)} placeholder="+91 9999999999" />
              </div>
              <div>
                <label className={labelCls}>WhatsApp Number (no spaces/dashes)</label>
                <input type="text" className={inputCls} value={settings.store_whatsapp || ""} onChange={e => updateSetting("store_whatsapp", e.target.value)} placeholder="+919999999999" />
              </div>
              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" className={inputCls} value={settings.store_email || ""} onChange={e => updateSetting("store_email", e.target.value)} placeholder="kathuafresh@gmail.com" />
              </div>
              <div>
                <label className={labelCls}>Store Address</label>
                <input type="text" className={inputCls} value={settings.store_address || ""} onChange={e => updateSetting("store_address", e.target.value)} placeholder="Kathua, Jammu & Kashmir" />
              </div>
            </div>
          </div>

          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🔗 Social Links</h2>
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Instagram URL</label>
                <input type="url" className={inputCls} value={settings.store_instagram || ""} onChange={e => updateSetting("store_instagram", e.target.value)} placeholder="https://instagram.com/kathuafresh" />
              </div>
              <div>
                <label className={labelCls}>Facebook URL</label>
                <input type="url" className={inputCls} value={settings.store_facebook || ""} onChange={e => updateSetting("store_facebook", e.target.value)} placeholder="https://facebook.com/kathuafresh" />
              </div>
              <div>
                <label className={labelCls}>Google Maps URL</label>
                <input type="url" className={inputCls} value={settings.google_maps_url || ""} onChange={e => updateSetting("google_maps_url", e.target.value)} placeholder="https://maps.app.goo.gl/..." />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB: BRANDING ============ */}
      {activeTab === "branding" && (
        <div className="space-y-5 animate-in fade-in">
          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🎨 Branding Assets</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className={labelCls}>Store Logo</label>
                <div className="mt-2 text-sm text-gray-500 mb-4">Recommended size: 200x50 PNG with transparent background.</div>
                {settings.store_logo ? (
                  <div className="relative group p-4 border rounded-xl bg-gray-50 inline-block">
                    <img src={settings.store_logo} alt="Logo" className="max-h-16" />
                    <button onClick={() => updateSetting("store_logo", "")} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-green-500 transition-colors">
                    <Upload className="text-gray-400 mb-2" size={24} />
                    <span className="text-sm font-medium text-gray-600">Upload Logo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, "store_logo")} />
                  </label>
                )}
              </div>
              
              <div>
                <label className={labelCls}>Favicon</label>
                <div className="mt-2 text-sm text-gray-500 mb-4">Recommended size: 32x32 or 64x64 PNG.</div>
                {settings.store_favicon ? (
                  <div className="relative group p-4 border rounded-xl bg-gray-50 inline-block">
                    <img src={settings.store_favicon} alt="Favicon" className="w-8 h-8 object-contain" />
                    <button onClick={() => updateSetting("store_favicon", "")} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-green-500 transition-colors">
                    <Upload className="text-gray-400 mb-2" size={24} />
                    <span className="text-sm font-medium text-gray-600">Upload Favicon</span>
                    <input type="file" accept="image/*" className="hidden" onChange={e => handleImageUpload(e, "store_favicon")} />
                  </label>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB: HOMEPAGE CMS ============ */}
      {activeTab === "homepage" && (
        <div className="space-y-5 animate-in fade-in">
          
          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>📖 Our Story Section</h2>
            <div className="space-y-5">
              <div>
                <label className={labelCls}>Main Paragraph Text</label>
                <textarea rows={4} className={inputCls} value={settings.our_story_text || ""} onChange={e => updateSetting("our_story_text", e.target.value)} placeholder="At Kathua Fresh, we believe that healthy living starts with what you eat..." />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-gray-100 pt-5">
                {[1, 2, 3].map(num => (
                  <div key={num} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <label className="block text-xs font-bold text-[var(--brand-dark)] mb-3">Statistic {num}</label>
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs text-gray-500 mb-1 block">Value (e.g. 500+)</span>
                        <input type="text" className={`${inputCls} py-1.5`} value={settings[`our_story_stat${num}_value`] || ""} onChange={e => updateSetting(`our_story_stat${num}_value`, e.target.value)} placeholder={num === 1 ? "500+" : num === 2 ? "20+" : "100%"} />
                      </div>
                      <div>
                        <span className="text-xs text-gray-500 mb-1 block">Label (e.g. Products)</span>
                        <input type="text" className={`${inputCls} py-1.5`} value={settings[`our_story_stat${num}_label`] || ""} onChange={e => updateSetting(`our_story_stat${num}_label`, e.target.value)} placeholder={num === 1 ? "Happy Customers" : num === 2 ? "Fresh Items" : "Organic"} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={sectionCls}>
            <h2 className={sectionTitleCls}>🛠️ How It Works Steps</h2>
            <div className="space-y-4">
              {howItWorksSteps.map((step, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50 items-start">
                  <div className="w-16">
                    <label className="block text-xs text-gray-500 mb-1">Emoji</label>
                    <input type="text" className={`${inputCls} text-center text-xl p-1`} value={step.emoji} onChange={e => updateHowItWorks(idx, "emoji", e.target.value)} />
                  </div>
                  <div className="flex-1 space-y-3 w-full">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Step {idx + 1} Title</label>
                      <input type="text" className={`${inputCls} py-1.5`} value={step.title} onChange={e => updateHowItWorks(idx, "title", e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Description</label>
                      <input type="text" className={`${inputCls} py-1.5`} value={step.desc} onChange={e => updateHowItWorks(idx, "desc", e.target.value)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
