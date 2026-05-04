"use client";

import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCartStore } from "@/lib/store/cart";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Script from "next/script";

export default function CheckoutPage() {
    const router = useRouter();
    const supabase = createClient();
    const { items, getSubtotal, clearCart } = useCartStore();
    
    const [addresses, setAddresses] = useState<any[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [orderType, setOrderType] = useState<"delivery" | "pickup">("delivery");
    const [paymentMethod, setPaymentMethod] = useState("cod");
    
    const [isAddingAddress, setIsAddingAddress] = useState(false);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [error, setError] = useState("");

    // Promo code state
    const [promoCode, setPromoCode] = useState("");
    const [promoDiscount, setPromoDiscount] = useState(0);
    const [promoError, setPromoError] = useState("");
    const [promoApplied, setPromoApplied] = useState("");
    const [checkingPromo, setCheckingPromo] = useState(false);

    const [newAddress, setNewAddress] = useState({
        label: "Home",
        house_no: "",
        locality: "",
        city: "Kathua",
        pincode: "184101",
    });

    const subtotal = getSubtotal();
    // Calculate delivery fee exactly as in API
    const deliveryFee = orderType === "delivery" && subtotal > 0 && subtotal < 200 ? 30 : 0;
    const total = subtotal + deliveryFee - promoDiscount;

    // Load addresses
    useEffect(() => {
        const fetchAddresses = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login?redirect=/checkout");
                return;
            }

            const { data, error } = await supabase
                .from("addresses")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false });

            if (data && data.length > 0) {
                setAddresses(data);
                setSelectedAddressId(data[0].id);
            }
            setLoadingAddresses(false);
        };
        fetchAddresses();
    }, [router, supabase]);

    const handleApplyPromo = async () => {
        if (!promoCode.trim()) return;
        setCheckingPromo(true);
        setPromoError("");
        setPromoDiscount(0);
        setPromoApplied("");

        const { data: offer } = await supabase
            .from("offers")
            .select("id, title, promo_code, discount_amount, discount_percent, is_active, expires_at")
            .ilike("promo_code", promoCode.trim())
            .eq("is_active", true)
            .single();

        if (!offer) {
            setPromoError("Invalid or expired promo code.");
        } else {
            const now = new Date();
            if (offer.expires_at && new Date(offer.expires_at) < now) {
                setPromoError("This promo code has expired.");
            } else {
                let disc = 0;
                if (offer.discount_amount) disc = Number(offer.discount_amount);
                else if (offer.discount_percent) disc = Math.round((subtotal * Number(offer.discount_percent)) / 100);
                disc = Math.min(disc, subtotal);
                setPromoDiscount(disc);
                setPromoApplied(promoCode.trim().toUpperCase());
            }
        }
        setCheckingPromo(false);
    };

    const handleAddAddress = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error: insertError } = await supabase
            .from("addresses")
            .insert({
                user_id: user.id,
                ...newAddress
            })
            .select()
            .single();

        if (insertError) {
            setError("Failed to add address");
            return;
        }

        setAddresses([data, ...addresses]);
        setSelectedAddressId(data.id);
        setIsAddingAddress(false);
        setNewAddress({ label: "Home", house_no: "", locality: "", city: "Kathua", pincode: "184101" });
    };

    const handlePlaceOrder = async () => {
        if (orderType === "delivery" && !selectedAddressId) {
            setError("Please select a delivery address");
            return;
        }

        if (items.length === 0) {
            setError("Your cart is empty");
            return;
        }

        setPlacingOrder(true);
        setError("");

        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items,
                    addressId: selectedAddressId,
                    orderType,
                    paymentMethod,
                    promoCode: promoApplied || undefined,
                    discountAmount: promoDiscount || 0,
                }),
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.error || "Failed to place order");
            }

            if (paymentMethod === "online" && result.razorpayOrderId) {
                const options = {
                    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "PLACEHOLDER_KEY_ID",
                    amount: result.amount,
                    currency: result.currency,
                    name: "Kathua Fresh",
                    description: "Order Payment",
                    order_id: result.razorpayOrderId,
                    handler: async function (response: any) {
                        try {
                            const verifyRes = await fetch("/api/orders/verify", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_signature: response.razorpay_signature,
                                    orderId: result.orderId
                                })
                            });
                            
                            const verifyData = await verifyRes.json();
                            
                            if (verifyRes.ok) {
                                clearCart();
                                router.push(`/order-confirmation/${result.orderId}`);
                            } else {
                                setError(verifyData.error || "Payment verification failed.");
                                setPlacingOrder(false);
                            }
                        } catch (verifyErr) {
                            setError("An error occurred during verification.");
                            setPlacingOrder(false);
                        }
                    },
                    theme: {
                        color: "#16A34A"
                    }
                };

                const rzp = new (window as any).Razorpay(options);
                rzp.on("payment.failed", function (response: any) {
                    setError("Payment failed: " + response.error.description);
                    setPlacingOrder(false);
                });
                rzp.open();
                return; // Wait for Razorpay modal
            }

            // Normal COD flow
            clearCart();
            router.push(`/order-confirmation/${result.orderId}`);
            
        } catch (err: any) {
            setError(err.message || "Something went wrong");
            setPlacingOrder(false);
        }
    };

    if (loadingAddresses) {
        return (
            <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col justify-center items-center">
                <div className="animate-pulse w-12 h-12 bg-[var(--brand-primary)] rounded-full"></div>
            </div>
        );
    }

    if (items.length === 0 && !placingOrder) {
        return (
            <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '160px' }}>
                <Navbar />
                <main className="flex-1 container-custom mt-8 mb-12 flex justify-center items-center">
                    <div className="text-center">
                        <div className="text-6xl mb-4">🛒</div>
                        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
                        <button onClick={() => router.push("/menu")} className="btn-primary">Go to Menu</button>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '120px' }}>
            <Script id="razorpay-checkout-js" src="https://checkout.razorpay.com/v1/checkout.js" />
            <Navbar />
            
            <main className="flex-1 container-custom mt-8 pb-12 overflow-x-hidden">
                <h1 className="section-title text-3xl sm:text-4xl mb-10 text-left pl-2">
                    Secure <span className="text-gradient-green">Checkout</span>
                </h1>

                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                    {/* Left Column: Flow */}
                    <div className="flex-1 flex flex-col gap-8 lg:gap-10">
                        
                        {/* Step 1: Order Type */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-6 flex items-center gap-3">
                                <span className="bg-[var(--brand-light-green)] text-[var(--brand-primary)] w-8 h-8 rounded-full flex justify-center items-center text-sm font-bold shadow-sm">1</span>
                                Order Type
                            </h2>
                            <div className="flex flex-col sm:flex-row gap-5">
                                <label className={`flex-1 border-2 rounded-2xl p-6 cursor-pointer transition-all ${orderType === 'delivery' ? 'border-[var(--brand-primary)] bg-[var(--brand-light-green)] shadow-md transform scale-[1.02]' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                    <div className="flex items-start gap-4">
                                        <input type="radio" value="delivery" checked={orderType === "delivery"} onChange={() => setOrderType("delivery")} className="mt-1.5 w-4 h-4 text-[var(--brand-primary)]" />
                                        <div>
                                            <div className="font-bold text-lg mb-2">🚚 Delivery</div>
                                            <div className="text-sm text-[var(--brand-gray)] leading-relaxed">Get it delivered hot and fresh to your doorstep</div>
                                        </div>
                                    </div>
                                </label>
                                <label className={`flex-1 border-2 rounded-2xl p-6 cursor-pointer transition-all ${orderType === 'pickup' ? 'border-[var(--brand-primary)] bg-[var(--brand-light-green)] shadow-md transform scale-[1.02]' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                    <div className="flex items-start gap-4">
                                        <input type="radio" value="pickup" checked={orderType === "pickup"} onChange={() => setOrderType("pickup")} className="mt-1.5 w-4 h-4 text-[var(--brand-primary)]" />
                                        <div>
                                            <div className="font-bold text-lg mb-2">🏪 Self Pickup</div>
                                            <div className="text-sm text-[var(--brand-gray)] leading-relaxed">Pick up your order directly from our Kathua store</div>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Step 2: Delivery Address (Only if Delivery) */}
                        {orderType === "delivery" && (
                            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                                <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-6 flex items-center gap-3">
                                    <span className="bg-[var(--brand-light-green)] text-[var(--brand-primary)] w-8 h-8 rounded-full flex justify-center items-center text-sm font-bold shadow-sm">2</span>
                                    Delivery Address
                                </h2>

                                {addresses.length > 0 && !isAddingAddress ? (
                                    <div className="flex flex-col gap-4">
                                        {addresses.map((addr) => (
                                            <label key={addr.id} className={`block border-2 rounded-2xl p-5 cursor-pointer transition-all ${selectedAddressId === addr.id ? 'border-[var(--brand-primary)] bg-[var(--brand-light-green)] shadow-sm' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                                <div className="flex items-start gap-4">
                                                    <input type="radio" name="address" checked={selectedAddressId === addr.id} onChange={() => setSelectedAddressId(addr.id)} className="mt-1.5 w-4 h-4 text-[var(--brand-primary)]" />
                                                    <div className="flex-1">
                                                        <span className="inline-block bg-white border border-gray-200 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 text-gray-600 shadow-sm">{addr.label || "Home"}</span>
                                                        <p className="font-semibold text-lg text-[var(--brand-dark)] mb-1">
                                                            {addr.house_no}, {addr.locality}
                                                        </p>
                                                        <p className="text-sm text-[var(--brand-gray)]">
                                                            {addr.city}, J&K - {addr.pincode}
                                                        </p>
                                                    </div>
                                                </div>
                                            </label>
                                        ))}
                                        <button onClick={() => setIsAddingAddress(true)} className="text-[var(--brand-primary)] font-bold text-sm hover:underline mt-4 inline-flex items-center gap-1 p-2 bg-green-50 rounded-xl w-max transition-colors hover:bg-green-100">
                                            + Add New Address
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleAddAddress} className="flex flex-col gap-5 bg-gray-50 p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-inner">
                                        <h3 className="font-bold text-lg text-[var(--brand-dark)] border-b border-gray-200 pb-3 mb-2">Add New Location</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-[var(--brand-gray)] uppercase tracking-wider">Label (e.g. Home/Work)</label>
                                                <input type="text" required value={newAddress.label} onChange={e => setNewAddress({...newAddress, label: e.target.value})} className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-light-green)] transition-all bg-white shadow-sm" />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <label className="text-xs font-bold text-[var(--brand-gray)] uppercase tracking-wider">House / Flat No.</label>
                                                <input type="text" required value={newAddress.house_no} onChange={e => setNewAddress({...newAddress, house_no: e.target.value})} className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-light-green)] transition-all bg-white shadow-sm" />
                                            </div>
                                            <div className="sm:col-span-2 flex flex-col gap-2">
                                                <label className="text-xs font-bold text-[var(--brand-gray)] uppercase tracking-wider">Locality / Landmark</label>
                                                <input type="text" required value={newAddress.locality} onChange={e => setNewAddress({...newAddress, locality: e.target.value})} className="w-full p-3.5 rounded-xl border border-gray-200 focus:outline-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-light-green)] transition-all bg-white shadow-sm" />
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 pt-4 mt-2 border-t border-gray-200/60">
                                            <button type="submit" className="btn-green py-3.5 px-8 rounded-xl text-base shadow-sm">Save Address</button>
                                            {addresses.length > 0 && (
                                                <button type="button" onClick={() => setIsAddingAddress(false)} className="text-gray-500 font-bold px-4 py-3 hover:bg-gray-200 rounded-xl transition-colors">Cancel</button>
                                            )}
                                        </div>
                                    </form>
                                )}
                            </div>
                        )}

                        {/* Step 3: Payment */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-[var(--brand-dark)] mb-6 flex items-center gap-3">
                                <span className="bg-[var(--brand-light-green)] text-[var(--brand-primary)] w-8 h-8 rounded-full flex justify-center items-center text-sm font-bold shadow-sm">{orderType === 'delivery' ? '3' : '2'}</span>
                                Payment Method
                            </h2>
                            <div className="flex flex-col gap-4">
                                <label className={`block border-2 rounded-2xl p-6 cursor-pointer transition-all ${paymentMethod === 'online' ? 'border-[var(--brand-primary)] bg-[var(--brand-light-green)] shadow-md transform scale-[1.02]' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                    <div className="flex items-start gap-4">
                                        <input type="radio" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')} className="mt-1.5 w-4 h-4 text-[var(--brand-primary)]" />
                                        <div className="flex-1">
                                            <div className="font-bold text-lg mb-1 flex items-center gap-2">💳 Online Payment (UPI & Cards) <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded uppercase tracking-wider">Recommended</span></div>
                                            <p className="text-sm text-[var(--brand-gray)] leading-relaxed">Pay securely via Razorpay using UPI (GPay, PhonePe), Credit/Debit Cards, or Netbanking.</p>
                                        </div>
                                    </div>
                                </label>
                                <label className={`block border-2 rounded-2xl p-6 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[var(--brand-primary)] bg-[var(--brand-light-green)] shadow-md transform scale-[1.02]' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                    <div className="flex items-start gap-4">
                                        <input type="radio" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="mt-1.5 w-4 h-4 text-[var(--brand-primary)]" />
                                        <div className="flex-1">
                                            <div className="font-bold text-lg mb-1 flex items-center gap-2">💵 Cash on Delivery (COD)</div>
                                            <p className="text-sm text-[var(--brand-gray)] leading-relaxed">Pay via Cash, UPI, or Card when you receive your fresh order.</p>
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Order Summary */}
                    <div className="w-full lg:w-96">
                        <div className="bg-white rounded-[2rem] p-6 lg:p-8 shadow-xl shadow-[var(--brand-light-green)]/40 border border-[var(--brand-primary)]/20 sticky top-32">
                            <h3 className="text-xl font-bold text-[var(--brand-dark)] border-b-2 border-dashed border-gray-100 pb-5 mb-6">
                                Order Summary
                            </h3>

                            <div className="flex flex-col gap-5 mb-8">
                                {items.map(item => (
                                    <div key={item.id} className="flex justify-between items-start text-sm border-b-2 border-dotted border-gray-100 pb-5">
                                        <div className="flex-1 pr-6">
                                            <div className="font-bold text-base text-[var(--brand-dark)] mb-1 leading-tight break-words">{item.name}</div>
                                            <div className="text-[var(--brand-gray)] font-medium bg-gray-50 px-2 py-1 rounded inline-block whitespace-nowrap">Qty: {item.quantity} × <span className="text-black">₹{item.price}</span></div>
                                        </div>
                                        <div className="font-extrabold text-base pt-1 text-[var(--brand-dark)] text-right whitespace-nowrap pl-2">₹{item.price * item.quantity}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex flex-col gap-4 mb-8 bg-gray-50 p-5 rounded-2xl">
                                <div className="flex justify-between text-[var(--brand-gray)] font-medium">
                                    <span>Item Total</span>
                                    <span className="font-bold text-[var(--brand-dark)]">₹{subtotal}</span>
                                </div>
                                {orderType === "delivery" && (
                                    <div className="flex justify-between font-medium">
                                        <span className="text-[var(--brand-gray)]">Delivery Fee</span>
                                        <span className="font-bold text-[var(--brand-success)] bg-[var(--brand-light-green)] px-3 py-1 rounded-full text-sm flex items-center justify-center">
                                            {deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Promo Code */}
                            <div className="mb-6">
                                {promoApplied ? (
                                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                                        <div>
                                            <p className="text-xs text-green-600 font-bold uppercase tracking-wider">Promo Applied 🎉</p>
                                            <p className="font-bold text-green-800">{promoApplied} &mdash; ₹{promoDiscount} off</p>
                                        </div>
                                        <button
                                            onClick={() => { setPromoApplied(""); setPromoDiscount(0); setPromoCode(""); }}
                                            className="text-xs text-red-500 hover:text-red-700 font-semibold"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder="Enter promo code"
                                            value={promoCode}
                                            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                            onKeyDown={(e) => { if (e.key === "Enter") handleApplyPromo(); }}
                                            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-green-500"
                                        />
                                        <button
                                            onClick={handleApplyPromo}
                                            disabled={checkingPromo}
                                            className="px-4 py-2.5 bg-green-600 text-white text-sm font-bold rounded-xl hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {checkingPromo ? "…" : "Apply"}
                                        </button>
                                    </div>
                                )}
                                {promoError && <p className="text-red-500 text-xs mt-1.5 font-medium">{promoError}</p>}
                            </div>

                            <div className="border-t-2 border-dashed border-gray-200 pt-6 mb-8">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <span className="text-gray-500 font-bold block mb-1 uppercase tracking-wider text-xs">Grand Total</span>
                                        <span className="text-xl font-extrabold text-[var(--brand-dark)]">To Pay</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-4xl font-black text-[var(--brand-primary)] tracking-tight">
                                            ₹{Math.max(0, total)}
                                        </span>
                                        {promoDiscount > 0 && (
                                            <p className="text-xs text-green-600 font-semibold">Saved ₹{promoDiscount}!</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            {error && (
                                <div className="bg-red-50 text-red-600 font-medium py-3 px-4 rounded-xl mb-6 text-center border border-red-200 shadow-sm animate-pulse">
                                    {error}
                                </div>
                            )}

                            <button 
                                onClick={handlePlaceOrder}
                                disabled={placingOrder}
                                className={`btn-primary w-full text-xl py-5 block text-center rounded-2xl font-bold uppercase tracking-wide flex items-center justify-center gap-3 ${placingOrder ? 'opacity-70 cursor-wait bg-gray-400' : 'shadow-[0_8px_30px_rgb(22,163,74,0.3)] hover:shadow-[0_12px_40px_rgb(22,163,74,0.4)] hover:-translate-y-1'}`}
                            >
                                {placingOrder ? (
                                    <>
                                        <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Processing...
                                    </>
                                ) : 'Place Order'}
                            </button>

                        </div>
                    </div>
                </div>
            </main>

            {/* Extremely robust spacer block to guarantee gap before footer */}
            <div className="h-16 md:h-32 w-full bg-[var(--brand-bg)]"></div>

            <Footer />
        </div>
    );
}

