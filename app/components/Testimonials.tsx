"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const testimonials = [
    {
        name: "Priya Sharma",
        rating: 5,
        text: "Best fruit cups in Kathua! Always fresh and perfectly cut. The tropical bowl is my absolute favorite — tastes like paradise!",
        date: "2 weeks ago",
        avatar: "PS",
    },
    {
        name: "Rahul Gupta",
        rating: 5,
        text: "I order the green detox juice every morning. It's become part of my daily routine. Amazing quality and taste!",
        date: "1 month ago",
        avatar: "RG",
    },
    {
        name: "Anita Devi",
        rating: 4,
        text: "My kids love the berry blast smoothie. Finally a healthy snack that they actually enjoy! Thank you Kathua Fresh.",
        date: "3 weeks ago",
        avatar: "AD",
    },
    {
        name: "Vikram Singh",
        rating: 5,
        text: "As a gym-goer, I need quick protein-rich snacks. The sprout power bowl is just perfect — fresh, tasty, and nutritious!",
        date: "1 week ago",
        avatar: "VS",
    },
    {
        name: "Megha Thakur",
        rating: 5,
        text: "Ordered for our office party and everyone loved it! Great packaging, on-time delivery, and incredible freshness.",
        date: "2 months ago",
        avatar: "MT",
    },
    {
        name: "Arjun Kapoor",
        rating: 4,
        text: "The watermelon juice is so refreshing! Perfect for Kathua's summers. Highly recommend Kathua Fresh to everyone.",
        date: "3 weeks ago",
        avatar: "AK",
    },
];

const avatarColors = [
    "bg-green-500",
    "bg-orange-500",
    "bg-purple-500",
    "bg-blue-500",
    "bg-pink-500",
    "bg-teal-500",
];

function StarRating({ rating }: { rating: number }) {
    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <svg
                    key={star}
                    width="14"
                    height="14"
                    viewBox="0 0 20 20"
                    fill={star <= rating ? "#F59E0B" : "#E5E7EB"}
                >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
}

export default function Testimonials() {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.1 });
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setOffset((prev) => prev + 1);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <section className="section-padding bg-[var(--brand-bg)]" ref={ref}>
            <div className="container-custom">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="section-title">
                        What Our Customers{" "}
                        <span className="text-gradient-green">Say</span>
                    </h2>
                    <p className="section-subtitle">
                        Real reviews from real people who love our fresh food
                    </p>
                </motion.div>

                {/* Desktop: 3 visible at once */}
                <div className="hidden md:grid grid-cols-3 gap-6">
                    {testimonials
                        .slice(0, 3)
                        .concat(testimonials.slice(3))
                        .slice(offset % testimonials.length, (offset % testimonials.length) + 3)
                        .concat(
                            testimonials.slice(
                                0,
                                Math.max(0, 3 - (testimonials.length - (offset % testimonials.length)))
                            )
                        )
                        .slice(0, 3)
                        .map((t, i) => (
                            <motion.div
                                key={`${t.name}-${offset}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: i * 0.1 }}
                                className="bg-white rounded-2xl p-6 border border-gray-100"
                                style={{ boxShadow: "var(--shadow-card)" }}
                            >
                                <StarRating rating={t.rating} />
                                <p className="text-sm text-[var(--brand-gray)] mt-3 mb-4 leading-relaxed line-clamp-4">
                                    &ldquo;{t.text}&rdquo;
                                </p>
                                <div className="flex items-center gap-3 pt-4 border-t border-gray-50">
                                    <div
                                        className={`w-10 h-10 rounded-full ${avatarColors[i % avatarColors.length]
                                            } flex items-center justify-center text-white text-xs font-bold`}
                                    >
                                        {t.avatar}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-[var(--brand-dark)]">
                                            {t.name}
                                        </p>
                                        <p className="text-xs text-gray-400">{t.date}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                </div>

                {/* Mobile: Horizontal scroll */}
                <div className="md:hidden flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4">
                    {testimonials.map((t, i) => (
                        <motion.div
                            key={t.name}
                            initial={{ opacity: 0, y: 20 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                            className="flex-shrink-0 bg-white rounded-2xl p-5 border border-gray-100"
                            style={{
                                boxShadow: "var(--shadow-card)",
                                minWidth: "280px",
                                maxWidth: "300px",
                            }}
                        >
                            <StarRating rating={t.rating} />
                            <p className="text-sm text-[var(--brand-gray)] mt-3 mb-4 leading-relaxed">
                                &ldquo;{t.text}&rdquo;
                            </p>
                            <div className="flex items-center gap-3 pt-3 border-t border-gray-50">
                                <div
                                    className={`w-9 h-9 rounded-full ${avatarColors[i % avatarColors.length]
                                        } flex items-center justify-center text-white text-xs font-bold`}
                                >
                                    {t.avatar}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[var(--brand-dark)]">
                                        {t.name}
                                    </p>
                                    <p className="text-xs text-gray-400">{t.date}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
