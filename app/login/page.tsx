"use client";

import { useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Phone, Mail, Loader2, CheckCircle, Sparkles, Lock } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("returnUrl") || searchParams.get("redirect") || "/";

    const [activeTab, setActiveTab] = useState<"phone" | "email">("phone");
    const [emailMode, setEmailMode] = useState<"magic" | "password">("magic");
    
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const supabase = createClient();

    const validatePhone = (p: string) => /^[0-9]{10}$/.test(p);

    const handlePostLoginRedirect = () => {
        router.push(redirectTo);
        router.refresh();
    };

    const handlePhoneLogin = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setError(null);

        if (!validatePhone(phone)) {
            setError("Please enter a valid 10-digit mobile number");
            return;
        }

        setLoading(true);

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

            const res = await fetch("/api/auth/phone", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone }),
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const data = await res.json();

            if (!res.ok) throw new Error(data.error || "Failed to prepare account");

            const fakeEmail = `kf_${phone}@kathuafresh.app`;
            const pwd = `kf_${phone}_secure_2026`;

            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: fakeEmail,
                password: pwd,
            });

            if (signInError) throw new Error(signInError.message || "Failed to create local session");

            setSuccess("Welcome to Kathua Fresh! 🎉");
            setTimeout(() => {
                setLoading(false);
                handlePostLoginRedirect();
            }, 1000);
        } catch (err: any) {
            let errorMessage = err.message || "An unexpected error occurred";
            if (err.name === 'AbortError') errorMessage = "Request timed out. Please try again or refresh the page.";
            setError(errorMessage);
            setLoading(false);
        }
    };

    const handleMagicLink = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!email) {
            setError("Please enter your email address");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { error: otpError } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
                    shouldCreateUser: true,
                },
            });

            if (otpError) throw otpError;

            setSuccess(`Magic link sent to ${email}! Check your inbox.`);
        } catch (err: any) {
            setError(err.message || "Could not send magic link. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleEmailPasswordLogin = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!email || !password) {
            setError("Please enter both email and password");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (signInError) throw signInError;

            setSuccess("Welcome back! 👋");
            setTimeout(() => {
                handlePostLoginRedirect();
            }, 1000);
        } catch (err: any) {
            setError(err.message || "Invalid email or password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col justify-center items-center py-12 px-4 relative z-10 w-full">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="w-full max-w-md bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden"
            >
                {/* Header */}
                <div className="bg-[var(--brand-primary)] p-8 text-center text-white">
                    <div className="inline-flex justify-center items-center w-16 h-16 rounded-full bg-white/20 backdrop-blur text-3xl mb-4">
                        🔐
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold mb-2">Welcome Back</h1>
                    <p className="text-white/80">Login to your Kathua Fresh account</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => { setActiveTab("phone"); setError(null); setSuccess(null); }}
                        className={`flex-1 py-4 text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                            activeTab === "phone"
                                ? "text-[var(--brand-primary)] border-b-2 border-[var(--brand-primary)]"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50 bg-white"
                        }`}
                        type="button"
                    >
                        <Phone className="w-4 h-4" />
                        Phone Number
                    </button>
                    <button
                        onClick={() => { setActiveTab("email"); setError(null); setSuccess(null); }}
                        className={`flex-1 py-4 text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                            activeTab === "email"
                                ? "text-[var(--brand-primary)] border-b-2 border-[var(--brand-primary)]"
                                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50 bg-white"
                        }`}
                        type="button"
                    >
                        <Mail className="w-4 h-4" />
                        Email
                    </button>
                </div>

                <div className="p-8">
                    {/* Phone Tab */}
                    {activeTab === "phone" && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <form onSubmit={handlePhoneLogin} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-semibold text-[var(--brand-dark)] mb-2">
                                        Mobile Number
                                    </label>
                                    <div className="flex items-center w-full bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-[var(--brand-primary)] focus-within:bg-white transition-all overflow-hidden">
                                        <div className="pl-4 pr-3 py-3 flex items-center justify-center text-gray-500 font-medium border-r border-gray-100 bg-gray-50/50">
                                            +91
                                        </div>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                                            className="block flex-1 w-full px-3 py-3 bg-transparent text-[var(--brand-dark)] font-medium focus:outline-none placeholder-gray-400"
                                            placeholder="98765 43210"
                                            required
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    disabled={loading || phone.length !== 10}
                                    className="w-full flex items-center justify-center py-3.5 px-4 bg-[var(--brand-primary)] text-white rounded-xl font-bold hover:bg-[var(--brand-primary-dark)] focus:outline-none focus:ring-4 focus:ring-[var(--brand-primary)]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        "Continue"
                                    )}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Email Tab */}
                    {activeTab === "email" && (
                        <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                            {/* Inner Email Tabs: Magic Link vs Password */}
                            <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                                <button
                                    onClick={() => { setEmailMode("magic"); setError(null); }}
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-all ${
                                        emailMode === "magic"
                                            ? "bg-white text-[var(--brand-dark)] shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                    type="button"
                                >
                                    Magic Link
                                </button>
                                <button
                                    onClick={() => { setEmailMode("password"); setError(null); }}
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                                        emailMode === "password"
                                            ? "bg-white text-[var(--brand-dark)] shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                    }`}
                                    type="button"
                                >
                                    <Lock size={14} /> Password
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="you@email.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                                        required
                                    />
                                </div>

                                {emailMode === "password" && (
                                    <div className="animate-in fade-in slide-in-from-top-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                                            required
                                        />
                                    </div>
                                )}

                                <button
                                    onClick={emailMode === "magic" ? handleMagicLink : handleEmailPasswordLogin}
                                    disabled={loading || !email || (emailMode === "password" && !password)}
                                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-[var(--brand-primary)] text-white font-bold rounded-xl hover:bg-[var(--brand-primary-dark)] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-sm"
                                >
                                    {loading ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : emailMode === "magic" ? (
                                        <>
                                            <Sparkles size={18} /> Send Magic Link
                                        </>
                                    ) : (
                                        "Login"
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Messages */}
                    {error && (
                        <div className="mt-5 p-3 rounded-lg bg-red-50 text-red-600 text-sm font-medium border border-red-100 flex items-start gap-2">
                            <span className="shrink-0">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="mt-5 p-3 rounded-lg bg-green-50 text-[var(--brand-primary-dark)] text-sm font-medium border border-green-100 flex items-start gap-2 animate-in fade-in slide-in-from-bottom-2">
                            <CheckCircle className="w-5 h-5 shrink-0 text-[var(--brand-primary)]" />
                            <span>{success}</span>
                        </div>
                    )}
                </div>

                <div className="p-4 bg-gray-50 text-center border-t border-gray-100">
                    <p className="text-xs text-gray-400">
                        By continuing, you agree to our{" "}
                        <Link href="/terms" className="text-[var(--brand-primary)] hover:underline">
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="/privacy" className="text-[var(--brand-primary)] hover:underline">
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </div>
            </motion.div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col pt-[104px]">
            <Navbar />
            <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "url('/pattern.svg')", backgroundSize: "400px" }} />
            <Suspense fallback={
                <div className="flex-1 flex justify-center items-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[var(--brand-primary)]" />
                </div>
            }>
                <LoginContent />
            </Suspense>
            <Footer />
        </div>
    );
}

