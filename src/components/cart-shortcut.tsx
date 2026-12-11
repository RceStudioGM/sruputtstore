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
      className="cart-shortcut"
    >
      <ShoppingCart size={21} aria-hidden="true" />
      <span className="cart-shortcut-label">Keranjang</span>
      {ready && count > 0 && (
        <span className="cart-shortcut-count">{count}</span>
      )}
    </Link>
  );
}
