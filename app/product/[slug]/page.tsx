"use client";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useState, useEffect, use } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart";
import type { Tables } from "@/lib/supabase/types";
import Link from "next/link";
import { 
  ChevronRight, 
  Minus, 
  Plus, 
  ShoppingCart, 
  Check, 
  Flame, 
  Droplets, 
  Wheat, 
  Leaf,
  Zap,
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  Clock,
  Star,
  Sparkles
} from "lucide-react";

type Product = Tables<"products"> & {
    categories: { name: string; slug: string } | null;
};

const categoryEmojis: Record<string, string> = {
    "Fruit Cups": "🍓🥝🍊",
    "Fruit Bowls": "🥭🍍🥥",
    "Fresh Juice": "🍊🧃✨",
    "Smoothies": "🫐🍌🥛",
    "Sprouts": "🌱🥗💪",
    "Healthy Snacks": "🥜🍯🥗",
};

// Nutrition icon mapping
const nutritionConfig: Record<string, { icon: any; color: string; bg: string; label: string }> = {
    calories: { icon: Flame, color: "text-orange-600", bg: "bg-orange-50", label: "Calories" },
    protein: { icon: Zap, color: "text-blue-600", bg: "bg-blue-50", label: "Protein" },
    carbs: { icon: Wheat, color: "text-amber-600", bg: "bg-amber-50", label: "Carbs" },
    fiber: { icon: Leaf, color: "text-green-600", bg: "bg-green-50", label: "Fiber" },
    fat: { icon: Droplets, color: "text-yellow-600", bg: "bg-yellow-50", label: "Fat" },
    sugar: { icon: Sparkles, color: "text-pink-600", bg: "bg-pink-50", label: "Sugar" },
};

// Animation variants
const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
};

