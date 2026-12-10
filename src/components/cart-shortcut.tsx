"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";

export function CartShortcut() {
  const { lines, ready } = useCart();
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <Link
      href="/keranjang"
      aria-label={`Buka keranjang, ${count} item`}
      style={{
        position: "fixed",
        right: 20,
        bottom: 20,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        gap: 9,
        padding: "13px 18px",
        borderRadius: 999,
        background: "#171717",
        color: "#fff",
        textDecoration: "none",
        boxShadow: "0 5px 22px #0003",
        fontWeight: 700,
      }}
    >
      <ShoppingCart size={20} />
      Keranjang
      {ready && (
        <span style={{
          minWidth: 23,
          height: 23,
          borderRadius: 99,
          background: "#fff",
          color: "#171717",
          display: "grid",
          placeItems: "center",
          fontSize: 12,
        }}>
          {count}
        </span>
      )}
    </Link>
  );
}
