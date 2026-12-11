// Konten statis halaman Home.
// Slide promo di bawah ini masih contoh: nanti isinya diganti/ditentukan admin.

export type PromoSlide = {
  id: string;
  badge: string;
  title: string;
  accent?: string;
  text: string;
  cta: string;
  href: string;
  image_url?: string | null;
};

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: "promo-buy5get1",
    badge: "PROMO",
    title: "Buy 5",
    accent: "Get 1",
    text: "Beli 5 minuman favoritmu, gratis 1 minuman.",
    cta: "Pilih menu",
    href: "/produk",
  },
  {
    id: "promo-paling-diminati",
    badge: "PALING DIMINATI",
    title: "Menu paling",
    accent: "diminati.",
    text: "Racikan yang paling sering dipesan pelanggan SRUPUTT.",
    cta: "Lihat menu",
    href: "/produk",
  },
];

export const RECOMMENDED_COUNT = 6;

export function recommendedTag(index: number): string {
  return index === 0 ? "BEST SELLER" : index === 1 ? "FRESH PICK" : "FAN FAVORITE";
}

export const HOW_STEPS = [
  {
    no: "01",
    title: "Pilih menu",
    text: "Temukan minuman favoritmu di Home atau All Product, lalu tambahkan ke keranjang.",
  },
  {
    no: "02",
    title: "Atur pickup",
    text: "Buka tab Keranjang, isi nama dan WhatsApp, lalu pilih jadwal ambil.",
  },
  {
    no: "03",
    title: "Bayar & nikmati",
    text: "Bayar saat pickup. Pesanan siap dinikmati!",
  },
];
