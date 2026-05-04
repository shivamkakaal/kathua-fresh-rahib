import { createClient } from "@/lib/supabase/server";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | Kathua Fresh",
  description: "Get in touch with Kathua Fresh. Find our store address, WhatsApp number, support email, and more.",
};

export default async function ContactPage() {
  const supabase = await createClient();
  const { data: settingsRows } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["whatsapp_number", "support_email", "store_address", "google_maps_embed"]);

  const settings: Record<string, string> = {};
  (settingsRows || []).forEach((row) => {
    settings[row.key] = row.value;
  });

  const whatsapp = settings.whatsapp_number || "+919999999999";
  const email = settings.support_email || "hello@kathuafresh.com";
  const address = settings.store_address || "Kathua, Jammu & Kashmir, India";
  const mapEmbed = settings.google_maps_embed || "";

  const contactItems = [
    {
      icon: Phone,
      label: "Call Us",
      value: whatsapp,
      href: `tel:${whatsapp}`,
      color: "text-blue-600 bg-blue-50",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "Chat with us",
      href: `https://wa.me/${whatsapp.replace(/\D/g, "")}`,
      color: "text-green-600 bg-green-50",
    },
    {
      icon: Mail,
      label: "Email",
      value: email,
      href: `mailto:${email}`,
      color: "text-purple-600 bg-purple-50",
    },
    {
      icon: MapPin,
      label: "Our Store",
      value: address,
      href: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
      color: "text-red-600 bg-red-50",
    },
  ];

  return (
    <main className="pt-24 pb-20">
      {/* Hero */}
      <section className="text-center py-14 px-4 bg-gradient-to-br from-[var(--brand-light-green)] to-white">
        <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider mb-4">Get in Touch</span>
        <h1 className="text-4xl md:text-5xl font-extrabold text-[var(--brand-dark)] mb-4">
          We&apos;d Love to <span className="text-[var(--brand-primary)]">Hear From You</span>
        </h1>
        <p className="text-[var(--brand-gray)] max-w-xl mx-auto text-lg">
          Questions about our menu, custom orders, or feedback? Reach out through any of these channels and we'll get back to you quickly.
        </p>
      </section>

      {/* Contact Cards */}
      <section className="container-custom py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {contactItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
            >
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${item.color} group-hover:scale-110 transition-transform`}>
                <item.icon size={26} />
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{item.label}</p>
              <p className="text-sm font-semibold text-[var(--brand-dark)] leading-snug">{item.value}</p>
            </a>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Quick Message via WhatsApp */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
            <h2 className="text-2xl font-bold text-[var(--brand-dark)] mb-2">Send a Quick Message</h2>
            <p className="text-[var(--brand-gray)] text-sm mb-6">The fastest way to reach us is via WhatsApp. Tap below to start a chat.</p>
            <div className="space-y-4 mb-6">
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <span className="mt-0.5 text-green-500">✓</span> Order inquiries & custom requests
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <span className="mt-0.5 text-green-500">✓</span> Feedback and suggestions
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <span className="mt-0.5 text-green-500">✓</span> Bulk or corporate orders
              </div>
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <span className="mt-0.5 text-green-500">✓</span> Partnership inquiries
              </div>
            </div>
            <a
              href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=Hi%20Kathua%20Fresh!%20I%20have%20a%20question.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 transition-colors shadow-md hover:shadow-lg w-full justify-center"
            >
              <MessageCircle size={20} />
              Chat on WhatsApp
            </a>
          </div>

          {/* Map */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {mapEmbed ? (
              <div className="h-full min-h-64" dangerouslySetInnerHTML={{ __html: mapEmbed }} />
            ) : (
              <div className="h-full min-h-64 flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                <MapPin size={40} className="mb-3 opacity-30" />
                <p className="text-sm">Map embed coming soon</p>
                <p className="text-xs mt-1">{address}</p>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 text-green-600 text-sm font-medium hover:underline"
                >
                  Open in Google Maps →
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