const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
};

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);
    const [selectedImage, setSelectedImage] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const addItem = useCartStore((s) => s.addItem);

    useEffect(() => {
        const supabase = createClient();        
        supabase
            .from("products")
            .select("*, categories(name, slug)")
            .eq("slug", slug)
            .eq("is_active", true)
            .eq("is_deleted", false)
            .single()
            .then(({ data }) => {
                if (data) {
                    setProduct(data as Product);
                    // Fetch related products from same category
                    if (data.category_id) {
                        supabase
                            .from("products")
                            .select("*, categories(name, slug)")
                            .eq("category_id", data.category_id)
                            .eq("is_active", true)
                            .eq("is_deleted", false)
                            .neq("id", data.id)
                            .limit(4)
                            .then(({ data: related }) => {
                                if (related) setRelatedProducts(related as Product[]);
                            });
                    }
                }
                setLoading(false);
            });
    }, [slug]);

    const handleAddToCart = () => {
        if (!product) return;
        for (let i = 0; i < quantity; i++) {
            addItem({
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                mrp: product.mrp ?? undefined,
                image: product.images?.[0] ?? undefined,
            });
        }
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    const displayImages = product?.images || [];
    const emojiForCategory = categoryEmojis[product?.categories?.name || ""] || "🍎";
    const nutritionalInfo = product?.nutritional_info as Record<string, string | number> | null;
    
    const discount = product?.mrp && product.mrp > product.price 
        ? Math.round(((product.mrp - product.price) / product.mrp) * 100) 
        : 0;

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white">
                <Navbar />
                <div className="pt-32 pb-20 px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
                            <div className="aspect-square bg-white rounded-3xl animate-pulse shadow-lg" />
                            <div className="space-y-4">
                                <div className="h-4 w-24 bg-gray-200 rounded animate-pulse" />
                                <div className="h-10 w-3/4 bg-gray-200 rounded animate-pulse" />
                                <div className="h-20 bg-gray-200 rounded animate-pulse" />
                                <div className="h-14 w-48 bg-gray-200 rounded animate-pulse" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-amber-50/50 to-white flex flex-col">
                <Navbar />
                <div className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-32">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                        <span className="text-5xl">😕</span>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Product Not Found</h1>
                    <p className="text-gray-500 mb-6 max-w-md">The product you're looking for doesn't exist or has been removed.</p>
                    <Link href="/menu" className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors">
                        Browse Menu
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50/30 via-white to-white">
            <Navbar />

            <main className="pb-12 lg:pb-20" style={{ paddingTop: '160px' }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <motion.nav 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 text-sm text-gray-500 mb-6 lg:mb-8 overflow-x-auto whitespace-nowrap pb-2"
                    >
                        <Link href="/" className="hover:text-green-600 transition-colors">Home</Link>
                        <ChevronRight size={14} className="text-gray-400" />
                        <Link href="/menu" className="hover:text-green-600 transition-colors">Menu</Link>
                        {product.categories && (
                            <>
                                <ChevronRight size={14} className="text-gray-400" />
                                <Link 
                                    href={`/menu?category=${product.categories.slug}`}
                                    className="hover:text-green-600 transition-colors"
                                >
                                    {product.categories.name}
                                </Link>
                            </>
                        )}
                        <ChevronRight size={14} className="text-gray-400" />
                        <span className="text-gray-900 font-medium truncate">{product.name}</span>
                    </motion.nav>

                    {/* Main Product Section */}
                    <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
                        {/* Left: Image Section (2 cols) */}
                        <motion.div 
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                            className="lg:col-span-2 space-y-4"
                        >
                            {/* Main Image */}
                            <motion.div 
                                variants={fadeInUp}
                                className="relative aspect-square bg-gradient-to-br from-amber-100/50 via-white to-green-50/50 rounded-3xl overflow-hidden shadow-xl shadow-gray-200/50 group"
                            >
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-30">
                                    <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-200 rounded-full blur-3xl" />
                                    <div className="absolute bottom-10 right-10 w-40 h-40 bg-green-200 rounded-full blur-3xl" />
                                </div>

                                {/* Badges */}
                                <div className="absolute z-20 flex flex-col gap-2" style={{ top: '20px', left: '20px' }}>
                                    {product.is_bestseller && (
                                        <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                            <Star size={12} fill="currentColor" />
                                            Best Seller
                                        </span>
                                    )}
                                    {discount > 0 && (
                                        <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                            {discount}% OFF
                                        </span>
                                    )}
                                    <span className="inline-flex items-center gap-1.5 bg-white/90 backdrop-blur text-green-700 text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                                        <Leaf size={12} />
                                        Fresh
                                    </span>
                                </div>

                                {/* Wishlist & Share */}
                                <div className="absolute top-4 right-4 z-20 flex gap-2">
                                    <button className="p-2.5 bg-white/90 backdrop-blur rounded-full shadow-md hover:bg-white hover:scale-110 transition-all">
                                        <Heart size={18} className="text-gray-600" />
                                    </button>
                                    <button className="p-2.5 bg-white/90 backdrop-blur rounded-full shadow-md hover:bg-white hover:scale-110 transition-all">
                                        <Share2 size={18} className="text-gray-600" />
                                    </button>
                                </div>

                                {/* Product Image */}
                                <div 
                                    className="relative h-full flex items-center justify-center p-8 cursor-zoom-in"
                                    onClick={() => setIsZoomed(!isZoomed)}
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={selectedImage}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ 
                                                opacity: 1, 
                                                scale: isZoomed ? 1.3 : 1,
                                                y: [0, -8, 0]
                                            }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ 
                                                opacity: { duration: 0.3 },
                                                scale: { duration: 0.3 },
                                                y: { repeat: Infinity, duration: 3, ease: "easeInOut" }
                                            }}
                                            className="relative z-10"
                                        >
                                            {displayImages[selectedImage] ? (
                                                <img 
                                                    src={displayImages[selectedImage]} 
                                                    alt={product.name}
                                                    className="max-w-full max-h-full object-contain drop-shadow-2xl"
                                                />
                                            ) : (
                                                <span className="text-9xl drop-shadow-2xl">{emojiForCategory}</span>
                                            )}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>

                                {/* Zoom Hint */}
                                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                    Click to {isZoomed ? 'shrink' : 'zoom'}
                                </div>
                            </motion.div>

                            {/* Thumbnail Gallery */}
                            {displayImages.length > 1 && (
                                <motion.div variants={fadeInUp} className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                                    {displayImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedImage(idx)}
                                            className={`relative flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden transition-all duration-300 ${
                                                selectedImage === idx 
                                                    ? 'ring-2 ring-green-500 ring-offset-2 shadow-lg' 
                                                    : 'opacity-60 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </motion.div>

                        {/* Right: Product Info (3 cols) */}
                        <motion.div 
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                            className="lg:col-span-3 space-y-6"
                        >
                            {/* Category & Title */}
                            <motion.div variants={fadeInUp}>
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-green-600 uppercase tracking-wider mb-3">
                                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                                    {product.categories?.name || "Fresh Product"}
                                </span>
                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 leading-tight">
                                    {product.name}
                                </h1>
                            </motion.div>

                            {/* Rating */}
                            <motion.div variants={fadeInUp} className="flex items-center gap-4">
                                <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-full">
                                    <Star size={16} className="text-amber-500 fill-amber-500" />
                                    <span className="font-bold text-amber-700">4.8</span>
                                    <span className="text-xs text-amber-600">(2.5k reviews)</span>
                                </div>
                                <span className="text-sm text-gray-500">200+ orders today</span>
                            </motion.div>

                            {/* Description */}
                            <motion.p 
                                variants={fadeInUp} 
                                className="text-gray-600 text-lg leading-relaxed max-w-2xl"
                            >
                                {product.description || product.short_description}
                            </motion.p>

                            {/* Tags */}
                            {product.tags && product.tags.length > 0 && (
                                <motion.div variants={fadeInUp} className="flex flex-wrap gap-2">
                                    {product.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200"
                                        >
                                            #{tag}
                                        </span>
                                    ))}
                                </motion.div>
                            )}

                            {/* Price Section */}
                            <motion.div 
                                variants={fadeInUp}
                                className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl px-8 py-6 md:p-8 border border-green-100"
                            >
                                <div className="flex items-baseline gap-3 flex-wrap">
                                    <span className="text-4xl font-black text-gray-900">₹{product.price}</span>
                                    {product.mrp && product.mrp > product.price && (
                                        <>
                                            <span className="text-xl text-gray-400 line-through font-medium">₹{product.mrp}</span>
                                            <span className="bg-green-500 text-white text-sm font-bold px-2.5 py-1 rounded-lg">
                                                Save ₹{product.mrp - product.price}
                                            </span>
                                        </>
                                    )}
                                </div>
                                <p className="text-sm text-green-700 font-medium mt-2 flex items-center gap-1.5">
                                    <Clock size={14} />
                                    Limited time offer - Order within 30 mins!
                                </p>
                            </motion.div>

                            {/* Nutrition Section */}
                            {nutritionalInfo && Object.keys(nutritionalInfo).length > 0 && (
                                <motion.div variants={fadeInUp}>
                                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Flame size={16} className="text-orange-500" />
                                        Nutritional Facts <span className="text-gray-400 font-normal normal-case">(per serving)</span>
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                                        {Object.entries(nutritionalInfo)
                                            .filter(([key]) => key !== 'serving_size')
                                            .map(([key, value], idx) => {
                                                const config = nutritionConfig[key.toLowerCase()] || { 
                                                    icon: Sparkles, 
                                                    color: "text-gray-600", 
                                                    bg: "bg-gray-50",
                                                    label: key
                                                };
                                                const Icon = config.icon;
                                                return (
                                                    <motion.div 
                                                        key={key}
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: idx * 0.05 }}
                                                        className={`${config.bg} rounded-2xl p-4 text-center border border-white shadow-sm hover:shadow-md transition-shadow`}
                                                    >
                                                        <Icon size={20} className={`${config.color} mx-auto mb-2`} />
                                                        <p className="text-xl font-black text-gray-900">{value}</p>
                                                        <p className={`text-xs font-semibold ${config.color} uppercase`}>{config.label}</p>
                                                    </motion.div>
                                                );
                                            })}
                                    </div>
                                    {nutritionalInfo.serving_size && (
                                        <p className="text-xs text-gray-500 mt-3">
                                            Serving Size: {nutritionalInfo.serving_size}
                                        </p>
                                    )}
                                </motion.div>
                            )}

                            {/* Trust Builders */}
                            <motion.div variants={fadeInUp} className="grid grid-cols-3 gap-3 py-4">
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                                        <Leaf size={22} className="text-green-600" />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-700">Fresh Ingredients</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                                        <Truck size={22} className="text-blue-600" />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-700">Fast Delivery</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2">
                                    <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                                        <ShieldCheck size={22} className="text-purple-600" />
                                    </div>
                                    <span className="text-xs font-semibold text-gray-700">100% Hygienic</span>
                                </div>
                            </motion.div>

                            {/* Desktop CTA */}
                            <motion.div 
                                variants={fadeInUp}
                                className="hidden lg:flex items-center gap-4 pt-4"
                            >
                                {/* Quantity */}
                                <div className="flex items-center bg-white border-2 border-gray-200 rounded-2xl h-14 shadow-sm">
                                    <motion.button
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="px-4 h-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-l-2xl transition-colors"
                                    >
                                        <Minus size={18} />
                                    </motion.button>
                                    <span className="w-12 text-center text-xl font-bold text-gray-900">{quantity}</span>
                                    <motion.button
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="px-4 h-full flex items-center justify-center text-green-600 hover:bg-green-50 rounded-r-2xl transition-colors"
                                    >
                                        <Plus size={18} />
                                    </motion.button>
                                </div>

                                {/* Add to Cart Button */}
                                <motion.button
                                    onClick={handleAddToCart}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`flex-1 h-14 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-xl ${
                                        added
                                            ? "bg-green-500 text-white shadow-green-500/30"
                                            : "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-green-500/25 hover:shadow-green-500/40"
                                    }`}
                                >
                                    {added ? (
                                        <>
                                            <Check size={22} strokeWidth={3} />
                                            Added!
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart size={22} />
                                            Add to Cart • ₹{product.price * quantity}
                                        </>
                                    )}
                                </motion.button>
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Related Products */}
                    {relatedProducts.length > 0 && (
                        <motion.section 
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                            className="mt-16 lg:mt-24"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl lg:text-2xl font-black text-gray-900">
                                    Similar Fresh Picks
                                </h2>
                                <Link 
                                    href="/menu" 
                                    className="text-sm font-semibold text-green-600 hover:text-green-700 flex items-center gap-1"
                                >
                                    View All <ChevronRight size={16} />
                                </Link>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                                {relatedProducts.map((rp, i) => {
                                    const rpImage = rp.images?.[0] || null;
                                    const rpEmoji = categoryEmojis[rp.categories?.name || ""] || "🍎";
                                    const rpDiscount = rp.mrp && rp.mrp > rp.price 
                                        ? Math.round(((rp.mrp - rp.price) / rp.mrp) * 100) 
                                        : 0;
                                    return (
                                        <motion.div
                                            key={rp.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 0.4, delay: i * 0.1 }}
                                        >
                                            <Link href={`/product/${rp.slug}`} className="group block">
                                                <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100">
                                                    {/* Image */}
                                                    <div className="relative aspect-square bg-gradient-to-br from-amber-50 to-green-50 overflow-hidden">
                                                        {rpImage ? (
                                                            <img 
                                                                src={rpImage} 
                                                                alt={rp.name} 
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                                                <span className="text-6xl">{rpEmoji}</span>
                                                            </div>
                                                        )}
                                                        {rpDiscount > 0 && (
                                                            <span className="absolute z-10 bg-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md" style={{ top: '16px', left: '16px' }}>
                                                                {rpDiscount}% OFF
                                                            </span>
                                                        )}
                                                        {rp.is_bestseller && (
                                                            <span className="absolute z-10 bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md" style={{ top: '16px', right: '16px' }}>
                                                                <Star size={10} fill="currentColor" />
                                                                Best
                                                            </span>
                                                        )}
                                                    </div>
                                                    {/* Info */}
                                                    <div className="p-4">
                                                        <h3 className="font-bold text-gray-900 line-clamp-1 group-hover:text-green-600 transition-colors">
                                                            {rp.name}
                                                        </h3>
                                                        <div className="flex items-baseline gap-2 mt-1">
                                                            <span className="text-lg font-black text-gray-900">₹{rp.price}</span>
                                                            {rp.mrp && rp.mrp > rp.price && (
                                                                <span className="text-sm text-gray-400 line-through">₹{rp.mrp}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.section>
                    )}
                </div>
            </main>

            {/* Mobile Sticky CTA */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-2xl z-40">
                <div className="flex items-center gap-3">
                    {/* Quantity */}
                    <div className="flex items-center bg-gray-100 rounded-xl h-12">
                        <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="px-3 h-full flex items-center justify-center text-gray-600"
                        >
                            <Minus size={16} />
                        </button>
                        <span className="w-10 text-center font-bold text-gray-900">{quantity}</span>
                        <button
                            onClick={() => setQuantity(quantity + 1)}
                            className="px-3 h-full flex items-center justify-center text-green-600"
                        >
                            <Plus size={16} />
                        </button>
                    </div>
                    {/* CTA */}
                    <button
                        onClick={handleAddToCart}
                        className={`flex-1 h-12 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 ${
                            added
                                ? "bg-green-500 text-white"
                                : "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                        }`}
                    >
                        {added ? (
                            <>
                                <Check size={18} strokeWidth={3} />
                                Added!
                            </>
                        ) : (
                            <>
                                <ShoppingCart size={18} />
                                Add • ₹{product.price * quantity}
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Spacer for mobile CTA */}
            <div className="h-20 lg:hidden" />

            <Footer />
        </div>
    );
}
