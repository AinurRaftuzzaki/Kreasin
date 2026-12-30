import { z } from "zod";
import { checkoutAddressSchema } from "@/features/checkout/schemas";

export const orderItemInputSchema = z.object({
  variantId: z.string().min(1, "Varian tidak valid."),
  designId: z.string().nullable().optional(),
  quantity: z.number().int().positive("Jumlah minimal 1."),
  frontRenderUrl: z.string().nullable().optional(),
  backRenderUrl: z.string().nullable().optional(),
});

export const createOrderRequestSchema = checkoutAddressSchema.extend({
  voucherCode: z.string().trim().nullable().optional(),
  paymentOutcome: z.enum(["success", "failed"]),
  items: z.array(orderItemInputSchema).min(1, "Keranjang tidak boleh kosong."),
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

export interface CreateOrderResponse {
  orderId: string;
  orderNumber: string;
  status: "processing" | "payment_failed";
  paymentStatus: "paid" | "failed";
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  totalAmount: number;
  isDemoOrder?: boolean;
}
