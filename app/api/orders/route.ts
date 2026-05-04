import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import razorpay from "@/lib/razorpay";

export async function POST(request: Request) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { items, addressId, orderType, paymentMethod, deliveryFee, promoCode, discountAmount } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
        }

        if (orderType === "delivery" && !addressId) {
            return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
        }

        // Validate items and calculate total securely
        const productIds = items.map((item: any) => item.id);
        const { data: products, error: productsError } = await supabase
            .from("products")
            .select("id, price, name, images")
            .in("id", productIds);

        if (productsError || !products) {
            console.error("Error fetching products:", productsError);
            return NextResponse.json({ error: "Invalid products in cart" }, { status: 400 });
        }

        let calculatedSubtotal = 0;
        const validOrderItems = items.map((cartItem: any) => {
            const product = products.find((p) => p.id === cartItem.id);
            if (!product) {
                throw new Error(`Product not found: ${cartItem.name}`);
            }
            const unitPrice = parseFloat(product.price);
            const quantity = parseInt(cartItem.quantity, 10);
            const totalPrice = unitPrice * quantity;
            calculatedSubtotal += totalPrice;

            return {
                product_id: product.id,
                product_name: product.name,
                product_image: product.images?.[0] || null,
                quantity: quantity,
                unit_price: unitPrice,
                total_price: totalPrice,
            };
        });

        // Delivery fee logic match
        let calculatedDeliveryFee = 0;
        if (orderType === "delivery") {
            calculatedDeliveryFee = calculatedSubtotal > 0 && calculatedSubtotal < 200 ? 30 : 0;
        }
        let serverDiscountAmount = 0;
        let verifiedPromoCode = null;

        if (promoCode) {
            const { data: offer } = await supabase
                .from("offers")
                .select("discount_amount, discount_percent, expires_at")
                .ilike("promo_code", promoCode.trim())
                .eq("is_active", true)
                .single();

            if (offer) {
                const now = new Date();
                if (!offer.expires_at || new Date(offer.expires_at) >= now) {
                    if (offer.discount_amount) {
                        serverDiscountAmount = Number(offer.discount_amount);
                    } else if (offer.discount_percent) {
                        serverDiscountAmount = Math.round((calculatedSubtotal * Number(offer.discount_percent)) / 100);
                    }
                    serverDiscountAmount = Math.min(serverDiscountAmount, calculatedSubtotal);
                    verifiedPromoCode = promoCode.trim().toUpperCase();
                }
            }
        }
        
        const totalAmount = Math.max(0, calculatedSubtotal + calculatedDeliveryFee - serverDiscountAmount);

        // Generate a unique order number
        const orderNumber = `ORD-KF-${Math.floor(Date.now() / 1000).toString().substring(4)}${Math.floor(1000 + Math.random() * 9000)}`;

        // Insert Order
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .insert({
                order_number: orderNumber,
                user_id: user.id,
                status: paymentMethod === "online" ? "pending_payment" : "placed",
                order_type: orderType,
                delivery_address_id: orderType === "delivery" ? addressId : null,
                subtotal: calculatedSubtotal,
                delivery_charge: calculatedDeliveryFee,
                discount_amount: serverDiscountAmount,
                promo_code: verifiedPromoCode,
                total_amount: totalAmount,
                payment_method: paymentMethod || "cod",
                payment_status: "pending",
            })
            .select("id")
            .single();

        if (orderError) {
            console.error("Order insertion error:", orderError);
            return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
        }

        // Insert Order Items
        const orderItemsToInsert = validOrderItems.map((item: any) => ({
            ...item,
            order_id: order.id,
        }));

        const { error: itemsError } = await supabase
            .from("order_items")
            .insert(orderItemsToInsert);

        if (itemsError) {
            console.error("Order items insertion error:", itemsError);
            return NextResponse.json({ error: "Failed to save order items" }, { status: 500 });
        }

        // Handle Razorpay Online Payment
        if (paymentMethod === "online") {
            try {
                const rpOrder = await razorpay.orders.create({
                    amount: Math.round(totalAmount * 100), // amount in paise
                    currency: "INR",
                    receipt: order.id,
                });

                // Link razorpay_order_id to the supabase order
                await supabase
                    .from("orders")
                    .update({ razorpay_order_id: rpOrder.id })
                    .eq("id", order.id);

                return NextResponse.json({
                    success: true,
                    orderId: order.id,
                    orderNumber: orderNumber,
                    razorpayOrderId: rpOrder.id,
                    amount: rpOrder.amount,
                    currency: rpOrder.currency,
                });
            } catch (rpError) {
                console.error("Razorpay order creation failed:", rpError);
                return NextResponse.json({ error: "Failed to initiate payment gateway" }, { status: 500 });
            }
        }

        return NextResponse.json({
            success: true,
            orderId: order.id,
            orderNumber: orderNumber,
        });

    } catch (error: any) {
        console.error("Checkout error:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
