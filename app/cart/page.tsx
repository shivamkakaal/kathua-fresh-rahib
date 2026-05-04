"use client";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/lib/store/cart";
import Link from "next/link";

const categoryEmojis: Record<string, string> = {
    "tropical-fruit-cup": "🍓🥝🍊",
    "berry-blast-cup": "🫐🍓🍇",
    "classic-mix-cup": "🍎🍌🍇",
    "mega-fruit-bowl": "🥭🍍🥥",
    "detox-green-bowl": "🥬🥝🍏",
    "watermelon-juice": "🍉💧❄️",
    "orange-citrus-blast": "🍊🧃✨",
    "green-detox-juice": "🥬🍏🫚",
    "mango-lassi-smoothie": "🥭🍌🥛",
    "berry-protein-smoothie": "🫐🍌🥛",
    "sprout-power-bowl": "🌱🥗💪",
    "muesli-fruit-bowl": "🥜🍯🥗",
};

export default function CartPage() {
    const items = useCartStore((s) => s.items);
    const updateQuantity = useCartStore((s) => s.updateQuantity);
    const removeItem = useCartStore((s) => s.removeItem);
    const getSubtotal = useCartStore((s) => s.getSubtotal);
    const clearCart = useCartStore((s) => s.clearCart);

    const subtotal = getSubtotal();
    const deliveryFee = subtotal > 0 && subtotal < 200 ? 30 : 0;
    const total = subtotal + deliveryFee;

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '160px' }}>
            <Navbar />

            <main className="flex-1 container-custom mt-8 mb-12">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="section-title text-4xl md:text-5xl text-left mb-2">
                            Your <span className="text-gradient-green">Cart</span>
                        </h1>
                        <p className="text-[var(--brand-gray)]">
                            Review your items before checkout
                        </p>
                    </div>
                    {items.length > 0 && (
                        <button
                            onClick={clearCart}
                            className="text-sm text-red-400 hover:text-red-600 transition-colors underline"
                        >
                            Clear All
                        </button>
                    )}
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Cart Items List */}
                    <div className="flex-1">
                        {items.length === 0 ? (
                            <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                                <div className="text-6xl mb-4">🛒</div>
                                <h3 className="text-xl font-bold text-[var(--brand-dark)] mb-2">
                                    Your cart is empty
                                </h3>
                                <p className="text-[var(--brand-gray)] mb-6">
                                    Looks like you haven&apos;t added any fresh items yet.
                                </p>
                                <Link href="/menu" className="btn-primary">
                                    Explore Menu
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                <AnimatePresence>
                                    {items.map((item) => {
                                        const emoji = categoryEmojis[item.slug] || "🍎";
                                        return (
                                            <motion.div
                                                key={item.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                layout
                                                className="bg-white rounded-2xl p-4 flex gap-4 items-center shadow-sm border border-gray-100"
                                            >
                                                <Link
                                                    href={`/product/${item.slug}`}
                                                    className="w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--brand-light-green)] to-[var(--brand-light-orange)] flex items-center justify-center text-4xl flex-shrink-0 no-underline overflow-hidden"
                                                >
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        emoji
                                                    )}
                                                </Link>

                                                <div className="flex-1 min-w-0">
                                                    <Link href={`/product/${item.slug}`} className="no-underline">
                                                        <h4 className="text-sm font-bold text-[var(--brand-dark)] line-clamp-1 mb-1">
                                                            {item.name}
                                                        </h4>
                                                    </Link>
                                                    <p className="text-xs text-[var(--brand-gray)] mb-1">
                                                        ₹{item.price} × {item.quantity}
                                                    </p>
                                                    <div className="text-sm font-bold text-[var(--brand-dark)]">
                                                        ₹{item.price * item.quantity}
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-end gap-3 justify-between h-full">
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                                                    >
                                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                                        </svg>
                                                    </button>

                                                    <div className="flex items-center gap-3 bg-[var(--brand-bg)] rounded-full px-2 py-1">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-sm font-bold text-[var(--brand-dark)] shadow-sm hover:bg-gray-50 transition-colors"
                                                        >
                                                            −
                                                        </button>
                                                        <span className="text-sm font-bold w-4 text-center">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            className="w-6 h-6 rounded-full bg-[var(--brand-primary)] text-white flex items-center justify-center text-sm font-bold shadow-sm hover:bg-[var(--brand-primary-dark)] transition-colors"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* Order Summary */}
                    {items.length > 0 && (
                        <div className="w-full lg:w-96">
                            <div className="bg-white rounded-2xl p-6 shadow-[0_4px_24px_rgba(34,197,94,0.06)] border border-[var(--brand-light-green)] sticky top-28">
                                <h3 className="text-lg font-bold text-[var(--brand-dark)] border-b border-gray-100 pb-4 mb-4">
                                    Order Summary
                                </h3>

                                <div className="flex flex-col gap-3 mb-6">
                                    <div className="flex justify-between text-sm text-[var(--brand-gray)]">
                                        <span>Item Total ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                                        <span className="font-semibold text-[var(--brand-dark)]">₹{subtotal}</span>
                                    </div>
                                    <div className="flex justify-between text-sm text-[var(--brand-gray)]">
                                        <span>Delivery Fee</span>
                                        <span className="font-semibold text-[var(--brand-success)]">
                                            {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                                        </span>
                                    </div>
                                    {subtotal > 0 && subtotal < 200 && (
                                        <p className="text-[11px] text-[var(--brand-warning)] bg-yellow-50 p-2 rounded-lg mt-1">
                                            Add items worth ₹{200 - subtotal} more for free delivery!
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-gray-100 pt-4 mb-6">
                                    <div className="flex justify-between items-center">
                                        <span className="text-base font-bold text-[var(--brand-dark)]">To Pay</span>
                                        <span className="text-xl font-bold text-[var(--brand-primary)]">
                                            ₹{total}
                                        </span>
                                    </div>
                                </div>

                                <Link href="/checkout" className="btn-primary w-full shadow-green-200/50 shadow-lg text-lg py-4 block text-center">
                                    Proceed to Checkout
                                </Link>

                                <p className="text-[10px] text-center text-gray-400 mt-4 leading-relaxed">
                                    By placing this order you agree to our Terms & Conditions.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
