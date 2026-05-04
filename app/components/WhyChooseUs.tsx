"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const benefits = [
    {
        icon: "🍎",
        title: "100% Fresh Fruits",
        description: "Handpicked daily from trusted local farms",
        stat: "500+",
        statLabel: "Happy Customers",
    },
    {
        icon: "🚫",
        title: "No Preservatives",
        description: "Zero chemicals, zero additives — pure natural taste",
        stat: "0%",
        statLabel: "Artificial Colors",
    },
    {
        icon: "🧼",
        title: "Hygienic Packaging",
        description: "FDA-grade containers with tamper-proof sealing",
        stat: "100%",
        statLabel: "Safe Packaging",
    },
    {
        icon: "💪",
        title: "Fitness Friendly",
        description: "Perfect for gym-goers and health enthusiasts",
        stat: "20+",
        statLabel: "Menu Items",
    },
    {
        icon: "⏰",
        title: "Fresh Daily Prep",
        description: "Everything prepared fresh each morning",
        stat: "6AM",
        statLabel: "Daily Fresh Start",
    },
];

function AnimatedStat({
    stat,
    label,
    isInView,
}: {
    stat: string;
    label: string;
    isInView: boolean;
}) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isInView) {
            const timer = setTimeout(() => setShow(true), 300);
            return () => clearTimeout(timer);
        }
    }, [isInView]);

    return (
        <div
            className={`transition-all duration-700 ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                }`}
        >
            <span className="text-xl font-bold text-[var(--brand-primary)]">
                {stat}
            </span>
            <span className="text-[10px] text-[var(--brand-gray)] block">
                {label}
            </span>
        </div>
    );
}

export default function WhyChooseUs() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });

    return (
        <section
            className="section-padding bg-gradient-to-b from-[var(--brand-light-green)] to-white"
            ref={ref}
        >
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        Why Choose{" "}
                        <span className="text-gradient-green">Kathua Fresh</span>?
                    </h2>
                    <p className="section-subtitle">
                        We don&apos;t just serve food — we deliver a promise of freshness
                    </p>
                </motion.div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
                    {benefits.map((benefit, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 30 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="bg-white rounded-2xl p-5 md:p-6 text-center card-hover border border-gray-50"
                            style={{ boxShadow: "var(--shadow-card)" }}
                        >
                            <span className="text-4xl mb-3 block animate-float" style={{ animationDelay: `${i * 0.5}s` }}>
                                {benefit.icon}
                            </span>
                            <h3 className="text-sm md:text-base font-bold text-[var(--brand-dark)] mb-1.5">
                                {benefit.title}
                            </h3>
                            <p className="text-xs text-[var(--brand-gray)] mb-3 leading-relaxed">
                                {benefit.description}
                            </p>
                            <AnimatedStat
                                stat={benefit.stat}
                                label={benefit.statLabel}
                                isInView={isInView}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
