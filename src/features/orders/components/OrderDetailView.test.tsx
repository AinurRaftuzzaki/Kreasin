import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { OrderWithItems } from "../queries";
import { OrderDetailView } from "./OrderDetailView";

const SAMPLE_ORDER: OrderWithItems = {
  id: "ord-1",
  order_number: "KRS-20261230-ABC123",
  user_id: "usr-1",
  status: "shipped",
  payment_status: "paid",
  shipping_name: "Budi Santoso",
  shipping_phone: "081234567890",
  shipping_address: "Jl. Merdeka No. 12",
  shipping_city: "Bandung",
  shipping_postal_code: "40132",
  courier_code: "JNE",
  courier_service: "Reguler",
  shipping_cost: 18000,
  voucher_id: null,
  voucher_code: "KREASIN10",
  subtotal: 100000,
  discount_amount: 10000,
  total_amount: 108000,
  created_at: "2026-12-30T10:00:00.000Z",
  updated_at: "2026-12-30T12:00:00.000Z",
  order_items: [
    {
      id: "oi-1",
      order_id: "ord-1",
      product_id: "p-1",
      variant_id: "v-1",
      design_id: null,
      product_name: "Kaos Cotton Combed 30s",
      variant_label: "Hitam · M",
      unit_price: 100000,
      quantity: 1,
      subtotal: 100000,
      custom_design_snapshot: null,
      front_render_url: null,
      back_render_url: null,
      created_at: "2026-12-30T10:00:00.000Z",
    },
  ],
};

describe("OrderDetailView", () => {
  it("menampilkan detail pesanan, rincian biaya, dan tombol Pesanan Diterima saat Dikirim", () => {
    render(<OrderDetailView initialOrder={SAMPLE_ORDER} />);

    expect(screen.getByText("KRS-20261230-ABC123")).toBeInTheDocument();
    expect(screen.getByText("Kaos Cotton Combed 30s")).toBeInTheDocument();
    expect(screen.getByText(/108\.000/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Pesanan Diterima/i })
    ).toBeInTheDocument();
  });
});
