"use client";

import Link from "next/link";

import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import { productSlug } from "@/lib/product-url";
import type { ProductRow } from "@/lib/types";

type Props = {
  product: ProductRow;
  tag?: string;
  index?: number;
};

export function ProductCard({ product, tag, index = 0 }: Props) {
  const { quantityOf, add, setQuantity, extraShotQtyOf, changeExtraShotQty } = useCart();
  const qty = quantityOf(product.id);
  const shotQty = extraShotQtyOf(product.id);
  const isBundle = product.name.toLowerCase().startsWith("paket ");

  return (
    <article
      className="product-card rise"
      style={{ "--d": `${Math.min(index, 8) * 0.05}s` } as React.CSSProperties}
    >
      <div className={`product-image tone-${index % 4}`}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" />
        ) : (
          <div className="cup-illustration">
            <span>
              SRU
              <br />
              PUTT
            </span>
          </div>
        )}
        {(tag || isBundle) && <span className="product-tag">{tag || "PAKET SPESIAL"}</span>}
      </div>
      <div className="product-info">
        <h3>
          <Link href={`/produk/${productSlug(product.name)}`}>
            {product.name}
          </Link>
        </h3>
        <p>{product.description || "Racikan segar dari SRUPUTT."}</p>
        <Link
          className="product-detail-link"
          href={`/produk/${productSlug(product.name)}`}
        >
          Lihat detail produk →
        </Link>
        <div className="product-buy">
          <strong>{formatRupiah(product.price)}</strong>
          {qty === 0 ? (
            <button
              type="button"
              className="add-btn"
              onClick={() => add(product.id)}
              aria-label={`Tambah ${product.name} ke keranjang`}
            >
              <Plus size={16} aria-hidden="true" />
              <span className="add-label">Tambah</span>
            </button>
          ) : (
            <div className="stepper" role="group" aria-label={`Jumlah ${product.name}`}>
              <button type="button" onClick={() => setQuantity(product.id, qty - 1)} aria-label="Kurangi jumlah">
                <Minus size={14} aria-hidden="true" />
              </button>
              <span key={qty} className="stepper-qty" aria-live="polite">
                {qty}
              </span>
              <button type="button" onClick={() => setQuantity(product.id, qty + 1)} aria-label="Tambah jumlah">
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        {qty > 0 && product.extra_shot_enabled && !isBundle && (
          <div className="extra-shot-control">
            <div>
              <strong>Extra Shot</strong>
              <small>+Rp5.000 per shot</small>
            </div>
            <div className="extra-shot-stepper" role="group" aria-label="Jumlah extra shot per cup">
              <button type="button" disabled={shotQty <= 0} onClick={() => changeExtraShotQty(product.id, -1)} aria-label="Kurangi extra shot">−</button>
              <span>{shotQty}</span>
              <button type="button" disabled={shotQty >= 10} onClick={() => changeExtraShotQty(product.id, 1)} aria-label="Tambah extra shot">+</button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
