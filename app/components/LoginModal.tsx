"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { X, Phone, Mail, Lock, Loader2, CheckCircle, Sparkles } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type LoginTab = "phone" | "email";
type EmailMode = "magic" | "password";

// Pseudo-email domain for phone auth (internal only)
const PHONE_EMAIL_DOMAIN = "@demo.local";
// Hardcoded default password for pseudo phone accounts
const PHONE_DEFAULT_PASSWORD = "demo-password-123";

export default function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<LoginTab>("phone");
  const [emailMode, setEmailMode] = useState<EmailMode>("magic");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Phone login state
  const [phone, setPhone] = useState("");

  // Email login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const supabase = createClient();
  const searchParams = useSearchParams();
  const router = useRouter();

  const validatePhone = (phone: string) => {
    return /^[0-9]{10}$/.test(phone);
  };

  /** After a successful login, redirect to returnUrl if present */
  const handlePostLoginRedirect = () => {
    const returnUrl = searchParams.get("returnUrl");
    if (returnUrl) {
      router.push(returnUrl);
    }
  };

  const handlePhoneLogin = async () => {
    if (!validatePhone(phone)) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      // 1. Call our custom API which uses the Admin client to instantly create/verify
      // the user, bypassing the "Confirm email" and rate limit issues entirely.
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to prepare account");
      }

      // 2. Now log the user into the local browser session using the established credentials
      const fakeEmail = `kf_${phone}@kathuafresh.app`;
      const password = `kf_${phone}_secure_2026`;

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: fakeEmail,
        password,
      });

      if (signInError) {
        throw new Error(signInError.message || "Failed to create local session");
      }

      setSuccess("Welcome to Kathua Fresh! 🎉");
      setTimeout(() => {
        setIsLoading(false); // Reset loading state
        onSuccess?.();
        handlePostLoginRedirect();
        onClose();
        resetState();
      }, 1500);
    } catch (err: any) {
      let errorMessage = err.message || "Login failed. Please try again.";
      if (err.name === 'AbortError') {
        errorMessage = "Request timed out. Please try again or refresh the page.";
      }
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  // ─── Magic Link Login ──────────────────────────────────────────────────────
  const handleMagicLink = async () => {
    if (!email) {
      setError("Please enter your email address");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo:
            typeof window !== "undefined" ? window.location.origin : undefined,
          shouldCreateUser: true,
        },
      });

      if (otpError) throw otpError;

      setSuccess(`Magic link sent to ${email}! Check your inbox.`);
    } catch (err: any) {
      setError(err.message || "Could not send magic link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Email + Password Login ────────────────────────────────────────────────
  const handleEmailPasswordLogin = async () => {
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;

      setSuccess("Welcome back! 👋");
      setTimeout(() => {
        onSuccess?.();
        handlePostLoginRedirect();
        onClose();
        resetState();
      }, 1500);
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  const resetState = () => {
    setPhone("");
    setEmail("");
    setPassword("");
    setError(null);
    setSuccess(null);
    setActiveTab("phone");
    setEmailMode("magic");
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              {/* Header */}
              <div className="bg-[var(--brand-primary)] p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Welcome Back</h2>
                    <p className="text-white/80 text-sm mt-1">
                      Login to your Kathua Fresh account
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              {/* Main Tabs — Phone / Email */}
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => { setActiveTab("phone"); setError(null); setSuccess(null); }}
                  className={`flex-1 py-4 text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                    activeTab === "phone"
                      ? "text-[var(--brand-primary)] border-b-2 border-[var(--brand-primary)]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  Phone Number
                </button>
                <button
                  onClick={() => { setActiveTab("email"); setError(null); setSuccess(null); }}
                  className={`flex-1 py-4 text-sm font-medium transition-colors flex flex-col items-center gap-1 ${
                    activeTab === "email"
                      ? "text-[var(--brand-primary)] border-b-2 border-[var(--brand-primary)]"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  Email
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Error/Success Messages */}
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm">
                    {error}
                  </div>
                )}
                {success && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-lg text-green-600 text-sm flex items-center gap-2">
                    <CheckCircle size={16} />
                    {success}
                  </div>
                )}

                {/* ── Phone Tab ─────────────────────── */}
                {activeTab === "phone" && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Enter your phone number to login
                      </label>
                      <div className="flex items-center w-full border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-[var(--brand-primary)] focus-within:border-transparent transition-all overflow-hidden bg-white">
                        <div className="pl-4 pr-3 py-3 flex items-center justify-center text-gray-500 font-medium border-r border-gray-100 bg-gray-50/50">
                          +91
                        </div>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) =>
                            setPhone(e.target.value.replace(/\D/g, ""))
                          }
                          maxLength={10}
                          placeholder="7001234567"
                          onKeyDown={(e) =>
                            e.key === "Enter" && handlePhoneLogin()
                          }
                          className="block flex-1 w-full px-3 py-3 bg-transparent text-[var(--brand-dark)] font-medium focus:outline-none placeholder-gray-400"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        Your phone number is your login ID. No password needed!
                      </p>
                    </div>

                    <button
                      onClick={handlePhoneLogin}
                      disabled={isLoading || phone.length !== 10}
                      className="w-full py-3 bg-[var(--brand-primary)] text-white rounded-xl font-semibold hover:bg-[var(--brand-primary-dark)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        "Login / Register"
                      )}
                    </button>
                  </div>
                )}

                {/* ── Email Tab ─────────────────────── */}
                {activeTab === "email" && (
                  <div className="space-y-4">
                    {/* Email sub-mode toggle */}
                    <div className="flex rounded-xl overflow-hidden border border-gray-200">
                      <button
                        onClick={() => { setEmailMode("magic"); setError(null); setSuccess(null); }}
                        className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          emailMode === "magic"
                            ? "bg-[var(--brand-primary)] text-white"
                            : "bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Magic Link
                      </button>
                      <button
                        onClick={() => { setEmailMode("password"); setError(null); setSuccess(null); }}
                        className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                          emailMode === "password"
                            ? "bg-[var(--brand-primary)] text-white"
                            : "bg-white text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Password
                      </button>
                    </div>

                    {/* Email input — shared between both modes */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            emailMode === "magic"
                              ? handleMagicLink()
                              : handleEmailPasswordLogin();
                          }
                        }}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* Password field — only in password mode */}
                    {emailMode === "password" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Password
                        </label>
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleEmailPasswordLogin()
                          }
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--brand-primary)] focus:border-transparent outline-none transition-all"
                        />
                      </div>
                    )}

                    {/* Magic Link description */}
                    {emailMode === "magic" && (
                      <p className="text-xs text-gray-500">
                        We&apos;ll send a secure login link to your inbox. No password needed!
                      </p>
                    )}

                    {/* Submit button */}
                    {emailMode === "magic" ? (
                      <button
                        onClick={handleMagicLink}
                        disabled={isLoading || !email}
                        className="w-full py-3 bg-[var(--brand-primary)] text-white rounded-xl font-semibold hover:bg-[var(--brand-primary-dark)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            Send Magic Link
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={handleEmailPasswordLogin}
                        disabled={isLoading || !email || !password}
                        className="w-full py-3 bg-[var(--brand-primary)] text-white rounded-xl font-semibold hover:bg-[var(--brand-primary-dark)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {isLoading ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          "Login"
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 pb-6">
                <p className="text-xs text-center text-gray-500">
                  By continuing, you agree to our Terms of Service and Privacy Policy
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
