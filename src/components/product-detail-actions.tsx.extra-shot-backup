"use client";

import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import type { ProductRow } from "@/lib/types";

export default function ProductDetailActions({
  product,
}: {
  product: ProductRow;
}) {
  const { quantityOf, add, setQuantity } = useCart();
  const qty = quantityOf(product.id);

  return (
    <div className="product-detail-actions">
      <Link href="/produk" className="btn-secondary">
        Lihat menu
      </Link>

      {qty === 0 ? (
        <button
          type="button"
          className="btn-primary product-detail-add"
          onClick={() => add(product.id)}
        >
          <Plus size={17} />
          Masukkan keranjang
        </button>
      ) : (
        <div className="product-detail-stepper">
          <button
            type="button"
            onClick={() => setQuantity(product.id, qty - 1)}
            aria-label="Kurangi jumlah"
          >
            <Minus size={17} />
          </button>
          <strong>{qty}</strong>
          <button
            type="button"
            onClick={() => setQuantity(product.id, qty + 1)}
            aria-label="Tambah jumlah"
          >
            <Plus size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
