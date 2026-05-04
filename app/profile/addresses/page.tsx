"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AddressesPage() {
    const supabase = createClient();
    const router = useRouter();
    const [addresses, setAddresses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAddresses = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login?redirect=/profile/addresses");
                return;
            }

            const { data, error } = await supabase
                .from("addresses")
                .select("*")
                .order("created_at", { ascending: false });

            if (data) setAddresses(data);
            setLoading(false);
        };
        fetchAddresses();
    }, [supabase, router]);

    const deleteAddress = async (id: string) => {
        if (!confirm("Are you sure you want to delete this address?")) return;

        const { error } = await supabase
            .from("addresses")
            .delete()
            .eq("id", id);

        if (!error) {
            setAddresses(addresses.filter(a => a.id !== id));
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--brand-bg)] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--brand-primary)]"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '120px' }}>
            <Navbar />
            
            <main className="flex-1 container-custom mt-8 mb-12">
                <div className="max-w-2xl mx-auto">
                    <div className="mb-8 flex items-center gap-4">
                        <Link href="/profile" className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
                            ←
                        </Link>
                        <h1 className="text-3xl font-bold text-[var(--brand-dark)]">My Addresses</h1>
                    </div>

                    <div className="space-y-4">
                        {addresses.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
                                <div className="text-6xl mb-4">📍</div>
                                <h3 className="text-xl font-bold text-[var(--brand-dark)] mb-2">No addresses saved</h3>
                                <p className="text-[var(--brand-gray)] mb-6">You can add addresses during the checkout process.</p>
                                <Link href="/menu" className="btn-primary">Go to Menu</Link>
                            </div>
                        ) : (
                            addresses.map((addr) => (
                                <div key={addr.id} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex justify-between items-start">
                                    <div>
                                        <span className="inline-block bg-[var(--brand-light-green)] text-[var(--brand-primary)] text-xs font-bold px-2 py-0.5 rounded uppercase mb-2">
                                            {addr.label || "Address"}
                                        </span>
                                        <p className="font-semibold text-[var(--brand-dark)] text-lg">
                                            {addr.house_no}, {addr.locality}
                                        </p>
                                        <p className="text-[var(--brand-gray)]">
                                            {addr.landmark ? `${addr.landmark}, ` : ""}{addr.city}, J&K - {addr.pincode}
                                        </p>
                                    </div>
                                    <button 
                                        onClick={() => deleteAddress(addr.id)}
                                        className="text-red-400 hover:text-red-600 transition-colors p-2"
                                        title="Delete Address"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                        </svg>
                                    </button>
                                </div>
                            ))
                        )}
                    </div>

                    <p className="mt-8 text-center text-[var(--brand-gray)] text-sm">
                        New addresses can be added during the <Link href="/cart" className="text-[var(--brand-primary)] font-bold">Checkout</Link> process.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}
