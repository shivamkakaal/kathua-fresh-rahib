"use client";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart";
import type { Tables } from "@/lib/supabase/types";
import Link from "next/link";

type Category = Tables<"categories">;
type Product = Tables<"products"> & {
    categories: { name: string } | null;
};

const categoryEmojis: Record<string, string> = {
    "Fruit Cups": "🍓🥝🍊",
    "Fruit Bowls": "🥭🍍🥥",
    "Fresh Juice": "🍊🧃✨",
    "Smoothies": "🫐🍌🥛",
    "Sprouts": "🌱🥗💪",
    "Healthy Snacks": "🥜🍯🥗",
};

const categoryGradients: Record<string, string> = {
    "fruit-cups": "from-rose-100 via-pink-50 to-red-50",
    "fruit-bowls": "from-emerald-100 via-green-50 to-teal-50",
    "fresh-juice": "from-orange-100 via-amber-50 to-yellow-50",
    "smoothies": "from-violet-100 via-purple-50 to-indigo-50",
    "sprouts": "from-lime-100 via-green-50 to-emerald-50",
    "healthy-snacks": "from-amber-100 via-yellow-50 to-orange-50",
};

export default function MenuPageWrapper() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[var(--brand-bg)] flex items-center justify-center"><div className="text-[var(--brand-primary)] text-lg">Loading...</div></div>}>
            <MenuPage />
        </Suspense>
    );
}

