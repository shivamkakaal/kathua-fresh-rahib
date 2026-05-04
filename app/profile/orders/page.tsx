import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import Link from "next/link";

export default async function OrdersPage() {
    const supabase = await createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        redirect("/login?redirect=/profile/orders");
    }

    const { data: orders, error } = await supabase
        .from("orders")
        .select(`
            *,
            order_items (count)
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    return (
        <div className="min-h-screen bg-[var(--brand-bg)] flex flex-col" style={{ paddingTop: '120px' }}>
            <Navbar />
            
            <main className="flex-1 container-custom mt-8 mb-12">
                <div className="max-w-3xl mx-auto">
                    <div className="mb-8 flex items-center gap-4">
                        <Link href="/profile" className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-colors">
                            ←
                        </Link>
                        <h1 className="text-3xl font-bold text-[var(--brand-dark)]">My Orders</h1>
                    </div>

                    {!orders || orders.length === 0 ? (
                        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
                            <div className="text-6xl mb-4">📦</div>
                            <h3 className="text-xl font-bold text-[var(--brand-dark)] mb-2">No orders yet</h3>
                            <p className="text-[var(--brand-gray)] mb-6">You haven&apos;t placed any orders with us yet.</p>
                            <Link href="/menu" className="btn-primary">Explore Menu</Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order: any) => (
                                <Link 
                                    key={order.id}
                                    href={`/order-confirmation/${order.id}`}
                                    className="block bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:border-[var(--brand-primary)]/50 transition-all"
                                >
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="font-bold text-[var(--brand-dark)]">{order.order_number}</span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    order.status === 'placed' ? 'bg-blue-100 text-blue-700' :
                                                    order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[var(--brand-gray)]">
                                                {new Date(order.created_at).toLocaleDateString('en-IN', {
                                                    day: 'numeric', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-lg text-[var(--brand-primary)]">₹{order.total_amount}</div>
                                            <p className="text-xs text-[var(--brand-gray)]">
                                                {order.order_items?.[0]?.count || 0} Items • {order.payment_method.toUpperCase()}
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
