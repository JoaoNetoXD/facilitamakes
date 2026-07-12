"use client";

import { useState } from "react";

// Foto real em /public/images/products/<slug>.jpg; cai no gradiente se faltar.
export default function ProductImage({ product, className = "", eager = false }) {
  const [failed, setFailed] = useState(false);
  const src = product.image || `/images/products/${product.slug}.jpg`;

  if (failed) {
    const [c1, c2] = product.colors || ["#E8B4B8", "#7D0925"];
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{ background: `radial-gradient(circle at 30% 25%, ${c1}, ${c2})` }}
        role="img"
        aria-label={product.name}
      />
    );
  }

  return (
    <div className={`relative overflow-hidden bg-brand-champagne ${className}`}>
      <img
        src={src}
        alt={product.name}
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailed(true)}
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}
