import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Phone, User, Calendar, CreditCard } from "lucide-react";
import OrderStatusDropdown from "../OrderStatusDropdown";

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createClient();

  // Validate Admin Access server-side
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: roleData } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (roleData?.role !== "admin") redirect("/");

  // Fetch the order with items and user details
  const { data: order, error } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (*),
      users ( name, phone, email ),
      addresses (*)
    `)
    .eq("id", params.id)
    .single();

  if (error || !order) {
    return notFound();
  }

  // If this is a delivery, try to match the address if we joined it
  // (Assuming addresses is an array from a join, we find the one matching delivery_address_id)
  const deliveryAddress = order.addresses?.find((a: any) => a.id === order.delivery_address_id);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/orders" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={24} className="text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[var(--brand-dark)]">Order #{order.order_number}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(order.created_at).toLocaleDateString('en-IN', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-600">Status:</span>
            <OrderStatusDropdown orderId={order.id} currentStatus={order.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Items */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="font-bold text-[var(--brand-dark)]">Order Items ({order.order_items?.length || 0})</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {order.order_items?.map((item: any) => (
                <div key={item.id} className="p-6 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center border border-gray-200 overflow-hidden shrink-0">
                        {item.product_image ? (
                            <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-2xl">📦</span>
                        )}
                    </div>
                    <div>
                      <p className="font-bold text-[var(--brand-dark)] text-lg">{item.product_name}</p>
                      <p className="text-gray-500 text-sm">₹{item.unit_price} × {item.quantity}</p>
                    </div>
                  </div>
                  <div className="font-bold text-[var(--brand-dark)] text-lg">
                    ₹{item.total_price}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-2">
                <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{order.subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>{order.delivery_charge === 0 ? "Free" : `₹${order.delivery_charge}`}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[var(--brand-dark)] pt-4 mt-2 border-t border-gray-200">
                    <span>Total Amount</span>
                    <span className="text-[var(--brand-primary)]">₹{order.total_amount}</span>
                </div>
            </div>
          </div>
        </div>

        {/* Right Column: Customer & Delivery Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="font-bold text-[var(--brand-dark)] text-sm uppercase tracking-wider text-gray-500">Customer Details</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-3">
                <User className="text-gray-400 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="font-bold text-[var(--brand-dark)]">{order.users?.name || 'Guest User'}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Phone className="text-gray-400 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-500">Phone</p>
                  <p className="font-medium text-[var(--brand-dark)]">{order.users?.phone || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="font-bold text-[var(--brand-dark)] text-sm uppercase tracking-wider text-gray-500">Fulfillment</h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-3">
                <CreditCard className="text-gray-400 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-500">Payment Method</p>
                  <p className="font-bold text-[var(--brand-dark)] uppercase">{order.payment_method}</p>
                  <p className={`text-xs mt-1 font-bold ${order.payment_status === 'paid' ? 'text-green-600' : 'text-orange-500'}`}>
                    {order.payment_status === 'paid' ? 'PAID' : 'PENDING'}
                  </p>
                </div>
              </div>

              <hr className="border-gray-100" />

              <div className="flex gap-3">
                <MapPin className="text-gray-400 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-500">Delivery Type</p>
                  <p className="font-bold text-[var(--brand-dark)] capitalize">{order.order_type}</p>
                  
                  {order.order_type === 'delivery' && deliveryAddress && (
                    <div className="mt-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <p className="font-bold text-[var(--brand-dark)] mb-1">{deliveryAddress.label}</p>
                      <p>{deliveryAddress.house_no}, {deliveryAddress.locality}</p>
                      <p>{deliveryAddress.city}, J&K - {deliveryAddress.pincode}</p>
                    </div>
                  )}
                  {order.order_type === 'delivery' && !deliveryAddress && (
                    <p className="text-sm text-red-500 mt-1">Address data unlinked or removed.</p>
                  )}
                  {order.order_type === 'pickup' && (
                    <p className="text-sm text-gray-500 mt-1">Customer will pick up from store.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
