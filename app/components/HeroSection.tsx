"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface Props {
    settings: Record<string, string>;
}
import { motion } from "framer-motion";

const FRAME_COUNT = 73;

function getFramePath(index: number): string {
    const num = String(index + 1).padStart(3, "0");
    return `/hero-frames/${num}.jpg`;
}

export default function HeroSection({ settings }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const [imagesLoaded, setImagesLoaded] = useState(false);
    const frameIndexRef = useRef(0);
    const rafRef = useRef<number>(0);

    // Preload all images
    useEffect(() => {
        const images: HTMLImageElement[] = [];
        let loaded = 0;

        for (let i = 0; i < FRAME_COUNT; i++) {
            const img = new Image();
            img.src = getFramePath(i);
            img.onload = () => {
                loaded++;
                if (loaded === FRAME_COUNT) {
                    imagesRef.current = images;
                    setImagesLoaded(true);
                }
            };
            images.push(img);
        }

        return () => {
            images.forEach((img) => {
                img.onload = null;
            });
        };
    }, []);

    // Draw frame on canvas
    const drawFrame = useCallback(
        (frameIndex: number) => {
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext("2d");
            const img = imagesRef.current[frameIndex];

            if (!canvas || !ctx || !img) return;

            // Offload aspect ratio scaling to CSS object-fit: cover
            if (canvas.width !== img.width || canvas.height !== img.height) {
                canvas.width = img.width;
                canvas.height = img.height;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        },
        []
    );

    // Scroll-driven animation
    useEffect(() => {
        if (!imagesLoaded) return;

        // Draw first frame immediately
        drawFrame(0);

        const handleScroll = () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);

            rafRef.current = requestAnimationFrame(() => {
                const container = containerRef.current;
                if (!container) return;

                const rect = container.getBoundingClientRect();
                const scrollableHeight = container.offsetHeight - window.innerHeight;

                // Calculate progress: 0 when top of container is at top of viewport,
                // 1 when bottom of container reaches bottom of viewport
                const scrolled = -rect.top;
                const progress = Math.max(0, Math.min(1, scrolled / scrollableHeight));

                const frameIndex = Math.min(
                    FRAME_COUNT - 1,
                    Math.floor(progress * FRAME_COUNT)
                );

                if (frameIndex !== frameIndexRef.current) {
                    frameIndexRef.current = frameIndex;
                    drawFrame(frameIndex);
                }
            });
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        const handleResize = () => drawFrame(frameIndexRef.current);
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResize);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [imagesLoaded, drawFrame]);

    return (
        <section
            ref={containerRef}
            className="relative"
            style={{ height: "400vh", background: "#0d1a12" }}
        >
            <div className="sticky top-0 h-[100dvh] w-full overflow-hidden" style={{ background: "#0d1a12" }}>
                {/* Canvas for frame animation */}
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ display: imagesLoaded ? "block" : "none" }}
                />

                {/* Loading state */}
                {!imagesLoaded && (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-16 h-16 border-4 border-white/20 border-t-[#22C55E] rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-white/60 text-sm font-medium tracking-wide">
                                Loading experience...
                            </p>
                        </div>
                    </div>
                )}

                {/* Dark gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/20 pointer-events-none" />

                {/* Content overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                        className="mb-4"
                    >
                        <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-white/90 text-xs sm:text-sm font-medium tracking-widest uppercase border border-white/20">
                            {settings.hero_badge_text || '🍊 Freshness Delivered Daily'}
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
                        className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.1] tracking-tight"
                        style={{ fontFamily: "var(--font-display)" }}
                    >
                        {settings.hero_title_line1 || 'Pure. Fresh.'}
                        <br />
                        <span className="bg-gradient-to-r from-[#22C55E] to-[#4ADE80] bg-clip-text text-transparent">
                            {settings.hero_title_highlight || 'Yours.'}
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
                        className="mt-5 text-base sm:text-lg md:text-xl text-white/80 max-w-xl leading-relaxed"
                    >
                        {settings.hero_subtitle || 'Handpicked fruits & healthy bowls, prepared fresh daily in Kathua'}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 1.1, ease: "easeOut" }}
                        className="flex flex-col sm:flex-row gap-4 mt-8"
                    >
                        <a href={settings.hero_cta_primary_url || '/menu'} className="btn-primary text-base px-8 py-4">
                            {settings.hero_cta_primary_text || '🛒 Order Now'}
                        </a>
                        <a href={settings.hero_cta_secondary_url || '/menu'} className="btn-secondary text-base px-8 py-4">
                            {settings.hero_cta_secondary_text || 'Explore Menu →'}
                        </a>
                    </motion.div>

                    {/* Scroll indicator */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 2, duration: 1 }}
                        className="absolute bottom-8 left-1/2 -translate-x-1/2"
                    >
                        <motion.div
                            animate={{ y: [0, 8, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                            className="flex flex-col items-center gap-2"
                        >
                            <span className="text-white/50 text-xs tracking-widest uppercase">
                                Scroll
                            </span>
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                                className="text-white/50"
                            >
                                <path
                                    d="M10 4L10 16M10 16L16 10M10 16L4 10"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
