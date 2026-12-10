import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { ShopShell } from "@/components/shop-shell";
import { loadProducts } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Semua Produk — SRUPUTT" };

export default async function ProductsPage() {
  const { products, error } = await loadProducts();

  return (
    <ShopShell>
      <header className="page-title rise">
        <div className="eyebrow">ALL PRODUCT</div>
        <h1>
          Semua menu <em>kami.</em>
        </h1>
        <p>Temukan racikan yang pas buat mood hari ini.</p>
      </header>
      {error ? (
        <div className="notice">Katalog belum dapat dimuat: {error}. Pastikan environment Supabase sudah diatur.</div>
      ) : products.length ? (
        <div className="product-grid">
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">🥤</div>
          <h3>Menu lagi disiapkan!</h3>
          <p>Produk akan muncul di sini setelah admin menambahkan katalog.</p>
        </div>
      )}
    </ShopShell>
  );
}
