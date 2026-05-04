import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Admin client uses service_role key — bypasses email confirmation entirely
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(request: Request) {
  try {
    const { phone } = await request.json();

    if (!phone || !/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number" },
        { status: 400 }
      );
    }

    const fakeEmail = `kf_${phone}@kathuafresh.app`;
    const password = `kf_${phone}_secure_2026`;

    console.log(`[AUTH] Processing phone: ${phone}`);

    // ── Step 1: Try signing in (returning user) ──────────────────
    const { data: signInData, error: signInError } =
      await supabaseAdmin.auth.signInWithPassword({
        email: fakeEmail,
        password,
      });

    if (signInData?.user) {
      console.log(`[AUTH] Existing user signed in: ${signInData.user.id}`);
      return NextResponse.json({
        success: true,
        user: { id: signInData.user.id, phone },
        isNewUser: false,
      });
    }

    console.log(`[AUTH] Sign-in failed (${signInError?.message}), creating new user via admin API...`);

    // ── Step 2: Create user via admin API (no email sent, no rate limits) ──
    const { data: createData, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email: fakeEmail,
        password,
        email_confirm: true, // marks email as confirmed instantly — no email sent
        user_metadata: {
          phone,
          login_method: "phone",
        },
      });

    if (createError) {
      // If user already exists (race condition), try signing in again
      if (
        createError.message?.toLowerCase().includes("already registered") ||
        createError.message?.toLowerCase().includes("already exists")
      ) {
        const { data: retryData } = await supabaseAdmin.auth.signInWithPassword({
          email: fakeEmail,
          password,
        });
        if (retryData?.user) {
          return NextResponse.json({
            success: true,
            user: { id: retryData.user.id, phone },
            isNewUser: false,
          });
        }
      }

      console.error(`[AUTH] Admin createUser error:`, createError);
      return NextResponse.json(
        { error: "Could not create account. Please try again." },
        { status: 400 }
      );
    }

    const userId = createData.user.id;
    console.log(`[AUTH] New user created: ${userId}`);

    // ── Step 3: Sync to public tables ───────────────────────────
    try {
      const { data: existingUser } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("id", userId)
        .single();

      if (!existingUser) {
        await supabaseAdmin.from("users").insert({
          id: userId,
          phone: `+91${phone}`,
        });
      }

      const { data: existingRole } = await supabaseAdmin
        .from("user_roles")
        .select("id")
        .eq("user_id", userId)
        .single();

      if (!existingRole) {
        await supabaseAdmin.from("user_roles").insert({
          user_id: userId,
          role: "user",
        });
      }
    } catch (syncErr) {
      console.error(`[AUTH] Sync error (non-fatal):`, syncErr);
    }

    return NextResponse.json({
      success: true,
      user: { id: userId, phone },
      isNewUser: true,
    });
  } catch (error: any) {
    console.error("[AUTH] Unexpected error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
