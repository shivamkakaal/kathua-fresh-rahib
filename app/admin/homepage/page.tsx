"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Megaphone, Layout, Info, Plus, Trash2 } from "lucide-react";

type Settings = Record<string, string>;

export default function HomepageCMSPage() {
  const supabase = createClient();
  const [settings, setSettings] = useState<Settings>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  // Banner tickers (stored as JSON array)
  const [bannerItems, setBannerItems] = useState<string[]>([]);
  const [newBannerItem, setNewBannerItem] = useState("");

  useEffect(() => {
    loadSettings();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("site_settings")
      .select("key, value");
    const map: Settings = {};
    (data || []).forEach((row) => { map[row.key] = row.value; });
    setSettings(map);

    // Parse banner items from JSON
    try {
      const bannerJson = map["announcement_banner_items"];
      if (bannerJson) setBannerItems(JSON.parse(bannerJson));
      else setBannerItems(["Free Delivery on orders above ₹199", "100% Fresh • No Preservatives", "New: Watermelon Juice Now Available!"]);
    } catch {
      setBannerItems(["Free Delivery on orders above ₹199", "100% Fresh • No Preservatives"]);
    }
    setLoading(false);
  };

  const saveSection = async (sectionKey: string, updates: Record<string, string>) => {
    setSaving(sectionKey);
    for (const [key, value] of Object.entries(updates)) {
      const { data: existing } = await supabase
        .from("site_settings")
        .select("id")
        .eq("key", key)
        .single();
      if (existing) {
        await supabase.from("site_settings").update({ value }).eq("key", key);
      } else {
        await supabase.from("site_settings").insert({ key, value });
      }
    }
    setSettings((prev) => ({ ...prev, ...updates }));
    setSaving(null);
    setSaved(sectionKey);
    setTimeout(() => setSaved(null), 2000);
  };

  const handleHeroSave = () =>
    saveSection("hero", {
      hero_headline: settings["hero_headline"] || "Pure. Fresh. Yours.",
      hero_tagline: settings["hero_tagline"] || "Handpicked fruits & healthy bowls, prepared fresh daily in Kathua",
      hero_cta_primary_text: settings["hero_cta_primary_text"] || "Order Now",
      hero_cta_primary_link: settings["hero_cta_primary_link"] || "/menu",
      hero_cta_secondary_text: settings["hero_cta_secondary_text"] || "Explore Menu",
      hero_cta_secondary_link: settings["hero_cta_secondary_link"] || "/menu",
    });

  const handleBannerSave = () =>
    saveSection("banner", { announcement_banner_items: JSON.stringify(bannerItems) });

  const handleWhyUsSave = () =>
    saveSection("why_us", {
      why_us_1_title: settings["why_us_1_title"] || "100% Fresh Fruits",
      why_us_1_desc: settings["why_us_1_desc"] || "Handpicked daily from trusted local farms",
      why_us_2_title: settings["why_us_2_title"] || "No Preservatives",
      why_us_2_desc: settings["why_us_2_desc"] || "Zero chemicals, zero additives — pure natural taste",
      why_us_3_title: settings["why_us_3_title"] || "Hygienic Packaging",
      why_us_3_desc: settings["why_us_3_desc"] || "FDA-grade containers with tamper-proof sealing",
      why_us_4_title: settings["why_us_4_title"] || "Fitness Friendly",
      why_us_4_desc: settings["why_us_4_desc"] || "Perfect for gym-goers and health enthusiasts",
      why_us_5_title: settings["why_us_5_title"] || "Fresh Daily Prep",
      why_us_5_desc: settings["why_us_5_desc"] || "Everything prepared fresh each morning",
    });

  const set = (key: string, value: string) =>
    setSettings((prev) => ({ ...prev, [key]: value }));

  const addBannerItem = () => {
    if (newBannerItem.trim()) {
      setBannerItems((prev) => [...prev, newBannerItem.trim()]);
      setNewBannerItem("");
    }
  };

  const removeBannerItem = (index: number) =>
    setBannerItems((prev) => prev.filter((_, i) => i !== index));

  if (loading) return <div className="text-center py-20 text-gray-400">Loading CMS…</div>;

  const SaveButton = ({ section }: { section: string; onSave: () => void }) => (
    <button
      onClick={() => {
        if (section === "hero") handleHeroSave();
        else if (section === "banner") handleBannerSave();
        else if (section === "why_us") handleWhyUsSave();
      }}
      disabled={saving === section}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
        saved === section
          ? "bg-green-100 text-green-700"
          : "bg-green-600 text-white hover:bg-green-700"
      } disabled:opacity-50`}
    >
      <Save size={16} />
      {saving === section ? "Saving…" : saved === section ? "Saved ✓" : "Save Changes"}
    </button>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Homepage CMS</h1>
        <p className="text-sm text-gray-500">Manage the copy and content displayed on your homepage</p>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
            <Layout size={18} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Hero Section</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Main Headline</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500"
              value={settings["hero_headline"] || "Pure. Fresh. Yours."}
              onChange={(e) => set("hero_headline", e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Tagline / Subheading</label>
            <textarea
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500 resize-none"
              rows={2}
              value={settings["hero_tagline"] || "Handpicked fruits & healthy bowls, prepared fresh daily in Kathua"}
              onChange={(e) => set("hero_tagline", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Primary Button Text</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500"
              value={settings["hero_cta_primary_text"] || "Order Now"}
              onChange={(e) => set("hero_cta_primary_text", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Primary Button Link</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500"
              value={settings["hero_cta_primary_link"] || "/menu"}
              onChange={(e) => set("hero_cta_primary_link", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Secondary Button Text</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500"
              value={settings["hero_cta_secondary_text"] || "Explore Menu"}
              onChange={(e) => set("hero_cta_secondary_text", e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">Secondary Button Link</label>
            <input
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-green-500"
              value={settings["hero_cta_secondary_link"] || "/menu"}
              onChange={(e) => set("hero_cta_secondary_link", e.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <SaveButton section="hero" onSave={handleHeroSave} />
        </div>
      </div>

      {/* Announcement Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Megaphone size={18} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Announcement Banner</h2>
          <span className="text-xs text-gray-400">(Ticker / Marquee at the top of the page)</span>
        </div>

        <div className="space-y-2">
          {bannerItems.map((item, index) => (
            <div key={index} className="flex items-center gap-3">
              <input
                className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-green-500"
                value={item}
                onChange={(e) => {
                  const updated = [...bannerItems];
                  updated[index] = e.target.value;
                  setBannerItems(updated);
                }}
              />
              <button
                onClick={() => removeBannerItem(index)}
                className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <input
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-green-500"
            placeholder="Add new announcement item…"
            value={newBannerItem}
            onChange={(e) => setNewBannerItem(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") addBannerItem(); }}
          />
          <button
            onClick={addBannerItem}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            <Plus size={16} /> Add
          </button>
        </div>
        <div className="flex justify-end pt-2">
          <SaveButton section="banner" onSave={handleBannerSave} />
        </div>
      </div>

      {/* Why Choose Us */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Info size={18} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">&apos;Why Choose Us&apos; Section</h2>
        </div>

        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((num) => (
            <div key={num} className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Point {num} Title</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:border-green-500"
                  value={settings[`why_us_${num}_title`] || ""}
                  onChange={(e) => set(`why_us_${num}_title`, e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">Point {num} Description</label>
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:border-green-500"
                  value={settings[`why_us_${num}_desc`] || ""}
                  onChange={(e) => set(`why_us_${num}_desc`, e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end pt-2">
          <SaveButton section="why_us" onSave={handleWhyUsSave} />
        </div>
      </div>
    </div>
  );
}
