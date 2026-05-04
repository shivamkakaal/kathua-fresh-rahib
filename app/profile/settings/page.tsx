"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

export default function ProfileSettingsPage() {
    const supabase = createClient();
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    
    // Form state
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    
    // UI state
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

    useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login?redirect=/profile/settings");
                return;
            }
            setUser(user);
            setName(user.user_metadata?.name || "");
            
            // If the email is our fake phone email, don't show it as their actual email
            if (user.email && !user.email.includes("@kathuafresh.app")) {
                setEmail(user.email);
            }
            
            setLoading(false);
        };
        fetchUser();
    }, [supabase, router]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);

        try {
            // Update auth user metadata
            const { data: updateData, error: updateError } = await supabase.auth.updateUser({
                data: { name: name }
            });

            if (updateError) throw updateError;
            
            // Also update the public.users table for consistency
            if (user?.id) {
                await supabase.from('users').update({
                    name: name
                }).eq('id', user.id);
            }

            setUser(updateData.user);
            setMessage({ type: 'success', text: "Profile updated successfully!" });
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || "Failed to update profile." });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--brand-bg)] flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-[var(--brand-primary)] animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col pt-32">
            <Navbar />
            
            <main className="flex-1 container-custom max-w-2xl mx-auto mb-16 w-full px-4">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Link 
                        href="/profile"
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                    >
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1A2E]">Account Details</h1>
                </div>

                {/* Settings Form */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                    {message && (
                        <div className={`p-4 rounded-xl mb-6 flex items-start gap-3 ${
                            message.type === 'success' 
                                ? 'bg-green-50 text-green-700 border border-green-200' 
                                : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                            {message.type === 'success' ? (
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            ) : (
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                            )}
                            <p className="font-medium text-sm leading-relaxed">{message.text}</p>
                        </div>
                    )}

                    <form onSubmit={handleUpdateProfile} className="space-y-6">
                        {/* Name Field */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 focus:border-[var(--brand-primary)] transition-all"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                This name will be used for your orders and deliveries.
                            </p>
                        </div>

                        {/* Phone Field (Read Only if they logged in via phone) */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <input
                                type="text"
                                value={user?.user_metadata?.phone || "N/A"}
                                disabled
                                className="w-full bg-gray-100 border border-gray-200 rounded-xl px-4 py-3.5 text-gray-500 font-medium cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                Your phone number is verified and cannot be changed here.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4 border-t border-gray-100 mt-8">
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full sm:w-auto px-8 py-3.5 bg-[var(--brand-primary)] text-white rounded-xl font-bold hover:bg-[var(--brand-primary-dark)] transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    "Save Changes"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
}
