"use client";

import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { performLogout } from "@/lib/auth-helpers";
import { LogOut, Package, MapPin, Settings, User as UserIcon, Phone } from "lucide-react";

export default function ProfilePage() {
    const supabase = createClient();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    
    // User data from users table
    const [profileName, setProfileName] = useState<string>("");
    const [profilePhone, setProfilePhone] = useState<string>("");

    useEffect(() => {
        const fetchUserData = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login?redirect=/profile");
                return;
            }

            // Fetch from public.users table for accurate, synced data
            const { data: dbUser, error } = await supabase
                .from('users')
                .select('name, phone')
                .eq('id', user.id)
                .single();

            if (dbUser) {
                setProfileName(dbUser.name || "");
                setProfilePhone(dbUser.phone || user.user_metadata?.phone || "");
            } else {
                setProfileName(user.user_metadata?.name || "");
                setProfilePhone(user.user_metadata?.phone || "");
            }
            
            setLoading(false);
        };
        fetchUserData();
    }, [supabase, router]);

    const handleLogout = () => {
        performLogout("/");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--brand-bg)] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--brand-primary)]"></div>
            </div>
        );
    }

    // Determine what to show as the primary heading
    const displayName = profileName || "Kathua Fresh User";

    const menuItems = [
        {
            title: "My Orders",
            description: "View and track your past orders",
            icon: <Package className="w-6 h-6 text-blue-600" />,
            href: "/profile/orders",
            bgColor: "bg-blue-50",
            hoverBorder: "hover:border-blue-200",
        },
        {
            title: "My Addresses",
            description: "Manage your delivery addresses",
            icon: <MapPin className="w-6 h-6 text-orange-600" />,
            href: "/profile/addresses",
            bgColor: "bg-orange-50",
            hoverBorder: "hover:border-orange-200",
        },
        {
            title: "Account Details",
            description: "Update your name, email, and password",
            icon: <Settings className="w-6 h-6 text-purple-600" />,
            href: "/profile/settings",
            bgColor: "bg-purple-50",
            hoverBorder: "hover:border-purple-200",
        },
    ];

    return (
        <div className="min-h-screen bg-[#FDFDFD] flex flex-col" style={{ paddingTop: '100px' }}>
            <Navbar />
            
            <div className="flex-1 w-full flex justify-center pb-32 sm:pb-12">
                <main className="w-full max-w-3xl px-4 sm:px-6 pt-12 pb-24 sm:py-12">
                    
                    {/* Profile Header section */}
                    <div className="w-full flex flex-col items-center bg-white rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 mb-8 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-[var(--brand-primary)] to-[var(--brand-secondary)] opacity-10"></div>
                        
                        <div className="relative z-10 w-28 h-28 bg-gradient-to-br from-[var(--brand-primary)] to-[#10B981] rounded-full flex flex-col items-center justify-center shadow-lg border-4 border-white mb-6">
                            <UserIcon className="w-12 h-12 text-white" />
                        </div>
                        
                        <h1 className="text-3xl font-extrabold text-[#1A1A2E] mb-2 text-center">
                            {displayName}
                        </h1>
                        
                        {profilePhone && (
                            <div className="flex items-center gap-2 text-gray-500 font-medium bg-gray-50 px-4 py-1.5 rounded-full mt-2">
                                <Phone className="w-4 h-4" />
                                <span>{profilePhone}</span>
                            </div>
                        )}
                    </div>

                    {/* Dashboard Menu List */}
                    <div className="w-full space-y-4 mb-10">
                        {menuItems.map((item, index) => (
                            <Link 
                                key={index} 
                                href={item.href}
                                className={`group w-full bg-white p-5 rounded-2xl border border-gray-100 shadow-sm transition-all flex items-center justify-between hover:shadow-md ${item.hoverBorder}`}
                            >
                                <div className="flex items-center gap-5">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${item.bgColor} group-hover:scale-105 transition-transform`}>
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-[#1A1A2E] group-hover:text-[var(--brand-primary)] transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-gray-300 group-hover:text-[var(--brand-primary)] transition-colors pr-2">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6"></polyline>
                                    </svg>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Secure Logout Action */}
                    <div className="w-full bg-white rounded-2xl shadow-sm border border-red-100 overflow-hidden mb-8">
                        <button 
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-3 px-6 py-6 text-red-600 font-bold hover:bg-red-50 transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            Sign Out of Account
                        </button>
                    </div>
                    
                </main>
            </div>

            <Footer />
        </div>
    );
}
