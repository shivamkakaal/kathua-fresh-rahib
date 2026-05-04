import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default async function OrderConfirmationPage({ params }: { params: { id: string } }) {
    const supabase = await createClient();
    
    // Fetch the order and items
    const { data: order, error } = await supabase
        .from("orders")
        .select(`
            *,
            order_items (*)
        `)
        .eq("id", params.id)
        .single();

    if (error || !order) {
        return notFound();
    }

    const { data: { user } } = await supabase.auth.getUser();
    
    // Simple authorization check
    if (!user || user.id !== order.user_id) {
        return notFound();
    }

    // Format the date
    const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const whatsappMessage = encodeURIComponent(
        `Hi Kathua Fresh, I want an update on my order.\nOrder No: ${order.order_number}\nTotal: ₹${order.total_amount}`
    );
    const whatsappUrl = `https://wa.me/919876543210?text=${whatsappMessage}`; // Replace with actual business number

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '120px' }}>
            <Navbar />
            
            <main className="flex-1 container-custom mt-8 mb-12">
                <div className="max-w-3xl mx-auto">
                    
                    <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 text-center mb-8">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
                            ✓
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--brand-dark)] mb-4">
                            Order Confirmed!
                        </h1>
                        <p className="text-lg text-[var(--brand-gray)] mb-2">
                            Thank you for choosing Kathua Fresh.
                        </p>
                        <p className="text-[var(--brand-gray)]">
                            Your order <strong>{order.order_number}</strong> has been successfully placed.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 mb-8">
                        <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-100">
                            <div>
                                <h2 className="text-xl font-bold text-[var(--brand-dark)]">Order Summary</h2>
                                <p className="text-sm text-[var(--brand-gray)] mt-1">{orderDate}</p>
                            </div>
                            <div className="text-right">
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold capitalize ${
                                    order.status === 'placed' ? 'bg-blue-100 text-blue-700' :
                                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-4 mb-6 pb-6 border-b border-gray-100">
                            {order.order_items?.map((item: any) => (
                                <div key={item.id} className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center text-xl border border-gray-100">
                                           {item.product_image ? <img src={item.product_image} alt="" className="w-full h-full object-cover rounded-lg" /> : '🍎'}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-[var(--brand-dark)]">{item.product_name}</p>
                                            <p className="text-sm text-[var(--brand-gray)]">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <div className="font-bold text-[var(--brand-dark)]">
                                        ₹{item.total_price}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-2 mb-6 pb-6 border-b border-gray-100">
                            <div className="flex justify-between text-[var(--brand-gray)]">
                                <span>Subtotal</span>
                                <span>₹{order.subtotal}</span>
                            </div>
                            <div className="flex justify-between text-[var(--brand-gray)]">
                                <span>Delivery Fee</span>
                                <span>{order.delivery_charge === 0 ? "Free" : `₹${order.delivery_charge}`}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg text-[var(--brand-dark)] mt-2 pt-2 border-t border-gray-50">
                                <span>Total Paid ({order.payment_method.toUpperCase()})</span>
                                <span className="text-[var(--brand-primary)]">₹{order.total_amount}</span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <a 
                                href={whatsappUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex-1 btn-green bg-[#25D366] hover:bg-[#1DA851] justify-center text-lg py-3"
                            >
                                Track on WhatsApp
                            </a>
                            <Link href="/menu" className="flex-1 btn-secondary text-[var(--brand-primary)] border-[var(--brand-primary)] hover:bg-green-50 justify-center text-lg py-3">
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                    
                </div>
            </main>

            <Footer />
        </div>
    );
}
