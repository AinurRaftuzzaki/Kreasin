import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { enrichCatalogProducts } from "@/features/catalog/filter";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  DEMO_VARIANTS,
} from "@/features/catalog/mock-data";
import type { OrderWithItems } from "@/features/orders/queries";
import { computeAdminStats } from "../analytics";
import { AdminDashboardView } from "./AdminDashboardView";

const SAMPLE_ORDERS: OrderWithItems[] = [
  {
    id: "ord-1",
    order_number: "KRS-20261230-001",
    user_id: "u-1",
    status: "processing",
    payment_status: "paid",
    shipping_name: "Siti Aminah",
    shipping_phone: "081234567890",
    shipping_address: "Jl. Asia Afrika No. 10",
    shipping_city: "Bandung",
    shipping_postal_code: "40111",
    courier_code: "JNE",
    courier_service: "Reguler",
    shipping_cost: 18000,
    voucher_id: null,
    voucher_code: null,
    subtotal: 89000,
    discount_amount: 0,
    total_amount: 107000,
    created_at: "2026-12-30T10:00:00.000Z",
    updated_at: "2026-12-30T10:00:00.000Z",
    order_items: [
      {
        id: "oi-1",
        order_id: "ord-1",
        product_id: "22222222-2222-4222-8222-222222222201",
        variant_id: "v-1",
        design_id: null,
        product_name: "Kaos Cotton Combed 30s",
        variant_label: "Hitam · S",
        unit_price: 89000,
        quantity: 1,
        subtotal: 89000,
        custom_design_snapshot: null,
        front_render_url: "data:image/png;base64,MOCK",
        back_render_url: null,
        created_at: "2026-12-30T10:00:00.000Z",
      },
    ],
  },
];

describe("AdminDashboardView", () => {
  const products = enrichCatalogProducts(
    DEMO_PRODUCTS,
    DEMO_CATEGORIES,
    DEMO_VARIANTS
  );
  const stats = computeAdminStats(SAMPLE_ORDERS);

  it("menampilkan KPI, grafik produk terlaris, tab produk, dan unduh desain PNG pesanan", () => {
    render(
      <AdminDashboardView
        initialProducts={products}
        categories={DEMO_CATEGORIES}
        initialOrders={SAMPLE_ORDERS}
        stats={stats}
        isDemoData={true}
      />
    );

    expect(screen.getByText(/107\.000/)).toBeInTheDocument();
    expect(screen.getByText("Grafik Produk Terlaris")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Produk & Varian/i }));
    expect(screen.getByText("Kaos Cotton Combed 30s")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Pesanan & Desain/i }));
    expect(screen.getByText("KRS-20261230-001")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Unduh Desain PNG/i })
    ).toHaveAttribute("href", "data:image/png;base64,MOCK");
  });
});
