import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
            return NextResponse.json({ error: "Missing required payment fields" }, { status: 400 });
        }

        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Verify Signature
        const secret = process.env.RAZORPAY_KEY_SECRET || "PLACEHOLDER_KEY_SECRET";
        const generatedSignature = crypto
            .createHmac("sha256", secret)
            .update(razorpay_order_id + "|" + razorpay_payment_id)
            .digest("hex");

        if (generatedSignature !== razorpay_signature) {
            console.error("Payment verification failed. Invalid signature.");
            return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
        }

        // Signature is valid, update Supabase order
        const { error: updateError } = await supabase
            .from("orders")
            .update({
                status: "placed",
                payment_status: "paid",
                razorpay_payment_id: razorpay_payment_id,
            })
            .eq("id", orderId)
            .eq("user_id", user.id); // Security: ensure this user owns the order

        if (updateError) {
            console.error("Error updating order status:", updateError);
            return NextResponse.json({ error: "Payment successful but failed to update order status." }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: "Payment verified successfully" });
        
    } catch (error: any) {
        console.error("Payment verification error:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
