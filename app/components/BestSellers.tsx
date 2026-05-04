"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart";
import type { Tables } from "@/lib/supabase/types";

type Product = Tables<"products"> & {
    categories: { name: string } | null;
};

function ProductCard({
    product,
    index,
    isInView,
}: {
    product: Product;
    index: number;
    isInView: boolean;
}) {
    const addItem = useCartStore((s) => s.addItem);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const cartItems = useCartStore((s) => s.items);

    const cartItem = cartItems.find((item) => item.id === product.id);
    const quantity = cartItem?.quantity || 0;

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({
            id: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            mrp: product.mrp ?? undefined,
            image: product.images?.[0] ?? undefined,
        });
    };

    const handleDecrement = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        updateQuantity(product.id, quantity - 1);
    };

    // Determine badge
    let badge: string | null = null;
    let badgeColor = "";
    if (product.is_bestseller) {
        badge = "Best Seller";
        badgeColor = "bg-[var(--brand-secondary)]";
    } else if (product.is_featured) {
        badge = "Featured";
        badgeColor = "bg-[var(--brand-primary)]";
    }

    // Emoji fallback if no image URL
    const categoryEmojis: Record<string, string> = {
        "Fruit Cups": "🍓🥝🍊",
        "Fruit Bowls": "🥭🍍🥥",
        "Fresh Juice": "🍊🧃✨",
        "Smoothies": "🫐🍌🥛",
        "Sprouts": "🌱🥗💪",
        "Healthy Snacks": "🥜🍯🥗",
    };
    const displayImage = product.images && product.images.length > 0 && product.images[0]
        ? product.images[0]
        : null;
    const emojiForCategory = categoryEmojis[product.categories?.name || ""] || "🍎";

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ duration: 0.5, delay: index * 0.08 }}
            className="group bg-white rounded-2xl border border-gray-100 overflow-hidden card-hover relative"
            style={{ boxShadow: "var(--shadow-card)" }}
        >
            {/* Badge */}
            {badge && (
                <span
                    className={`absolute z-10 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-wider shadow-md ${badgeColor}`}
                    style={{ top: '16px', left: '16px' }}
                >
                    {badge}
                </span>
            )}

            {/* Image Area */}
            <div className="relative aspect-[4/3] bg-gradient-to-br from-[var(--brand-light-green)] to-[var(--brand-bg)] flex items-center justify-center overflow-hidden">
                {displayImage ? (
                    <img src={displayImage} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                    <img 
                        src={`/placeholder.svg?text=${encodeURIComponent(emojiForCategory)}`} 
                        alt={product.name} 
                        className="w-full h-full object-cover opacity-50"
                    />
                )}
                {/* Discount badge */}
                {product.mrp && product.mrp > product.price && (
                    <span className="absolute bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md" style={{ top: '16px', right: '16px' }}>
                        {Math.round(((product.mrp - product.price) / product.mrp) * 100)}%
                        OFF
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="px-5 py-4">
                <p className="text-[10px] font-medium text-[var(--brand-primary)] uppercase tracking-wider mb-1">
                    {product.categories?.name || "Uncategorized"}
                </p>
                <h3 className="text-base font-bold text-[var(--brand-dark)] mb-1 leading-tight">
                    {product.name}
                </h3>
                <p className="text-xs text-[var(--brand-gray)] mb-3 line-clamp-1">
                    {product.short_description}
                </p>

                <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold text-[var(--brand-dark)]">
                            ₹{product.price}
                        </span>
                        {product.mrp && product.mrp > product.price && (
                            <span className="text-sm text-[#9CA3AF] line-through">
                                ₹{product.mrp}
                            </span>
                        )}
                    </div>

                    {quantity > 0 ? (
                        <div 
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            className="flex items-center gap-1.5 bg-[var(--brand-primary)] rounded-lg h-9 px-1 mr-1"
                        >
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={handleDecrement}
                                className="w-7 h-7 rounded bg-black/10 flex items-center justify-center text-white text-sm font-bold hover:bg-black/20 transition-colors"
                            >
                                −
                            </motion.button>
                            <span className="w-5 text-center text-white font-bold text-xs">
                                {quantity}
                            </span>
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={handleAdd}
                                className="w-7 h-7 rounded bg-black/10 flex items-center justify-center text-white text-sm font-bold hover:bg-black/20 transition-colors"
                            >
                                +
                            </motion.button>
                        </div>
                    ) : (
                        <motion.button
                            onClick={handleAdd}
                            whileTap={{ scale: 0.9 }}
                            className="mr-1 px-5 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 shadow-sm hover:shadow-md bg-[var(--brand-light-green)] text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white"
                        >
                            + Add
                        </motion.button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

export default function BestSellers() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        const supabase = createClient();
        supabase
            .from("products")
            .select("*, categories(name)")
            .eq("is_active", true)
            .eq("is_deleted", false)
            .eq("is_bestseller", true)
            .limit(8)
            .then(({ data }) => {
                if (data) setProducts(data as Product[]);
            });
    }, []);

    return (
        <section
            id="bestsellers"
            className="section-padding bg-[var(--brand-bg)]"
            ref={ref}
        >
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        Our{" "}
                        <span className="text-gradient-green">Best Sellers</span>
                    </h2>
                    <p className="section-subtitle">
                        The most loved items by our customers — tried, tested, and loved
                    </p>
                </motion.div>

                {/* Product Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {products.map((product, i) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            index={i}
                            isInView={isInView}
                        />
                    ))}
                </div>

                {/* View All CTA */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={isInView ? { opacity: 1 } : {}}
                    transition={{ delay: 0.8 }}
                    className="w-full flex justify-center pb-8"
                    style={{ marginTop: '64px' }}
                >
                    <a
                        href="/menu"
                        className="btn-primary"
                    >
                        View Full Menu →
                    </a>
                </motion.div>
            </div>
        </section>
    );
}
