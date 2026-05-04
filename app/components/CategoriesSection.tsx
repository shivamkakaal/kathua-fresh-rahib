"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/lib/supabase/types";

type Category = Tables<"categories">;

// Gradient and border mappings for visual design
const gradientMap: Record<string, { gradient: string; border: string }> = {
    "fruit-cups": { gradient: "from-red-50 to-pink-50", border: "border-red-100" },
    "fruit-bowls": { gradient: "from-green-50 to-emerald-50", border: "border-green-100" },
    "fresh-juice": { gradient: "from-orange-50 to-amber-50", border: "border-orange-100" },
    "smoothies": { gradient: "from-purple-50 to-violet-50", border: "border-purple-100" },
    "sprouts": { gradient: "from-lime-50 to-green-50", border: "border-lime-100" },
    "healthy-snacks": { gradient: "from-yellow-50 to-amber-50", border: "border-yellow-100" },
};

const defaultGradient = { gradient: "from-gray-50 to-gray-100", border: "border-gray-100" };

export default function CategoriesSection() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const supabase = createClient();
        supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
            .then(({ data }) => {
                if (data) setCategories(data);
            });
    }, []);

    return (
        <section
            id="categories"
            className="section-padding bg-white overflow-hidden"
            ref={ref}
        >
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        Explore{" "}
                        <span className="text-gradient-green">Categories</span>
                    </h2>
                    <p className="section-subtitle">
                        Discover our range of fresh, healthy options made just for you
                    </p>
                </motion.div>

                {/* Desktop Grid */}
                <div className="hidden md:grid grid-cols-3 lg:grid-cols-6 gap-4">
                    {categories.map((cat, i) => {
                        const style = gradientMap[cat.slug] || defaultGradient;
                        return (
                            <motion.a
                                key={cat.slug}
                                href={`/menu?category=${cat.slug}`}
                                initial={{ opacity: 0, x: -30 }}
                                animate={isInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                                className={`group flex flex-col items-center gap-3 p-6 rounded-2xl bg-gradient-to-br ${style.gradient} border ${style.border} card-hover cursor-pointer no-underline`}
                            >
                                <span className="text-4xl group-hover:scale-110 transition-transform duration-300">
                                    {cat.icon}
                                </span>
                                <span className="text-sm font-semibold text-[var(--brand-dark)] text-center">
                                    {cat.name}
                                </span>
                            </motion.a>
                        );
                    })}
                </div>

                {/* Mobile Horizontal Scroll */}
                <div className="md:hidden flex gap-3 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 after:content-[''] after:min-w-[4px]">
                    {categories.map((cat, i) => {
                        const style = gradientMap[cat.slug] || defaultGradient;
                        return (
                            <motion.a
                                key={cat.slug}
                                href={`/menu?category=${cat.slug}`}
                                initial={{ opacity: 0, x: -30 }}
                                animate={isInView ? { opacity: 1, x: 0 } : {}}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                                className={`flex-shrink-0 flex flex-col items-center gap-3 p-5 rounded-2xl bg-gradient-to-br ${style.gradient} border ${style.border} card-hover cursor-pointer no-underline`}
                                style={{ minWidth: "120px" }}
                            >
                                <span className="text-3xl">{cat.icon}</span>
                                <span className="text-xs font-semibold text-[var(--brand-dark)] text-center whitespace-nowrap">
                                    {cat.name}
                                </span>
                            </motion.a>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
