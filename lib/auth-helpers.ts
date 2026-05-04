/**
 * lib/auth-helpers.ts
 *
 * Provides a single unified `performLogout()` function that:
 *  1. Clears all Supabase / app-specific localStorage keys
 *  2. Resets the Zustand cart & wishlist stores
 *  3. Fires supabase.auth.signOut() as "fire-and-forget" (non-blocking)
 *  4. Hard-redirects to "/" to flush any remaining in-memory state
 *
 * Never awaits signOut so a network hang never blocks the user.
 */

"use client";

import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";

/** Keys that should always be removed on logout */
const EXPLICIT_KEYS = ["kathua-fresh-auth"] as const;

function clearAuthLocalStorage() {
  if (typeof window === "undefined") return;

  try {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      // Remove explicit keys + anything that looks like a Supabase key
      if (
        EXPLICIT_KEYS.includes(key as (typeof EXPLICIT_KEYS)[number]) ||
        key.includes("supabase") ||
        key.includes("sb-")
      ) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (err) {
    // localStorage may be unavailable in some contexts — ignore silently
    console.warn("[auth-helpers] Could not clear localStorage:", err);
  }
}

function clearZustandStores() {
  try {
    useCartStore.getState().clearCart();
    useWishlistStore.getState().clearWishlist();
  } catch (err) {
    console.warn("[auth-helpers] Could not clear Zustand stores:", err);
  }
}

/**
 * Call this from anywhere (Navbar, Profile, Admin) to log the user out.
 *
 * @param redirectTo  Path to redirect after logout. Defaults to "/".
 */
export async function performLogout(redirectTo = "/") {
  // 1. Clear localStorage immediately — no waiting
  clearAuthLocalStorage();

  // 2. Reset Zustand stores — synchronous
  clearZustandStores();

  // 3. Fire-and-forget signOut (don't await — network hang must not block UI)
  const supabase = createClient();
  supabase.auth.signOut().catch((err) => {
    console.warn("[auth-helpers] signOut failed (non-blocking):", err);
  });

  // 4. Hard redirect — flushes all React state / in-memory caches
  if (typeof window !== "undefined") {
    window.location.href = redirectTo;
  }
}
