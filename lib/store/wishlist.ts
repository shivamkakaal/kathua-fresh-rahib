"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createClient } from "@/lib/supabase/client";

interface WishlistState {
  items: string[]; // Array of product IDs
  setItems: (items: string[]) => void;
  addItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  toggleItem: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  syncToDatabase: (userId: string) => Promise<void>;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      setItems: (items) => set({ items }),

      addItem: (productId) => {
        const { items } = get();
        if (!items.includes(productId)) {
          set({ items: [...items, productId] });
        }
      },

      removeItem: (productId) => {
        const { items } = get();
        set({ items: items.filter((id) => id !== productId) });
      },

      toggleItem: (productId) => {
        const { items, addItem, removeItem } = get();
        if (items.includes(productId)) {
          removeItem(productId);
        } else {
          addItem(productId);
        }
      },

      isInWishlist: (productId) => {
        return get().items.includes(productId);
      },

      clearWishlist: () => set({ items: [] }),

      // Sync local wishlist to database
      syncToDatabase: async (userId: string) => {
        const { items } = get();
        if (items.length === 0) return;

        const supabase = createClient();

        try {
          // Get existing wishlist items from database
          const { data: existingItems } = await supabase
            .from("wishlist_items")
            .select("product_id")
            .eq("user_id", userId);

          const existingIds = existingItems?.map((item) => item.product_id) || [];

          // Add items that don't exist in database
          const itemsToAdd = items.filter((id) => !existingIds.includes(id));

          if (itemsToAdd.length > 0) {
            const inserts = itemsToAdd.map((productId) => ({
              user_id: userId,
              product_id: productId,
            }));

            await supabase.from("wishlist_items").insert(inserts);
          }
        } catch (error) {
          console.error("Wishlist sync error:", error);
        }
      },
    }),
    {
      name: "kathua-fresh-wishlist",
    }
  )
);
