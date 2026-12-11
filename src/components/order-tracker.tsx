"use client";

import Link from "next/link";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";

type OrderItem = {
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  is_free_item: boolean;
};

type OrderResult = {
  order_code: string;
  customer_name: string;
  status: string;
  payment_status: string;
  event_name: string;
  event_date: string;
  po_release_date: string;
  is_scheduled_po: boolean;
  pickup_starts_at: string;
  pickup_ends_at: string;
  subtotal: number;
  discount_total: number;
  total_amount: number;
  total_items: number;
  discount_code: string | null;
  discount_name: string | null;
  created_at: string;
  completed_at: string | null;
  items: OrderItem[];
};

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "Asia/Jakarta",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00+07:00`));
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "Menunggu konfirmasi",
    CONFIRMED: "Pesanan dikonfirmasi",
    PROCESSING: "Sedang diproses",
    READY: "Siap diambil",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };

  return labels[status] ?? status;
}

function paymentLabel(status: string) {
  const labels: Record<string, string> = {
    UNPAID: "Belum dibayar",
    PENDING: "Menunggu pembayaran",
    PAID: "Sudah dibayar",
    FAILED: "Pembayaran gagal",
    REFUNDED: "Dana dikembalikan",
  };

  return labels[status] ?? status;
}

export function OrderTracker() {
  const [orderCode, setOrderCode] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const supabase = createClient();

      const { data, error: lookupError } = await supabase.rpc(
        "lookup_customer_order",
        {
          p_order_code: orderCode.trim().toUpperCase(),
          p_phone: phone.trim(),
          p_token: null,
        },
      );

      if (lookupError) throw lookupError;
      if (!data) throw new Error("Pesanan tidak ditemukan.");

      setOrder(data as OrderResult);
    } catch {
      setError(
        "Pesanan tidak ditemukan atau nomor WhatsApp tidak cocok. Periksa kembali data yang kamu masukkan.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="tracker-wrap">
      <form className="tracker-form" onSubmit={handleSearch}>
        <label htmlFor="tracking-code">Kode pesanan</label>
        <input
          id="tracking-code"
          value={orderCode}
          onChange={(event) => setOrderCode(event.target.value)}
          placeholder="Contoh: SRP-20261210-0001"
          autoCapitalize="characters"
          required
        />

        <label htmlFor="tracking-phone">Nomor WhatsApp saat memesan</label>
        <input
          id="tracking-phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="Contoh: 081234567890"
          required
        />

        {error && (
          <div className="notice" role="alert">
            {error}
          </div>
        )}

        <button className="btn-primary tracker-submit" type="submit" disabled={loading}>
          <Search size={16} aria-hidden="true" />
          {loading ? "Mencari pesanan…" : "Lacak pesanan"}
        </button>
      </form>

      {order && (
        <section className="tracker-result" aria-live="polite">
          <div className="tracker-result-head">
            <div>
              <span className="eyebrow">KODE PESANAN</span>
              <h2>{order.order_code}</h2>
            </div>
            <span className={`tracker-status status-${order.status.toLowerCase()}`}>
              {statusLabel(order.status)}
            </span>
          </div>

          <div className="tracker-info-grid">
            <div>
              <span>Nama pelanggan</span>
              <strong>{order.customer_name}</strong>
            </div>
            <div>
              <span>Status pembayaran</span>
              <strong>{paymentLabel(order.payment_status)}</strong>
            </div>
            <div>
              <span>Event</span>
              <strong>{order.event_name}</strong>
            </div>
            <div>
              <span>Tanggal event</span>
              <strong>{formatDate(order.event_date)}</strong>
            </div>
            <div>
              <span>Jadwal pickup</span>
              <strong>
                {formatDateTime(order.pickup_starts_at)}
                {" – "}
                {formatDateTime(order.pickup_ends_at)}
              </strong>
            </div>
            <div>
              <span>Pesanan dibuat</span>
              <strong>{formatDateTime(order.created_at)}</strong>
            </div>
          </div>

          {order.is_scheduled_po && (
            <div className="notice tracker-po-notice">
              Pesanan ini merupakan pre-order terjadwal. Pemrosesan mengikuti
              jadwal rilis PO pada {formatDate(order.po_release_date)}.
            </div>
          )}

          <div className="tracker-items">
            <h3>Rincian pesanan</h3>
            {order.items?.map((item, index) => (
              <div className="tracker-item" key={`${item.product_id ?? item.product_name}-${index}`}>
                <div>
                  <strong>{item.product_name}</strong>
                  <span>
                    {item.quantity} × {formatRupiah(item.unit_price)}
                    {item.is_free_item ? " · Gratis" : ""}
                  </span>
                </div>
                <strong>{formatRupiah(item.line_total)}</strong>
              </div>
            ))}
          </div>

          <div className="tracker-total">
            <div>
              <span>Subtotal</span>
              <strong>{formatRupiah(order.subtotal)}</strong>
            </div>
            <div>
              <span>Diskon</span>
              <strong>-{formatRupiah(order.discount_total)}</strong>
            </div>
            {order.discount_name && (
              <p className="cart-note">
                Promo: {order.discount_name}
                {order.discount_code ? ` (${order.discount_code})` : ""}
              </p>
            )}
            <div className="tracker-grand-total">
              <span>Total pembayaran</span>
              <strong>{formatRupiah(order.total_amount)}</strong>
            </div>
          </div>

          {order.completed_at && (
            <p className="cart-note">
              Pesanan selesai pada {formatDateTime(order.completed_at)}.
            </p>
          )}
        </section>
      )}

      <div className="tracker-navigation">
        <Link href="/" className="btn-secondary">
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
