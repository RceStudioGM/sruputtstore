import type { Metadata } from "next";
import { OrderTracker } from "@/components/order-tracker";
import { ShopShell } from "@/components/shop-shell";

export const metadata: Metadata = {
  title: "Lacak Pesanan — SRUPUTT",
  description: "Periksa status pesanan dan jadwal pickup SRUPUTT.",
};

export default function TrackOrderPage() {
  return (
    <ShopShell>
      <header className="page-title rise">
        <div className="eyebrow">ORDER TRACKING</div>
        <h1>
          Lacak pesanan <em>kamu.</em>
        </h1>
        <p>Masukkan kode pesanan dan nomor WhatsApp yang digunakan saat checkout.</p>
      </header>

      <OrderTracker />
    </ShopShell>
  );
}
