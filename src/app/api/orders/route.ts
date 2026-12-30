import { NextResponse } from "next/server";
import { findCourierById } from "@/features/checkout/shipping";
import {
  createOrderRequestSchema,
  type CreateOrderResponse,
} from "@/features/orders/schemas";
import { processDemoOrderOnServer } from "@/features/orders/server-checkout";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createOrderRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data checkout tidak valid.",
      },
      { status: 400 }
    );
  }

  const courier = findCourierById(parsed.data.courierId);
  if (!courier) {
    return NextResponse.json(
      { error: "Kurir pengiriman tidak valid." },
      { status: 400 }
    );
  }

  if (!hasSupabaseEnv()) {
    const demoResult = processDemoOrderOnServer(parsed.data);
    if (!demoResult.ok) {
      return NextResponse.json({ error: demoResult.error }, { status: 400 });
    }
    return NextResponse.json({ order: demoResult.order });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menyelesaikan pesanan." },
      { status: 401 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc("create_order_atomic", {
    p_user_id: user.id,
    p_shipping_name: parsed.data.shippingName,
    p_shipping_phone: parsed.data.shippingPhone,
    p_shipping_address: parsed.data.shippingAddress,
    p_shipping_city: parsed.data.shippingCity,
    p_shipping_postal_code: parsed.data.shippingPostalCode,
    p_courier_code: courier.code,
    p_courier_service: courier.service,
    p_shipping_cost: courier.cost,
    p_voucher_code: parsed.data.voucherCode ?? null,
    p_payment_outcome: parsed.data.paymentOutcome,
    p_items: parsed.data.items.map((item) => ({
      variantId: item.variantId,
      designId:
        item.designId && UUID_REGEX.test(item.designId) ? item.designId : null,
      quantity: item.quantity,
      frontRenderUrl: item.frontRenderUrl ?? null,
      backRenderUrl: item.backRenderUrl ?? null,
    })),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: data as CreateOrderResponse });
}
