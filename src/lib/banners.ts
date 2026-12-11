import { createClient } from "@supabase/supabase-js";
import type { PromoSlide } from "@/lib/home-content";

export async function loadBanners(): Promise<PromoSlide[]> {
  const url = process.env.NEXT_PUBLIC_BANNER_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_BANNER_SUPABASE_ANON_KEY;

  if (!url || !key) return [];

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("banner_ads")
    .select("id,title,image_url,target_url,alt_text")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Banner error:", error.message);
    return [];
  }

  return (data ?? []).map(item => ({
    id: item.id,
    badge: "SRUPUTT PROMO",
    title: item.title,
    text: item.alt_text,
    cta: "Lihat promo",
    href: item.target_url || "/produk",
    image_url: item.image_url,
  }));
}
