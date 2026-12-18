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
  const { quantityOf, add, setQuantity, extraShotQtyOf, changeExtraShotQty } = useCart();
  const qty = quantityOf(product.id);
  const shotQty = extraShotQtyOf(product.id);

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

      {qty > 0 && product.extra_shot_enabled && !product.name.toLowerCase().startsWith("paket ") && (
        <div className="extra-shot-control extra-shot-detail">
          <div>
            <strong>Tambah Extra Shot</strong>
            <small>Rp5.000 untuk setiap shot per cup</small>
          </div>
          <div className="extra-shot-stepper" role="group" aria-label="Jumlah extra shot">
            <button type="button" disabled={shotQty <= 0} onClick={() => changeExtraShotQty(product.id, -1)} aria-label="Kurangi extra shot">−</button>
            <span>{shotQty}</span>
            <button type="button" disabled={shotQty >= 10} onClick={() => changeExtraShotQty(product.id, 1)} aria-label="Tambah extra shot">+</button>
          </div>
        </div>
      )}
    </div>
  );
}
