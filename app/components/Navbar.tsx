"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cart";
import { createClient } from "@/lib/supabase/client";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Menu", href: "/menu" },
    { name: "Categories", href: "/#categories" },
    { name: "Best Sellers", href: "/#bestsellers" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
];

export default function Navbar() {
    const router = useRouter();
    const supabase = createClient();
    const pathname = usePathname();
    const isHomePage = pathname === "/";
    const totalItems = useCartStore((s) => s.getTotalItems);
    
    const [scrolled, setScrolled] = useState(!isHomePage);
    const [hidden, setHidden] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [lastScrollY, setLastScrollY] = useState(0);
    const [user, setUser] = useState<any>(null);
    const [storeLogo, setStoreLogo] = useState<string | null>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();

        const getLogo = async () => {
            const { data } = await supabase.from("site_settings").select("value").eq("key", "store_logo").single();
            if (data?.value) setStoreLogo(data.value);
        };
        getLogo();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, [supabase]);

    useEffect(() => {
        const handleScroll = () => {
            const currentY = window.scrollY;
            
            // Determine if we should apply the "scrolled" style
            setScrolled(!isHomePage || currentY > 50);
            
            // Smart hide logic: hide when scrolling down past 200px, show when scrolling up
            if (currentY > lastScrollY && currentY > 200) {
                setHidden(true); // Scrolling down - hide
            } else {
                setHidden(false); // Scrolling up - show
            }
            
            setLastScrollY(currentY);
        };
        
        // Ensure correct initial state on navigation
        handleScroll();
        
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY, isHomePage]);

    // Close mobile menu when route changes
    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [mobileOpen]);

    const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        if (href.startsWith("/#") && pathname === "/") {
            const targetId = href.replace("/#", "");
            const element = document.getElementById(targetId);
            if (element) {
                e.preventDefault();
                element.scrollIntoView({ behavior: "smooth" });
                setMobileOpen(false);
            }
        }
    };

    return (
        <>
            <motion.nav
                initial={{ y: 0 }}
                animate={{ y: hidden ? "-100%" : "0%" }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
                    scrolled
                        ? "bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100"
                        : "bg-transparent"
                }`}
            >
                <div className="container-custom mx-auto px-4 md:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        
                        {/* LEFT: Logo + Brand Name */}
                        <Link href="/" className="flex items-center gap-3 no-underline group flex-shrink-0">
                            <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden bg-white shadow-sm ring-2 ring-white/50 group-hover:ring-[#16A34A] transition-all duration-300">
                                <Image
                                    src={storeLogo || "/logo.png"}
                                    alt="Kathua Fresh"
                                    fill
                                    sizes="(max-width: 768px) 40px, 48px"
                                    className="object-cover"
                                    priority
                                />
                            </div>
                            <div className="hidden sm:flex flex-col leading-none">
                                <span className={`text-lg md:text-xl font-bold tracking-tight transition-colors duration-300 ${scrolled ? "text-[#1A1A2E]" : "text-white"}`}>
                                    KATHUA
                                </span>
                                <span className={`text-sm font-serif italic transition-colors duration-300 ${scrolled ? "text-[#16A34A]" : "text-[#4ADE80]"}`}>
                                    Fresh
                                </span>
                            </div>
                        </Link>

                        {/* CENTER: Desktop Navigation Links */}
                        <div className="hidden lg:flex items-center gap-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    onClick={(e) => handleNavLinkClick(e, link.href)}
                                    className={`relative text-sm font-semibold tracking-wide transition-colors duration-300 group ${
                                        scrolled 
                                            ? "text-[#1A1A2E] hover:text-[#16A34A]" 
                                            : "text-white/95 hover:text-white"
                                    }`}
                                >
                                    {link.name}
                                    <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#16A34A] transition-all duration-300 group-hover:w-full rounded-full"></span>
                                </Link>
                            ))}
                        </div>

                        {/* RIGHT: Actions */}
                        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
                            
                            {/* Search Icon */}
                            <button 
                                className={`p-2 rounded-full transition-colors duration-300 ${
                                    scrolled ? "text-[#1A1A2E] hover:bg-gray-100" : "text-white hover:bg-white/20"
                                }`}
                                aria-label="Search"
                            >
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                            </button>

                            {/* Cart Icon */}
                            <Link 
                                href="/cart"
                                className={`relative p-2 rounded-full transition-colors duration-300 ${
                                    scrolled ? "text-[#1A1A2E] hover:bg-gray-100" : "text-white hover:bg-white/20"
                                }`}
                                aria-label="Cart"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                                    <line x1="3" y1="6" x2="21" y2="6"></line>
                                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                                </svg>
                                {/* Notification Badge */}
                                {totalItems() > 0 && (
                                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-[#16A34A] rounded-full border border-white">
                                        {totalItems()}
                                    </span>
                                )}
                            </Link>

                            {/* Divider */}
                            <div className={`hidden md:block w-px h-6 mx-1 ${scrolled ? 'bg-gray-200' : 'bg-white/30'}`}></div>

                            {/* Auth Button (Desktop) */}
                            {user ? (
                                <Link 
                                    href="/profile"
                                    className={`hidden md:inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 flex-shrink-0 whitespace-nowrap ${
                                        scrolled 
                                            ? "bg-[#1A1A2E] text-white hover:bg-[#16A34A] shadow-md hover:shadow-lg" 
                                            : "bg-white/20 text-white backdrop-blur-sm border border-white/30 hover:bg-white/30"
                                    }`}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                    <span>Profile</span>
                                </Link>
                            ) : (
                                <Link 
                                    href="/login"
                                    className={`hidden md:inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 flex-shrink-0 whitespace-nowrap ${
                                        scrolled 
                                            ? "bg-[#1A1A2E] text-white hover:bg-[#16A34A] shadow-md hover:shadow-lg" 
                                            : "bg-white/20 text-white backdrop-blur-sm border border-white/30 hover:bg-white/30"
                                    }`}
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                                        <polyline points="10 17 15 12 10 7"></polyline>
                                        <line x1="15" y1="12" x2="3" y2="12"></line>
                                    </svg>
                                    <span>Login</span>
                                </Link>
                            )}

                            {/* Hamburger Menu (Mobile/Tablet) */}
                            <button 
                                onClick={() => setMobileOpen(true)}
                                className={`lg:hidden p-2 rounded-lg transition-colors duration-300 ${
                                    scrolled ? "text-[#1A1A2E] hover:bg-gray-100" : "text-white hover:bg-white/20"
                                }`}
                                aria-label="Open Menu"
                            >
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="3" y1="12" x2="21" y2="12"></line>
                                    <line x1="3" y1="6" x2="21" y2="6"></line>
                                    <line x1="3" y1="18" x2="21" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Mobile Full-Screen Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ x: "100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-[60] bg-white flex flex-col"
                    >
                        {/* Drawer Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                            <Link href="/" className="flex items-center gap-3 no-underline" onClick={() => setMobileOpen(false)}>
                                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white shadow-sm ring-2 ring-[#16A34A]">
                                    <Image src="/logo.png" alt="Kathua Fresh Logo" fill className="object-cover" />
                                </div>
                                <div className="flex flex-col leading-none">
                                    <span className="text-xl font-bold tracking-tight text-[#1A1A2E]">
                                        KATHUA
                                    </span>
                                    <span className="text-sm font-serif italic text-[#16A34A]">
                                        Fresh
                                    </span>
                                </div>
                            </Link>
                            
                            <button 
                                onClick={() => setMobileOpen(false)}
                                className="p-2 rounded-full bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-[#1A1A2E] transition-colors"
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>

                        {/* Drawer Body - Links */}
                        <div className="flex-1 overflow-y-auto px-6 py-8">
                            <nav className="flex flex-col gap-6">
                                {navLinks.map((link, i) => (
                                    <motion.div
                                        key={link.name}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 + 0.1 }}
                                    >
                                        <Link
                                            href={link.href}
                                            onClick={(e) => {
                                                handleNavLinkClick(e, link.href);
                                                setMobileOpen(false);
                                            }}
                                            className="text-2xl font-bold text-[#1A1A2E] hover:text-[#16A34A] transition-colors flex items-center justify-between group"
                                        >
                                            {link.name}
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#16A34A]">
                                                <line x1="5" y1="12" x2="19" y2="12"></line>
                                                <polyline points="12 5 19 12 12 19"></polyline>
                                            </svg>
                                        </Link>
                                    </motion.div>
                                ))}
                            </nav>
                        </div>

                        {/* Drawer Footer */}
                        <div className="px-6 py-8 bg-gray-50 border-t border-gray-100 mt-auto flex flex-col gap-3">
                            {user ? (
                                <>
                                    <Link 
                                        href="/profile"
                                        onClick={() => setMobileOpen(false)}
                                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-[#1A1A2E] text-white font-bold text-lg hover:bg-[#16A34A] transition-colors shadow-lg shadow-gray-200"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                            <circle cx="12" cy="7" r="4"></circle>
                                        </svg>
                                        My Profile
                                    </Link>
                                    <button
                                        onClick={async () => {
                                            const { performLogout } = await import('@/lib/auth-helpers');
                                            performLogout('/');
                                        }}
                                        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-red-50 text-red-600 font-bold text-lg hover:bg-red-100 transition-colors"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                            <polyline points="16 17 21 12 16 7"></polyline>
                                            <line x1="21" y1="12" x2="9" y2="12"></line>
                                        </svg>
                                        Sign Out
                                    </button>
                                </>
                            ) : (
                                <Link 
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-[#1A1A2E] text-white font-bold text-lg hover:bg-[#16A34A] transition-colors shadow-lg shadow-gray-200"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                                        <polyline points="10 17 15 12 10 7"></polyline>
                                        <line x1="15" y1="12" x2="3" y2="12"></line>
                                    </svg>
                                    Sign In / Register
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
