"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ALL, FREE_SHIPPING_THRESHOLD } from "@/lib/products";

const CartContext = createContext(null);

const COUPONS = { BEMVINDA10: 0.1, FACILITA15: 0.15 };

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // { slug, qty }
  const [wishlist, setWishlist] = useState([]);
  const [coupon, setCoupon] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("facilita-cart") || "{}");
      if (saved.items) setItems(saved.items);
      if (saved.wishlist) setWishlist(saved.wishlist);
      if (saved.coupon) setCoupon(saved.coupon);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("facilita-cart", JSON.stringify({ items, wishlist, coupon }));
  }, [items, wishlist, coupon, hydrated]);

  function add(slug, qty = 1) {
    setItems((prev) => {
      const found = prev.find((i) => i.slug === slug);
      if (found) return prev.map((i) => (i.slug === slug ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { slug, qty }];
    });
    setDrawerOpen(true);
  }

  function remove(slug) {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  }

  function setQty(slug, qty) {
    if (qty <= 0) return remove(slug);
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, qty } : i)));
  }

  function toggleWishlist(slug) {
    setWishlist((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));
  }

  function applyCoupon(code) {
    const normalized = code.trim().toUpperCase();
    if (COUPONS[normalized]) {
      setCoupon(normalized);
      return true;
    }
    return false;
  }

  const detailed = useMemo(
    () =>
      items
        .map((i) => ({ ...i, product: ALL.find((p) => p.slug === i.slug) }))
        .filter((i) => i.product),
    [items]
  );

  const subtotal = detailed.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const discount = coupon ? subtotal * COUPONS[coupon] : 0;
  const total = subtotal - discount;
  const count = detailed.reduce((sum, i) => sum + i.qty, 0);
  const freeShippingGap = Math.max(0, FREE_SHIPPING_THRESHOLD - total);

  return (
    <CartContext.Provider
      value={{
        items: detailed,
        count,
        subtotal,
        discount,
        total,
        coupon,
        freeShippingGap,
        add,
        remove,
        setQty,
        wishlist,
        toggleWishlist,
        applyCoupon,
        clearCoupon: () => setCoupon(null),
        drawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de CartProvider");
  return ctx;
}
