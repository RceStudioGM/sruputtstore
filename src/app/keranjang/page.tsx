import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { ShopShell } from "@/components/shop-shell";
import { loadEvents, loadProducts } from "@/lib/catalog";

export const revalidate = 60;
export const metadata: Metadata = { title: "Keranjang — SRUPUTT" };

export default async function CartPage() {
  const [{ products, error: productError }, { events, error: eventError }] =
    await Promise.all([loadProducts(), loadEvents()]);

  return (
    <ShopShell>
      <header className="page-title rise">
        <div className="eyebrow">KERANJANG</div>
        <h1>
          Pesananmu <em>di sini.</em>
        </h1>
        <p>Cek pilihanmu, tentukan jadwal pickup, lalu pesan.</p>
      </header>

      <CartView
        products={products}
        loadError={productError}
        events={events}
        eventLoadError={eventError}
      />
    </ShopShell>
  );
}
