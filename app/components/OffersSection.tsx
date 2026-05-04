"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

type Offer = {
  id: string;
  title: string;
  description: string;
  discount_label: string;
  code: string;
  emoji: string;
  gradient_from: string;
  gradient_to: string;
};

interface Props {
  offers: Offer[];
}

const FALLBACK_OFFERS: Offer[] = [
  { id: "1", title: "First Order Special", description: "Get 20% off on your first order", discount_label: "20% OFF", code: "FRESH20", emoji: "🎉", gradient_from: "#16A34A", gradient_to: "#22C55E" },
  { id: "2", title: "Combo Saver", description: "Buy any 3 fruit cups at special price", discount_label: "₹249 Only", code: "COMBO3", emoji: "🍓", gradient_from: "#F97316", gradient_to: "#FFA726" },
  { id: "3", title: "Smoothie Monday", description: "All smoothies at flat ₹99 every Monday", discount_label: "FLAT ₹99", code: "MONDAY99", emoji: "🥤", gradient_from: "#8B5CF6", gradient_to: "#A78BFA" },
];

export default function OffersSection({ offers }: Props) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.1 });

  const displayOffers = offers.length > 0 ? offers : FALLBACK_OFFERS;

  return (
    <section className="section-padding bg-white overflow-hidden" ref={ref}>
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <h2 className="section-title">
            Today&apos;s{" "}
            <span className="text-gradient-green">Special Offers</span>
          </h2>
          <p className="section-subtitle">
            Grab these amazing deals before they&apos;re gone
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {displayOffers.map((offer, i) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative overflow-hidden rounded-2xl text-white card-hover cursor-pointer"
              style={{ background: `linear-gradient(135deg, ${offer.gradient_from}, ${offer.gradient_to})` }}
            >
              {/* Inner content container with safe padding */}
              <div className="relative z-10 py-6 px-8 md:py-8 md:px-10 flex flex-col items-center text-center h-full justify-center">
                {/* Discount Label */}
                <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-bold backdrop-blur-sm mb-4">
                  {offer.discount_label}
                </span>

                <h3 className="text-xl md:text-2xl font-bold mb-2">
                  {offer.title}
                </h3>
                <p className="text-white/80 text-sm mb-4 leading-relaxed">
                  {offer.description}
                </p>

                <div className="flex flex-col md:flex-row items-center justify-center gap-3">
                  <span className="px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-lg text-sm font-mono font-bold tracking-wider border border-white/30">
                    {offer.code}
                  </span>
                  <span className="text-white/60 text-xs">Use at checkout</span>
                </div>
              </div>

              {/* Background decoration - positioned outside content area */}
              <div className="absolute -top-4 -right-4 text-8xl opacity-20 rotate-12 select-none pointer-events-none">
                {offer.emoji}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
