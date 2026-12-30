import { NextResponse } from "next/server";
import { z } from "zod";
import {
  calculateVoucherDiscount,
  DEMO_VOUCHERS,
} from "@/features/checkout/pricing";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { VoucherRow } from "@/types";

const validateRequestSchema = z.object({
  code: z.string().trim().min(1, "Masukkan kode voucher."),
  subtotal: z.number().int().min(0),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = validateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        valid: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid.",
      },
      { status: 400 }
    );
  }

  const normalizedCode = parsed.data.code.toUpperCase();
  let voucher: VoucherRow | null = null;

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from("vouchers")
        .select("*")
        .eq("code", normalizedCode)
        .maybeSingle();
      if (data) {
        voucher = data as VoucherRow;
      }
    } catch {
      // Fallback ke demo voucher jika koneksi gagal
    }
  } else {
    voucher =
      DEMO_VOUCHERS.find((v) => v.code.toUpperCase() === normalizedCode) ??
      null;
  }

  if (!voucher) {
    return NextResponse.json(
      { valid: false, error: "Kode voucher tidak ditemukan." },
      { status: 404 }
    );
  }

  const calc = calculateVoucherDiscount(voucher, parsed.data.subtotal);
  if (!calc.ok) {
    return NextResponse.json(
      { valid: false, error: calc.error },
      { status: 400 }
    );
  }

  return NextResponse.json({
    valid: true,
    voucher: {
      id: voucher.id,
      code: voucher.code,
      discountType: voucher.discount_type,
      discountValue: voucher.discount_value,
      discountAmount: calc.discountAmount,
    },
  });
}
