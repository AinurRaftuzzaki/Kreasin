export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "pending_payment"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "payment_failed";

export type PaymentStatus = "pending" | "paid" | "failed";

export type VoucherDiscountType = "percentage" | "fixed";

export interface PrintAreaBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PrintAreaConfig {
  front: PrintAreaBounds;
  back: PrintAreaBounds;
}

export interface ProfileRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface ProductRow {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  is_customizable: boolean;
  is_active: boolean;
  print_area_config: PrintAreaConfig;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantRow {
  id: string;
  product_id: string;
  sku: string;
  color_name: string;
  color_hex: string;
  size: string;
  price_adjustment: number;
  stock: number;
  front_mockup_url: string | null;
  back_mockup_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DesignLayersJson {
  front: Record<string, unknown>[];
  back: Record<string, unknown>[];
}

export interface DesignRow {
  id: string;
  user_id: string;
  product_id: string;
  variant_id: string | null;
  title: string;
  layers_json: DesignLayersJson;
  front_preview_url: string | null;
  back_preview_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItemRow {
  id: string;
  user_id: string;
  variant_id: string;
  design_id: string | null;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface VoucherRow {
  id: string;
  code: string;
  discount_type: VoucherDiscountType;
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  used_count: number;
  valid_from: string;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string;
  status: OrderStatus;
  payment_status: PaymentStatus;
  shipping_name: string;
  shipping_phone: string;
  shipping_address: string;
  shipping_city: string;
  shipping_postal_code: string;
  courier_code: string;
  courier_service: string;
  shipping_cost: number;
  voucher_id: string | null;
  voucher_code: string | null;
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  design_id: string | null;
  product_name: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
  custom_design_snapshot: DesignLayersJson | null;
  front_render_url: string | null;
  back_render_url: string | null;
  created_at: string;
}