function MenuPage() {
    const searchParams = useSearchParams();
    const categoryFromUrl = searchParams.get("category");

    const [selectedCategory, setSelectedCategory] = useState<string>("All");
    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState<string>("popular");

    useEffect(() => {
        const supabase = createClient();

        // Fetch categories
        supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
            .then(({ data }) => {
                if (data) {
                    setCategories(data);
                    // If URL has a category slug, set it
                    if (categoryFromUrl) {
                        const matched = data.find((c) => c.slug === categoryFromUrl);
                        if (matched) setSelectedCategory(matched.name);
                    }
                }
            });

        // Fetch all products
        supabase
            .from("products")
            .select("*, categories(name)")
            .eq("is_active", true)
            .eq("is_deleted", false)
            .then(({ data }) => {
                if (data) setProducts(data as Product[]);
                setLoading(false);
            });
    }, [categoryFromUrl]);

    // Filter
    const filteredProducts =
        selectedCategory === "All"
            ? products
            : products.filter((p) => p.categories?.name === selectedCategory);

    // Sort
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortBy === "price-low") return a.price - b.price;
        if (sortBy === "price-high") return b.price - a.price;
        if (sortBy === "newest") return new Date(b.created_at || "").getTime() - new Date(a.created_at || "").getTime();
        // Default: popular (bestsellers first)
        return (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0);
    });

    // Get product count per category
    const getCategoryCount = (catName: string) => {
        if (catName === "All") return products.length;
        return products.filter((p) => p.categories?.name === catName).length;
    };

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '120px' }}>
            <Navbar />

            <main className="flex-1 container-custom mt-8 md:mt-12 pb-24 md:pb-32">
                <div className="mb-16 md:mb-20 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="section-title text-4xl md:text-5xl mb-4"
                    >
                        Our <span className="text-gradient-green">Full Menu</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="text-[#4B5563] text-base md:text-lg"
                    >
                        Explore our wide range of fresh and healthy offerings
                    </motion.p>
                </div>

                {/* Premium Category Cards */}
                <div className="mb-20 md:mb-28">
                    {/* Desktop Grid - Equal Distribution */}
                    <div className="hidden md:grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
                        {/* All Category Card */}
                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            onClick={() => setSelectedCategory("All")}
                            className={`group relative flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden ${
                                selectedCategory === "All"
                                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] shadow-lg shadow-green-200/50"
                                    : "border-gray-100 bg-white hover:border-[var(--brand-primary)]/30 hover:shadow-md"
                            }`}
                        >
                            <span className={`text-4xl transition-transform duration-300 group-hover:scale-110 ${selectedCategory === "All" ? "drop-shadow-lg" : ""}`}>
                                🍽️
                            </span>
                            <span className={`text-sm font-bold transition-colors ${
                                selectedCategory === "All" ? "text-white" : "text-[var(--brand-dark)]"
                            }`}>
                                All
                            </span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                selectedCategory === "All"
                                    ? "bg-white/20 text-white"
                                    : "bg-gray-100 text-[var(--brand-gray)]"
                            }`}>
                                {getCategoryCount("All")} items
                            </span>
                        </motion.button>

                        {categories.map((cat, i) => {
                            const isActive = selectedCategory === cat.name;
                            const gradient = categoryGradients[cat.slug] || "from-gray-100 to-gray-50";
                            return (
                                <motion.button
                                    key={cat.slug}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: (i + 1) * 0.06 }}
                                    onClick={() => setSelectedCategory(cat.name)}
                                    className={`group relative flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden ${
                                        isActive
                                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] shadow-lg shadow-green-200/50"
                                            : `border-gray-100 bg-gradient-to-br ${gradient} hover:border-[var(--brand-primary)]/30 hover:shadow-md`
                                    }`}
                                >
                                    {/* Glow effect on active */}
                                    {isActive && (
                                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                                    )}
                                    <span className={`text-4xl transition-transform duration-300 group-hover:scale-110 ${isActive ? "drop-shadow-lg" : ""}`}>
                                        {cat.icon}
                                    </span>
                                    <span className={`text-sm font-bold transition-colors text-center leading-tight ${
                                        isActive ? "text-white" : "text-[var(--brand-dark)]"
                                    }`}>
                                        {cat.name}
                                    </span>
                                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                        isActive
                                            ? "bg-white/20 text-white"
                                            : "bg-white/70 text-[var(--brand-gray)]"
                                    }`}>
                                        {getCategoryCount(cat.name)} items
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>

                    {/* Mobile Grid - No Horizontal Scroll */}
                    <div className="md:hidden grid grid-cols-3 gap-3 pb-3">
                        {/* All Card - Mobile */}
                        <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => setSelectedCategory("All")}
                            className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                                selectedCategory === "All"
                                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] shadow-lg shadow-green-200/50"
                                    : "border-gray-100 bg-white"
                            }`}
                        >
                            <span className="text-2xl">🍽️</span>
                            <span className={`text-[11px] font-bold ${selectedCategory === "All" ? "text-white" : "text-[var(--brand-dark)]"}`}>
                                All
                            </span>
                            <span className={`text-[8px] font-semibold px-1.5 py-0.5 rounded-full ${
                                selectedCategory === "All" ? "bg-white/20 text-white" : "bg-gray-100 text-[var(--brand-gray)]"
                            }`}>
                                {getCategoryCount("All")}
                            </span>
                        </motion.button>

                        {categories.map((cat, i) => {
                            const isActive = selectedCategory === cat.name;
                            const gradient = categoryGradients[cat.slug] || "from-gray-100 to-gray-50";
                            return (
                                <motion.button
                                    key={cat.slug}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: (i + 1) * 0.05 }}
                                    onClick={() => setSelectedCategory(cat.name)}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                                        isActive
                                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] shadow-lg shadow-green-200/50"
                                            : `border-gray-100 bg-gradient-to-br ${gradient}`
                                    }`}
                                >
                                    <span className={`text-2xl transition-transform duration-300 ${isActive ? "scale-110" : ""}`}>
                                        {cat.icon}
                                    </span>
                                    <span className={`text-[11px] font-bold text-center leading-tight ${isActive ? "text-white" : "text-[var(--brand-dark)]"}`}>
                                        {cat.name}
                                    </span>
                                    <span className={`text-[8px] font-semibold px-1.5 py-0.5 rounded-full ${
                                        isActive ? "bg-white/20 text-white" : "bg-white/70 text-[var(--brand-gray)]"
                                    }`}>
                                        {getCategoryCount(cat.name)}
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>

                {/* Sort + Count */}
                <div className="flex items-center justify-between mb-8 md:mb-12 px-1">
                    <p className="text-sm text-[var(--brand-gray)]">
                        {sortedProducts.length} product{sortedProducts.length !== 1 ? "s" : ""} found
                    </p>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="text-sm bg-white border border-gray-200 rounded-xl px-4 py-2.5 pr-10 text-[var(--brand-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%236B7280%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')] bg-no-repeat bg-[length:16px] bg-[right_12px_center] shadow-sm hover:border-gray-300 transition-colors"
                    >
                        <option value="popular">Popular</option>
                        <option value="price-low">Price: Low → High</option>
                        <option value="price-high">Price: High → Low</option>
                        <option value="newest">Newest</option>
                    </select>
                </div>

                {/* Products Grid */}
                {loading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl h-72 animate-pulse border border-gray-100" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                        {sortedProducts.map((product, i) => (
                            <ProductCard key={product.id} product={product} index={i} />
                        ))}
                    </div>
                )}

                {!loading && sortedProducts.length === 0 && (
                    <div className="text-center py-20 pb-40">
                        <p className="text-5xl mb-4">🔍</p>
                        <p className="text-xl text-[var(--brand-gray)]">
                            No products found in this category right now.
                        </p>
                    </div>
                )}
            </main>
            
            {/* Extremely robust spacer block to guarantee gap before footer */}
            <div className="h-16 md:h-24 w-full bg-[var(--brand-bg)]"></div>
            
            <Footer />
        </div>
    );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
    const addItem = useCartStore((s) => s.addItem);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const cartItems = useCartStore((s) => s.items);
    const [added, setAdded] = useState(false);

    // Get quantity of this product in cart
    const cartItem = cartItems.find(item => item.id === product.id);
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
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
    };

    const handleDecrement = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        updateQuantity(product.id, quantity - 1);
    };

    let badge: string | null = null;
    let badgeColor = "";
    if (product.is_bestseller) {
        badge = "Best Seller";
        badgeColor = "bg-amber-500";
    } else if (product.is_featured) {
        badge = "Featured";
        badgeColor = "bg-green-500";
    }

    const displayImage = product.images && product.images.length > 0 && product.images[0] ? product.images[0] : null;
    const emojiForCategory = categoryEmojis[product.categories?.name || ""] || "🍎";
    const discountPercent = product.mrp && product.mrp > product.price
        ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
        : 0;

    return (
        <Link href={`/product/${product.slug}`} className="no-underline">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="group bg-white rounded-2xl border border-gray-100 overflow-hidden relative flex flex-col h-full hover:shadow-xl transition-shadow duration-300"
                style={{ boxShadow: "var(--shadow-card)" }}
            >
                {/* Image Section */}
                <div className="relative aspect-square bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {/* Best Seller Badge - Top Left */}
                    {badge && (
                        <span className={`absolute z-10 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-wider shadow-md ${badgeColor}`} style={{ top: '16px', left: '16px' }}>
                            {badge}
                        </span>
                    )}
                    {/* Discount Badge - Top Right */}
                    {discountPercent > 0 && (
                        <span className="absolute z-10 px-2.5 py-1 rounded-full bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-md" style={{ top: '16px', right: '16px' }}>
                            {discountPercent}% OFF
                        </span>
                    )}
                    {displayImage ? (
                        <img src={displayImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                        <span className="text-6xl group-hover:scale-110 transition-transform duration-500">
                            {emojiForCategory}
                        </span>
                    )}
                </div>

                {/* Content Section */}
                <div className="p-4 flex flex-col flex-1 border-t border-gray-50">
                    <h3 className="text-sm sm:text-base font-bold text-[var(--brand-dark)] mb-1 leading-tight line-clamp-1">
                        {product.name}
                    </h3>
                    <p className="text-xs text-[#6B7280] mb-3 line-clamp-1 flex-1">
                        {product.short_description}
                    </p>

                    {/* Price + ADD/Quantity Row */}
                    <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-1.5">
                                {product.mrp && product.mrp > product.price && (
                                    <span className="text-[11px] text-[#9CA3AF] line-through">
                                        ₹{product.mrp}
                                    </span>
                                )}
                            </div>
                            <span className="text-lg font-extrabold text-[var(--brand-dark)]">
                                ₹{product.price}
                            </span>
                        </div>

                        {/* Quantity Counter or ADD Button */}
                        {quantity > 0 ? (
                            // Quantity Counter - Dark green strip with circular buttons
                            <div 
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                className="flex items-center gap-2 bg-green-700 rounded-xl h-10 px-2 mr-3"
                            >
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleDecrement}
                                    className="w-6 h-6 rounded-full bg-green-800 flex items-center justify-center text-white text-sm font-bold hover:bg-green-900 transition-colors"
                                >
                                    −
                                </motion.button>
                                <span className="w-6 text-center text-white font-bold text-sm">
                                    {quantity}
                                </span>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleAdd}
                                    className="w-6 h-6 rounded-full bg-green-800 flex items-center justify-center text-white text-sm font-bold hover:bg-green-900 transition-colors"
                                >
                                    +
                                </motion.button>
                            </div>
                        ) : (
                            // ADD Button - Solid dark green with right margin
                            <motion.button
                                onClick={handleAdd}
                                whileTap={{ scale: 0.95 }}
                                className="mr-3 px-6 py-2.5 rounded-xl text-sm font-bold uppercase tracking-wide bg-green-700 text-white hover:bg-green-800 transition-colors shadow-md"
                            >
                                ADD
                            </motion.button>
                        )}
                    </div>
                </div>
            </motion.div>
        </Link>
    );
}
