export type EventRow = {
  id: string;
  name: string;
  slug: string | null;
  description: string | null;
  event_date: string;
  is_published: boolean;
  order_opens_at: string | null;
  order_closes_at: string | null;
};

export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_active: boolean;
  extra_shot_enabled: boolean;
};

export type PickupSlot = {
  id: string;
  event_id: string;
  starts_at: string;
  ends_at: string;
  capacity: number | null;
  taken_count?: number;
  remaining_count?: number | null;
  is_active: boolean;
};

export type CartLine = {
  product_id: string;
  quantity: number;
  extra_shot_qty?: number;
};

export type PromoQuote = {
  subtotal?: number;
  discount_total?: number;
  total_amount?: number;
  total_items?: number;
  promo_error?: string | null;
  promotion?: {
    id?: string | null;
    code?: string | null;
    name?: string | null;
    description?: string | null;
    [key: string]: unknown;
  } | null;
  [key: string]: unknown;
};
