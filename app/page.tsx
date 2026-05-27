import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import AnnouncementBar from "./components/AnnouncementBar";
import CategoriesSection from "./components/CategoriesSection";
import BestSellers from "./components/BestSellers";
import OffersSection from "./components/OffersSection";
import WhyChooseUs from "./components/WhyChooseUs";
import HowItWorks from "./components/HowItWorks";
import Testimonials from "./components/Testimonials";
import AboutBrand from "./components/AboutBrand";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import WhatsAppFAB from "./components/WhatsAppFAB";
import BackToTop from "./components/BackToTop";
import { getSiteSettings, getActiveOffers } from "@/lib/settings";
import { createClient } from "@/lib/supabase/server";

// Revalidate every 60 seconds so changes from admin panel appear quickly
export const revalidate = 60;

export default async function Home() {
  const supabase = await createClient();
  const [settings, offers, { data: categories }, { data: bestSellers }] = await Promise.all([
    getSiteSettings(),
    getActiveOffers(),
    supabase.from("categories").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
    supabase.from("products").select("*, categories(name)").eq("is_active", true).eq("is_deleted", false).eq("is_bestseller", true).limit(8)
  ]);

  return (
    <div style={{ overflowX: "clip", width: "100%" }}>
      {/* Navigation */}
      <Navbar />

      {/* Hero Section - Scroll-driven frame animation */}
      <HeroSection settings={settings} />

      {/* Announcement Ticker */}
      <AnnouncementBar settings={settings} />

      {/* Categories */}
      <CategoriesSection initialCategories={categories || []} />

      {/* Best Sellers */}
      <BestSellers initialProducts={(bestSellers || []) as any} />

      {/* Special Offers */}
      <OffersSection offers={offers} />

      {/* Why Choose Us */}
      <WhyChooseUs />

      {/* How It Works */}
      <HowItWorks settings={settings} />

      {/* Testimonials */}
      <Testimonials />

      {/* About Brand */}
      <AboutBrand settings={settings} />

      {/* Contact */}
      <ContactSection settings={settings} />

      {/* Footer */}
      <Footer settings={settings} />

      {/* Floating UI Elements */}
      <WhatsAppFAB settings={settings} />
      <BackToTop />
    </div>
  );
}
