import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function createAdmin() {
  const email = "admin@kathuafresh.com";
  const password = "AdminPassword2026!";

  console.log("Creating admin user...");

  // 1. Create in auth.users
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: "Admin User", login_method: "email" },
  });

  if (authError) {
    if (authError.message.includes("already registered")) {
      console.log("Admin auth user already exists.");
    } else {
      console.error("Error creating auth user:", authError);
      return;
    }
  }

  // Get user ID (either newly created or find existing)
  let userId = authData?.user?.id;
  if (!userId) {
     const { data: existingAuth } = await supabaseAdmin.auth.admin.listUsers();
     const adminUser = existingAuth?.users.find(u => u.email === email);
     userId = adminUser?.id;
  }

  if (!userId) {
    console.error("Could not determine user ID");
    return;
  }

  console.log(`Admin user ID: ${userId}`);

  // 2. Create in public.users
  const { error: publicUserError } = await supabaseAdmin.from("users").upsert({
    id: userId,
    email: email,
    name: "Admin User",
    is_active: true
  });

  if (publicUserError) {
    console.error("Error inserting public user:", publicUserError);
  }

  // 3. Create in public.user_roles as admin
  const { error: roleError } = await supabaseAdmin.from("user_roles").upsert({
    user_id: userId,
    role: "admin",
  }, { onConflict: 'user_id' });

  if (roleError) {
    console.error("Error inserting admin role:", roleError);
  } else {
    console.log("✅ Admin user setup successfully!");
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
  }
}

createAdmin();
