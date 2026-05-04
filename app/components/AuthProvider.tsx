"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/lib/store/cart";
import { useWishlistStore } from "@/lib/store/wishlist";
import { performLogout } from "@/lib/auth-helpers";
import type { Tables } from "@/lib/supabase/types";

interface AuthContextType {
  user: Tables<"users"> | null;
  session: any;
  isLoading: boolean;
  isAdmin: boolean;
  isBanned: boolean;
  signOut: () => void;
  syncInProgress: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Tables<"users"> | null>(null);
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [syncInProgress, setSyncInProgress] = useState(false);
  
  const supabase = createClient();
  const cartStore = useCartStore();
  const wishlistStore = useWishlistStore();

  // Sync guest cart to database when user logs in
  const syncCartToDb = async (userId: string) => {
    const localItems = cartStore.items;
    if (localItems.length === 0) return;

    setSyncInProgress(true);
    try {
      // Get existing cart items from database
      const { data: existingItems } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", userId);

      // Merge local items with database items
      for (const localItem of localItems) {
        const existingItem = existingItems?.find(
          (item) => item.product_id === localItem.id
        );

        if (existingItem) {
          // Update quantity if item exists
          await supabase
            .from("cart_items")
            .update({
              quantity: existingItem.quantity + localItem.quantity,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existingItem.id);
        } else {
          // Insert new item
          await supabase.from("cart_items").insert({
            user_id: userId,
            product_id: localItem.id,
            product_name: localItem.name,
            product_slug: localItem.slug,
            product_price: localItem.price,
            product_mrp: localItem.mrp,
            product_image: localItem.image,
            quantity: localItem.quantity,
          });
        }
      }

      // Fetch merged cart from database and update local store
      const { data: mergedCart } = await supabase
        .from("cart_items")
        .select("*")
        .eq("user_id", userId);

      if (mergedCart) {
        cartStore.clearCart();
        for (const item of mergedCart) {
          cartStore.addItem({
            id: item.product_id,
            name: item.product_name,
            slug: item.product_slug,
            price: item.product_price,
            mrp: item.product_mrp,
            image: item.product_image,
          });
          // Update quantity to match database
          cartStore.updateQuantity(item.product_id, item.quantity);
        }
      }
    } catch (error) {
      console.error("Cart sync error:", error);
    } finally {
      setSyncInProgress(false);
    }
  };

  // Sync wishlist from database
  const syncWishlistFromDb = async (userId: string) => {
    try {
      const { data: wishlistItems } = await supabase
        .from("wishlist_items")
        .select("product_id")
        .eq("user_id", userId);

      if (wishlistItems) {
        wishlistStore.setItems(wishlistItems.map((item) => item.product_id));
      }
    } catch (error) {
      console.error("Wishlist sync error:", error);
    }
  };

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      
      if (session?.user) {
        await fetchUserData(session.user.id);
      } else {
        setIsLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        
        if (event === "SIGNED_IN" && session?.user) {
          await fetchUserData(session.user.id);
          // Sync data on sign in
          await syncCartToDb(session.user.id);
          await syncWishlistFromDb(session.user.id);
        } else if (event === "SIGNED_OUT") {
          setUser(null);
          setIsAdmin(false);
          setIsBanned(false);
          // Clear wishlist on sign out
          wishlistStore.clearWishlist();
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserData = async (userId: string) => {
    try {
      // Fetch user data from users table
      const { data: userData, error: userError } = await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

      if (userError || !userData) {
        setIsLoading(false);
        return;
      }

      setUser(userData);

      // Check if user is banned (is_active = false)
      setIsBanned(userData.is_active === false);

      // Check admin role
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .single();

      setIsAdmin(roleData?.role === "admin");
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = () => {
    // Delegate to the robust logout helper:
    // clears localStorage → Zustand → fire-and-forget signOut → hard redirect
    performLogout("/");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAdmin,
        isBanned,
        signOut,
        syncInProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
