"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import type {
  EventRow,
  PickupSlot,
  ProductRow,
  PromoQuote,
} from "@/lib/types";

type OrderReceipt = {
  order_id: string;
  order_code: string;
  public_token: string;
  subtotal?: number;
  discount_total?: number;
  total_amount?: number;
  total_items?: number;
  promotion?: {
    name?: string | null;
    code?: string | null;
  } | null;
};

type Props = {
  products: ProductRow[];
  loadError: string;
  events: EventRow[];
  eventLoadError: string;
};

function errorMessage(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Terjadi kesalahan. Silakan coba lagi.";
}

function formatPickupTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

export function CartView({
  products,
  loadError,
  events,
  eventLoadError,
}: Props) {
  const { lines, ready, add, setQuantity, remove, clear } = useCart();
  const byId = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const [bundleProduct, setBundleProduct] = useState<ProductRow | null>(null);
  const [eventId, setEventId] = useState(events[0]?.id ?? "");
  const [slots, setSlots] = useState<PickupSlot[]>([]);
  const [slotId, setSlotId] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [quotePreview, setQuotePreview] = useState<PromoQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quotePreviewError, setQuotePreviewError] = useState("");


  useEffect(() => {
    let cancelled = false;
    async function loadBundleProduct() {
      const supabase = createClient();
      const { data } = await supabase
        .from("products")
        .select("id,name,description,price,image_url,is_active")
        .eq("name", "Brownies")
        .eq("is_active", true)
        .maybeSingle();

      if (!cancelled && data) setBundleProduct(data as ProductRow);
    }
    void loadBundleProduct();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!eventId) {
      setSlots([]);
      setSlotId("");
      return;
    }

    let cancelled = false;

    async function loadSlots() {
      setSlotsLoading(true);
      setSlotError("");
      setSlotId("");

      try {
        const supabase = createClient();
        const { data, error } = await supabase.rpc(
          "list_event_pickup_slots",
          { p_event_id: eventId },
        );

        if (error) throw error;

        if (!cancelled) {
          const available = ((data ?? []) as PickupSlot[]).filter(
            (slot) =>
              slot.is_active &&
              (slot.remaining_count === null ||
                slot.remaining_count === undefined ||
                slot.remaining_count > 0),
          );

          setSlots(available);
          if (!available.length) {
            setSlotError("Belum ada slot pickup yang tersedia untuk event ini.");
          }
        }
      } catch (error) {
        if (!cancelled) {
          setSlots([]);
          setSlotError(errorMessage(error));
        }
      } finally {
        if (!cancelled) setSlotsLoading(false);
      }
    }

    void loadSlots();

    return () => {
      cancelled = true;
    };
  }, [eventId]);

  useEffect(() => {
    if (!eventId || !lines.length) {
      setQuotePreview(null);
      setQuotePreviewError("");
      setQuoteLoading(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setQuoteLoading(true);
      setQuotePreviewError("");

      try {
        const supabase = createClient();
        const normalizedItems = lines.map((line) => ({
          product_id: line.product_id,
          quantity: line.quantity,
        }));

        const { data, error } = await supabase.rpc("quote_order", {
          p_event_id: eventId,
          p_items: normalizedItems,
          p_promo_code: promoCode.trim() || null,
          p_customer_phone: customerPhone.trim() || null,
        });

        if (error) throw error;

        if (!cancelled) {
          const quote = data as PromoQuote;
          setQuotePreview(quote);
          if (quote.promo_error) {
            setQuotePreviewError(
              "Promo belum dapat digunakan: " + quote.promo_error
            );
          }
        }
      } catch (error) {
        if (!cancelled) {
          setQuotePreview(null);
          setQuotePreviewError(errorMessage(error));
        }
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [eventId, lines, promoCode, customerPhone]);

  if (!ready) {
    return <div className="cart-loading">Memuat keranjang…</div>;
  }

  if (receipt) {
    return (
      <section className="empty-state order-success" aria-live="polite">
        <div className="empty-icon">🎉</div>
        <h3>Pesanan berhasil dibuat!</h3>
        <p>Simpan kode dan token ini untuk mengecek status pesananmu.</p>

        <div className="order-receipt">
          <div>
            <span>Kode pesanan</span>
            <strong>{receipt.order_code}</strong>
          </div>
          <div>
            <span>Token pelacakan</span>
            <strong>{receipt.public_token}</strong>
          </div>
          {typeof receipt.total_amount === "number" && (
            <div>
              <span>Total pesanan</span>
              <strong>{formatRupiah(receipt.total_amount)}</strong>
            </div>
          )}
        </div>

        <p className="cart-note">
          Pesanan sudah dikirim ke sistem SRUPUTT. Simpan informasi di atas
          sebelum meninggalkan halaman ini.
        </p>
        <div className="order-success-actions">
          <Link className="btn-primary" href="/lacak-pesanan">
            Lacak pesanan
          </Link>
          <Link className="btn-secondary" href="/produk">
            Kembali belanja
          </Link>
        </div>
      </section>
    );
  }

  if (loadError && lines.length) {
    return (
      <div className="notice">
        Harga produk belum dapat dimuat: {loadError}. Keranjangmu tetap
        tersimpan, coba muat ulang halaman ini.
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon">🛒</div>
        <h3>Keranjangmu masih kosong</h3>
        <p>Pilih minuman favoritmu dulu, nanti muncul di sini.</p>
        <Link className="btn-primary" href="/produk">
          Lihat semua menu
        </Link>
      </div>
    );
  }

  const rows = lines.map((line) => ({
    line,
    product: byId.get(line.product_id),
  }));
  const items = lines.reduce((sum, line) => sum + line.quantity, 0);
  const mochaProduct = products.find(
    (p) => p.name.trim().toLowerCase() === "mochachino"
  );
  const mochaQty = mochaProduct
    ? lines.find((line) => line.product_id === mochaProduct.id)?.quantity ?? 0
    : 0;
  const browniesQty = bundleProduct
    ? lines.find((line) => line.product_id === bundleProduct.id)?.quantity ?? 0
    : 0;
  const bundleQty = Math.min(mochaQty, browniesQty);
  const subtotal = rows.reduce(
    (sum, row) =>
      sum + (row.product ? row.product.price * row.line.quantity : 0),
    0,
  );
  const hasUnavailableProduct = rows.some((row) => !row.product);
  const selectedEvent = events.find((event) => event.id === eventId);

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckoutError("");

    if (!eventId || !slotId) {
      setCheckoutError("Pilih event dan slot pickup terlebih dahulu.");
      return;
    }

    if (hasUnavailableProduct) {
      setCheckoutError(
        "Ada produk yang sudah tidak tersedia. Hapus produk tersebut dari keranjang.",
      );
      return;
    }

    const normalizedItems = lines.map((line) => ({
      product_id: line.product_id,
      quantity: line.quantity,
    }));

    setSubmitting(true);

    try {
      const supabase = createClient();

      const { data: quoteData, error: quoteError } = await supabase.rpc(
        "quote_order",
        {
          p_event_id: eventId,
          p_items: normalizedItems,
          p_promo_code: promoCode.trim() || null,
          p_customer_phone: customerPhone.trim(),
        },
      );

      if (quoteError) throw quoteError;

      const quote = quoteData as PromoQuote;

      if (quote.promo_error) {
        throw new Error(quote.promo_error);
      }

      const expectedTotal = Number(quote.total_amount);

      if (!Number.isSafeInteger(expectedTotal) || expectedTotal < 0) {
        throw new Error("Total pesanan dari server tidak valid.");
      }

      const { data: orderData, error: orderError } = await supabase.rpc(
        "place_order",
        {
          p_event_id: eventId,
          p_pickup_slot_id: slotId,
          p_customer_name: customerName.trim(),
          p_customer_phone: customerPhone.trim(),
          p_items: normalizedItems,
          p_promo_code: promoCode.trim() || null,
          p_expected_total: expectedTotal,
        },
      );

      if (orderError) throw orderError;

      const created = orderData as OrderReceipt;

      if (!created?.order_code || !created?.public_token) {
        throw new Error(
          "Server belum mengembalikan kode pesanan. Hubungi admin sebelum mengulangi pesanan.",
        );
      }

      setReceipt(created);
      clear();
    } catch (error) {
      setCheckoutError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="cart-layout">
      <div>
        {mochaQty > 0 && bundleProduct && (
          <section className="bundle-offer" aria-label="Paket Mochachino dan Brownies">
            <div className="bundle-offer-copy">
              <strong>☕ Lengkapi paket Mochachino!</strong>
              <p>
                Tambah Brownies cuma <b>Rp4.000</b>.
                Total 1 Mochachino + 1 Brownies hanya Rp19.000.
              </p>
              <small>Hemat Rp15.000 dari harga normal Rp34.000.</small>
              {bundleQty > 0 && (
                <small>{bundleQty} paket sudah masuk keranjang.</small>
              )}
            </div>
            {browniesQty < mochaQty && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => add(bundleProduct.id)}
              >
                + Tambah Brownies +Rp4.000
              </button>
            )}
          </section>
        )}
        <ul className="cart-list">
          {rows.map(({ line, product }) => (
            <li className="cart-row" key={line.product_id}>
              <div className="cart-thumb">
                {product?.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span aria-hidden="true">🥤</span>
                )}
              </div>

              <div className="cart-main">
                <h3 className="cart-name">
                  {product ? product.name : "Produk tidak tersedia lagi"}
                </h3>
                {product && (
                  <p className="cart-price">
                    {formatRupiah(product.price)}
                  </p>
                )}
              </div>

              <div className="cart-actions">
                {product && (
                  <div
                    className="stepper"
                    role="group"
                    aria-label={`Jumlah ${product.name}`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(line.product_id, line.quantity - 1)
                      }
                      aria-label="Kurangi jumlah"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span
                      key={line.quantity}
                      className="stepper-qty"
                      aria-live="polite"
                    >
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(line.product_id, line.quantity + 1)
                      }
                      aria-label="Tambah jumlah"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  className="cart-remove"
                  onClick={() => remove(line.product_id)}
                >
                  <Trash2 size={14} aria-hidden="true" /> Hapus
                </button>
              </div>
            </li>
          ))}
        </ul>

        <form className="checkout-form" onSubmit={handleCheckout}>
          <h2>Detail pemesanan</h2>

          {eventLoadError ? (
            <div className="notice">
              Event belum dapat dimuat: {eventLoadError}
            </div>
          ) : events.length === 0 ? (
            <div className="notice">
              Belum ada event pre-order yang dibuka. Checkout akan tersedia
              setelah admin mempublikasikan event.
            </div>
          ) : (
            <>
              <label htmlFor="checkout-event">Pilih event</label>
              <select
                id="checkout-event"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Pilih event
                </option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name} —{" "}
                    {new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "medium",
                      timeZone: "Asia/Jakarta",
                    }).format(new Date(`${event.event_date}T00:00:00+07:00`))}
                  </option>
                ))}
              </select>

              {selectedEvent?.description && (
                <p className="cart-note">{selectedEvent.description}</p>
              )}

              <label htmlFor="checkout-slot">Jadwal pickup</label>
              <select
                id="checkout-slot"
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                disabled={slotsLoading || slots.length === 0}
                required
              >
                <option value="">
                  {slotsLoading ? "Memuat slot…" : "Pilih jadwal pickup"}
                </option>
                {slots.map((slot) => (
                  <option key={slot.id} value={slot.id}>
                    {formatPickupTime(slot.starts_at)} –{" "}
                    {formatPickupTime(slot.ends_at)}
                    {typeof slot.remaining_count === "number"
                      ? ` (sisa ${slot.remaining_count})`
                      : ""}
                  </option>
                ))}
              </select>

              {slotError && <p className="checkout-error">{slotError}</p>}

              <label htmlFor="checkout-name">Nama lengkap</label>
              <input
                id="checkout-name"
                type="text"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama penerima pesanan"
                required
              />

              <label htmlFor="checkout-phone">Nomor WhatsApp</label>
              <input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                required
              />

              <label htmlFor="checkout-promo">Kode promo (opsional)</label>
              <input
                id="checkout-promo"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Masukkan kode promo"
              />

              {checkoutError && (
                <div className="notice checkout-notice" role="alert">
                  {checkoutError}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary cart-order"
                disabled={
                  submitting ||
                  slotsLoading ||
                  !slotId ||
                  hasUnavailableProduct
                }
              >
                {submitting ? "Memproses pesanan…" : "Pesan sekarang"}
              </button>

              <p className="cart-note">
                Harga dan promo akan diverifikasi ulang oleh server saat
                pesanan dibuat.
              </p>
            </>
          )}
        </form>
      </div>

      <aside className="cart-summary" aria-label="Ringkasan pesanan">
        <h2>Ringkasan</h2>
        <dl>
          <div>
            <dt>Jumlah item</dt>
            <dd>{items}</dd>
          </div>
          <div>
            <dt>Subtotal produk</dt>
            <dd>{formatRupiah(quotePreview?.subtotal ?? subtotal)}</dd>
          </div>
          {(quotePreview?.discount_total ?? 0) > 0 && (
            <div className="cart-discount-row">
              <dt>
                Diskon promo
                {quotePreview?.promotion?.name
                  ? ` · ${quotePreview.promotion.name}`
                  : ""}
              </dt>
              <dd>-{formatRupiah(quotePreview?.discount_total ?? 0)}</dd>
            </div>
          )}
          <div className="cart-summary-total">
            <dt>Total pembayaran</dt>
            <dd>{formatRupiah(quotePreview?.total_amount ?? subtotal)}</dd>
          </div>
        </dl>
        {quoteLoading && (
          <p className="cart-note">Menghitung promo dan total…</p>
        )}
        {quotePreviewError && (
          <p className="checkout-error" role="status">
            {quotePreviewError}
          </p>
        )}
        {!quoteLoading && !quotePreviewError &&
          quotePreview?.promotion?.name && (
            <p className="cart-note">
              Promo diterapkan: {quotePreview.promotion.name}
            </p>
          )}
        <p className="cart-note">
          Total dihitung dari database. Tidak ada biaya tambahan yang ditambahkan di luar rincian ini.
        </p>
        <button
          type="button"
          className="cart-clear"
          onClick={clear}
          disabled={submitting}
        >
          Kosongkan keranjang
        </button>
      </aside>
    </div>
  );
}
