export type EventRow = {
  id: string; name: string; slug: string | null; description: string | null;
  event_date: string; is_published: boolean; order_opens_at: string | null; order_closes_at: string | null;
};
export type ProductRow = { id: string; name: string; description: string | null; price: number; image_url: string | null; is_active: boolean };
export type PickupSlot = { id: string; event_id: string; starts_at: string; ends_at: string; capacity: number | null; is_active: boolean };
export type CartLine = { product_id: string; quantity: number };
export type PromoQuote = { subtotal?: number; discount_total?: number; total_amount?: number; [key: string]: unknown };
