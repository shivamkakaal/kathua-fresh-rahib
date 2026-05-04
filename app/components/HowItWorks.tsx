"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const steps = [
    {
        number: "01",
        icon: "📱",
        title: "Choose Your Product",
        description:
            "Browse our menu and pick your favorite fresh fruit cups, bowls, juices, or smoothies",
    },
    {
        number: "02",
        icon: "👨‍🍳",
        title: "We Prepare It Fresh",
        description:
            "Our team prepares your order fresh with hand-cut fruits and premium ingredients",
    },
    {
        number: "03",
        icon: "🚀",
        title: "Pickup or Delivery",
        description:
            "Grab it from our store or get it delivered right to your doorstep in Kathua",
    },
    {
        number: "04",
        icon: "😋",
        title: "Enjoy Your Order",
        description:
            "Sit back, relax, and relish your healthy, freshly prepared treat",
    },
];

export default function HowItWorks({ settings }: { settings?: Record<string, string> }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });

    let parsedSteps: any[] = [];
    try {
        if (settings?.how_it_works_steps) {
            parsedSteps = JSON.parse(settings.how_it_works_steps);
        }
    } catch (e) {}
    
    const displaySteps = parsedSteps.length > 0 ? parsedSteps.map((s: any, i: number) => ({
        number: `0${i + 1}`,
        icon: s.emoji || "✨",
        title: s.title || "",
        description: s.desc || ""
    })) : steps;

    return (
        <section className="section-padding bg-white overflow-hidden" ref={ref}>
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        How It{" "}
                        <span className="text-gradient-green">Works</span>
                    </h2>
                    <p className="section-subtitle">
                        From your screen to your taste buds — in 4 simple steps
                    </p>
                </motion.div>

                <div className="relative max-w-5xl mx-auto mt-10 px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10 place-items-center">
                        {displaySteps.map((step, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 30 }}
                                animate={isInView ? { opacity: 1, y: 0 } : {}}
                                transition={{ duration: 0.6, delay: i * 0.15 }}
                                className="flex flex-col items-center justify-start text-center px-3 py-4 w-full max-w-[260px]"
                            >
                                {/* Number circle */}
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-primary-light)] flex items-center justify-center text-3xl shadow-lg shadow-green-200 mx-auto">
                                        {step.icon}
                                    </div>
                                    <span className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center text-xs font-bold leading-none text-[var(--brand-primary)] shadow-md border-2 border-[var(--brand-light-green)]">
                                        {step.number}
                                    </span>
                                </div>

                                <h3 className="text-xl font-bold text-[var(--brand-dark)] mb-3 text-center w-full">
                                    {step.title}
                                </h3>
                                <p className="text-sm text-[var(--brand-gray)] leading-relaxed text-center w-full">
                                    {step.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
