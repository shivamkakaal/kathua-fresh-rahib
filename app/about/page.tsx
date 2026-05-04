import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Kathua Fresh",
  description: "Learn about Kathua Fresh — our story, our mission, and our commitment to delivering the freshest healthy food in Kathua, J&K.",
};

const stats = [
  { number: "500+", label: "Happy Customers" },
  { number: "20+", label: "Menu Items" },
  { number: "100%", label: "Fresh Daily" },
  { number: "5★", label: "Average Rating" },
];

const values = [
  { emoji: "🌱", title: "Farm Fresh Daily", desc: "Every product is prepared fresh each morning using produce sourced locally from trusted farmers." },
  { emoji: "🧼", title: "Hygienic Standards", desc: "Our kitchen follows stringent hygiene protocols — FDA-grade containers, clean prep stations, zero compromise." },
  { emoji: "💪", title: "Nutrition First", desc: "No artificial preservatives, no hidden sugars. Just honest, natural wholesome food as nature intended." },
  { emoji: "❤️", title: "Community Roots", desc: "Born and raised in Kathua, J&K. We're a homegrown brand committed to our community's health and wellbeing." },
];

const team = [
  { emoji: "👨‍🍳", name: "Founder & Chef", role: "Passionate about healthy living since 2018" },
  { emoji: "🧑‍💼", name: "Operations Team", role: "Ensuring freshness from prep to delivery" },
];

export default function AboutPage() {
  return (
    <main className="pt-24 pb-20">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[var(--brand-light-green)] to-white text-center pt-20 pb-32 px-4 overflow-hidden border-b border-green-50">
        <div className="absolute inset-0 opacity-5 pointer-events-none text-[300px] leading-none text-center select-none flex items-center justify-center">
          🥭
        </div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-[var(--brand-primary)] text-xs font-bold uppercase tracking-widest mb-6">Our Story</span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-[var(--brand-dark)] mb-6 leading-tight">
            Freshness You Can <span className="text-[var(--brand-primary)]">Taste</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Kathua Fresh was born out of a simple belief — that healthy food should be delicious, affordable, and accessible to everyone. We started small, with big dreams, and a deep love for what fresh produce can do for the body and mind.
          </p>
        </div>
      </section>

      {/* Stats (Overlapping Hero) */}
      <section className="container-custom relative z-20 -mt-16 mb-20 px-4 md:px-0">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
          {stats.map((s) => (
            <div key={s.label} className="text-center bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-xl shadow-green-900/5 hover:-translate-y-1 transition-transform duration-300">
              <div className="text-4xl md:text-5xl font-extrabold text-[var(--brand-primary)] mb-2">{s.number}</div>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission */}
      <section className="bg-[var(--brand-dark)] text-white py-24 px-4 my-8 rounded-3xl container-custom max-w-7xl mx-auto shadow-2xl">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-[var(--brand-light-green)] text-xs font-bold uppercase tracking-wider mb-6">Our Mission</span>
          <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-6">
            To make Kathua's healthiest food <span className="text-[var(--brand-primary)]">unforgettable.</span>
          </h2>
          <div className="space-y-4 text-white/70 text-lg leading-relaxed">
            <p>
              We prepare everything fresh daily — from hand-picked fruit cups and cold-press juices to sprouted superfoods and power smoothies. Our promise is simple: if it's in our menu, it was made today.
            </p>
            <p>
              We're not just a food brand. We're a movement to shift Kathua towards healthier choices, one cup at a time.
            </p>
          </div>
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto text-left">
          {values.map((v) => (
            <div key={v.title} className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 hover:bg-white/10 transition-colors flex flex-col items-center text-center">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl mb-6">{v.emoji}</div>
              <h3 className="text-xl font-bold text-white mb-3">{v.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="py-24 px-4 container-custom text-center">
        <span className="inline-block px-4 py-1.5 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider mb-4">Our Team</span>
        <h2 className="text-3xl md:text-4xl font-extrabold text-[var(--brand-dark)] mb-12">
          The People Behind <span className="text-[var(--brand-primary)]">Kathua Fresh</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-8 max-w-4xl mx-auto">
          {team.map((member) => (
            <div key={member.name} className="bg-white rounded-3xl border border-gray-100 shadow-xl shadow-gray-100/50 p-10 w-full sm:w-72 hover:-translate-y-2 transition-all duration-300">
              <div className="w-24 h-24 bg-gray-50 rounded-full mx-auto flex items-center justify-center text-5xl mb-6 shadow-inner">{member.emoji}</div>
              <h3 className="font-bold text-[var(--brand-dark)] text-xl mb-2">{member.name}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{member.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-green-600 to-green-800 text-white text-center py-16 px-4">
        <h2 className="text-3xl font-bold mb-4">Ready to Eat Fresh?</h2>
        <p className="text-white/80 mb-8 max-w-md mx-auto">Browse our full menu and order your favorite healthy bowl today.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/menu" className="bg-white text-green-700 font-bold px-8 py-3 rounded-full hover:shadow-lg transition-all">
            Explore Menu
          </Link>
          <Link href="/contact" className="border border-white/40 text-white font-medium px-8 py-3 rounded-full hover:bg-white/10 transition-all">
            Contact Us
          </Link>
        </div>
      </section>
    </main>
  );
}
