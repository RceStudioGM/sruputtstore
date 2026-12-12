import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { PromoSlider } from "@/components/promo-slider";
import { ShopShell } from "@/components/shop-shell";
import { loadEvents, loadProducts } from "@/lib/catalog";
import { loadBanners } from "@/lib/banners";
import { formatEventDate } from "@/lib/format";
import { HOW_STEPS, RECOMMENDED_COUNT, recommendedTag, type PromoSlide } from "@/lib/home-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [{ events }, { products, error }, banners] = await Promise.all([loadEvents(), loadProducts(), loadBanners()]);

  // Banner hanya berasal dari Dashboard Admin.
  // Event tetap ditampilkan jika tersedia dan dikelola melalui data event.
  const slides: PromoSlide[] = [
    ...banners,
    ...events.map((ev) => ({
      id: `event-${ev.id}`,
      badge: "PRE-ORDER",
      title: ev.name,
      text: `${ev.description || "Pre-order minuman SRUPUTT"} · ${formatEventDate(ev.event_date)}`,
      cta: "Lihat menu",
      href: "/produk",
    })),
  ];

  const recommended = products.slice(0, RECOMMENDED_COUNT);

  return (
    <ShopShell>
      {slides.length > 0 && (
        <section className="promo rise" aria-label="Promo">
          <PromoSlider slides={slides} />
        </section>
      )}

      <section aria-labelledby="rekomendasi">
        <div className="sec-head reveal">
          <h2 id="rekomendasi">Menu rekomendasi</h2>
          <Link className="sec-link" href="/produk">
            Lihat semua <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className="reveal">
          {error ? (
            <div className="notice">Katalog belum dapat dimuat: {error}. Pastikan environment Supabase sudah diatur.</div>
          ) : recommended.length ? (
            <div className="rail">
              {recommended.map((p, i) => (
                <ProductCard key={p.id} product={p} tag={recommendedTag(i)} index={i} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🥤</div>
              <h3>Menu lagi disiapkan!</h3>
              <p>Produk akan muncul di sini setelah admin menambahkan katalog.</p>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="cara-pesan">
        <div className="sec-head reveal">
          <h2 id="cara-pesan">Cara pesan</h2>
        </div>
        <div className="steps">
          {HOW_STEPS.map((s, i) => (
            <div className="step reveal" key={s.no} style={{ "--d": `${i * 0.08}s` } as React.CSSProperties}>
              <span className="step-no">{s.no}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="thanks reveal" aria-labelledby="terima-kasih">
        <div className="eyebrow">TERIMA KASIH</div>
        <h2 id="terima-kasih">
          Makasih udah <em>mampir.</em>
        </h2>
        <p>Semoga harimu semanis sruputan pertama. Sampai ketemu di pesanan berikutnya!</p>
        <Link className="btn-primary" href="/produk">
          Lihat semua menu <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </section>
    </ShopShell>
  );
}
