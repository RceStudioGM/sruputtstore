import type { Metadata } from "next";
import Link from "next/link";
import { ShopShell } from "@/components/shop-shell";
import { loadProducts } from "@/lib/catalog";
import { formatRupiah } from "@/lib/format";
import { productSlug } from "@/lib/product-url";
import ProductDetailActions from "@/components/product-detail-actions";

export const revalidate = 60;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await loadProducts();
  const product = products.find((item) => productSlug(item.name) === slug);

  return {
    title: product ? `${product.name} — SRUPUTT` : "Produk tidak ditemukan — SRUPUTT",
    description: product?.description || "Menu minuman SRUPUTT.",
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const { products, error } = await loadProducts();

  if (error) {
    return (
      <ShopShell>
        <div className="notice">Katalog belum dapat dimuat: {error}</div>
      </ShopShell>
    );
  }

  const product = products.find((item) => productSlug(item.name) === slug);

  if (!product) {
    return (
      <ShopShell>
        <div className="empty-state">
          <div className="empty-icon">🥤</div>
          <h3>Produk tidak ditemukan</h3>
          <p>Produk mungkin sudah tidak tersedia.</p>
          <Link href="/produk" className="btn-primary">
            Kembali ke menu
          </Link>
        </div>
      </ShopShell>
    );
  }

  return (
    <ShopShell>
      <section className="product-detail-page">
        <Link href="/produk" className="product-detail-back">
          ← Kembali ke semua menu
        </Link>

        <div className="product-detail-layout">
          <div className="product-detail-photo">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} />
            ) : (
              <div className="cup-illustration">SRUPUTT</div>
            )}
          </div>

          <div className="product-detail-content">
            <span className="eyebrow">{product.name.toLowerCase().startsWith("paket ") ? "PAKET SPESIAL" : "MENU SRUPUTT"}</span>
            <h1>{product.name}</h1>
            <p>
              {product.description || "Racikan minuman pilihan dari SRUPUTT."}
            </p>
            <strong className="product-detail-price">
              {formatRupiah(product.price)}
            </strong>
            <div className="product-detail-note">
              Pilih menu favoritmu dan langsung masukkan ke keranjang.
            </div>
            <ProductDetailActions product={product} />
          </div>
        </div>
      </section>
    </ShopShell>
  );
}
