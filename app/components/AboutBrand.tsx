"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

export default function AboutBrand({ settings }: { settings?: Record<string, string> }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });

    return (
        <section className="section-padding bg-white overflow-hidden" ref={ref} style={{ paddingBottom: "2rem" }}>
            <div className="container-custom">
                <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
                    {/* Left: Image / Visual */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.7 }}
                        className="relative"
                    >
                        <div className="aspect-[4/3] rounded-3xl bg-gradient-to-br from-[var(--brand-light-green)] via-[var(--brand-bg)] to-[var(--brand-light-orange)] flex items-center justify-center overflow-hidden relative">
                            <div className="text-center">
                                <span className="text-8xl md:text-9xl block mb-4">🍊</span>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="text-3xl md:text-4xl font-bold text-[var(--brand-dark)]">
                                        KATHUA
                                    </span>
                                    <span
                                        className="text-3xl md:text-4xl font-bold italic text-[var(--brand-primary)]"
                                        style={{ fontFamily: "var(--font-display)" }}
                                    >
                                        Fresh
                                    </span>
                                </div>
                                <p className="text-sm text-[var(--brand-gray)] mt-2">
                                    Eat Healthy | Live Fresh
                                </p>
                            </div>

                            {/* Decorative elements */}
                            <div className="absolute top-6 left-6 text-4xl animate-float">
                                🍓
                            </div>
                            <div
                                className="absolute bottom-8 right-6 text-4xl animate-float"
                                style={{ animationDelay: "1s" }}
                            >
                                🥝
                            </div>
                            <div
                                className="absolute top-1/2 right-10 text-3xl animate-float"
                                style={{ animationDelay: "2s" }}
                            >
                                🍌
                            </div>
                        </div>
                    </motion.div>

                    {/* Right: Story Text */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        animate={isInView ? { opacity: 1, x: 0 } : {}}
                        transition={{ duration: 0.7, delay: 0.2 }}
                    >
                        <span className="text-xs font-bold tracking-widest uppercase text-[var(--brand-primary)] mb-3 block">
                            Our Story
                        </span>
                        <h2
                            className="text-3xl md:text-4xl font-bold text-[var(--brand-dark)] mb-5 leading-tight"
                            style={{ fontFamily: "var(--font-display)" }}
                        >
                            Born in Kathua,
                            <br />
                            Made with Love
                        </h2>
                        <p className="text-[var(--brand-gray)] leading-relaxed mb-4">
                            {settings?.our_story_text || "Kathua Fresh started with a simple mission — to bring truly fresh, chemical-free fruit cups and healthy food to the people of Kathua. We believe everyone deserves access to nutritious, delicious food that's prepared fresh every single day."}
                        </p>
                        {!settings?.our_story_text && (
                            <p className="text-[var(--brand-gray)] leading-relaxed mb-6">
                                From handpicking the finest seasonal fruits to preparing each bowl
                                with care and hygiene, we ensure that every bite delivers the pure
                                taste of nature — no preservatives, no shortcuts, just real food.
                            </p>
                        )}

                        {/* Stats */}
                        <div className="flex justify-between gap-8 mb-6">
                            {[
                                { number: settings?.our_story_stat1_value || "500+", label: settings?.our_story_stat1_label || "Happy Customers" },
                                { number: settings?.our_story_stat2_value || "20+", label: settings?.our_story_stat2_label || "Menu Items" },
                                { number: settings?.our_story_stat3_value || "100%", label: settings?.our_story_stat3_label || "Fresh Daily" },
                            ].map((stat, i) => (
                                <div key={i} className="text-center">
                                    <span className="text-2xl font-bold text-[var(--brand-primary)]">
                                        {stat.number}
                                    </span>
                                    <p className="text-xs text-[var(--brand-gray)] mt-0.5">
                                        {stat.label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <a href="/about" className="btn-primary" style={{ marginTop: "32px", display: "inline-block" }}>
                            Learn More About Us →
                        </a>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
