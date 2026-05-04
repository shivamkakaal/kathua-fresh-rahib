/**
 * lib/store.ts
 *
 * Unified barrel export for all Zustand stores.
 * Import individual hooks from here instead of their file paths.
 *
 * Also exposes a lightweight `logout()` helper that clears all stores —
 * useful when called from auth-helpers without triggering a full component re-render.
 */

"use client";

export { useCartStore } from "@/lib/store/cart";
export type { CartItem } from "@/lib/store/cart";

export { useWishlistStore } from "@/lib/store/wishlist";

/**
 * Imperatively clears all stores (no React hooks needed).
 * Safe to call outside of components.
 */
export function logoutAllStores() {
  const { useCartStore } = require("@/lib/store/cart");
  const { useWishlistStore } = require("@/lib/store/wishlist");

  useCartStore.getState().clearCart();
  useWishlistStore.getState().clearWishlist();
}
