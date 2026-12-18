// Pembacaan katalog (read-only) untuk halaman pelanggan.
// Query-nya sama seperti sebelumnya; tidak ada perubahan skema atau RPC.
import { createClient } from "@/lib/supabase/server";
import { describeError } from "@/lib/format";
import type { EventRow, ProductRow } from "@/lib/types";

export async function loadProducts(): Promise<{
  products: ProductRow[];
  error: string;
}> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("products")
      .select("id,name,description,price,image_url,is_active,extra_shot_enabled")
      .eq("is_active", true)
      .eq("is_bundle_only", false)
      .order("name");

    if (error) throw error;

    return {
      products: (data ?? []) as ProductRow[],
      error: "",
    };
  } catch (e) {
    return {
      products: [],
      error: describeError(e),
    };
  }
}

export async function loadEvents(): Promise<{
  events: EventRow[];
  error: string;
}> {
  try {
    const supabase = await createClient();
    const today = new Date().toISOString().slice(0, 10);

    const { data, error } = await supabase
      .from("events")
      .select(
        "id,name,slug,description,event_date,is_published,order_opens_at,order_closes_at,pickup_slots!inner(id)",
      )
      .eq("is_published", true)
      .eq("pickup_slots.is_active", true)
      .gte("event_date", today)
      .order("event_date")
      .limit(6);

    if (error) throw error;

    return {
      events: (data ?? []) as EventRow[],
      error: "",
    };
  } catch (e) {
    return {
      events: [],
      error: describeError(e),
    };
  }
}
