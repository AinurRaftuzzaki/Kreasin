import { describe, expect, it } from "vitest";
import {
  canCustomerConfirmReceived,
  canTransitionOrderStatus,
  ORDER_STATUS_META,
} from "./status";

describe("Order status flow", () => {
  it("mengizinkan transisi status admin yang valid dan menolak yang tidak valid", () => {
    expect(canTransitionOrderStatus("processing", "shipped")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "completed")).toBe(true);
    expect(canTransitionOrderStatus("completed", "processing")).toBe(false);
    expect(canTransitionOrderStatus("payment_failed", "shipped")).toBe(false);
  });

  it("hanya mengizinkan pembeli mengonfirmasi penerimaan saat status shipped", () => {
    expect(canCustomerConfirmReceived("shipped")).toBe(true);
    expect(canCustomerConfirmReceived("processing")).toBe(false);
    expect(canCustomerConfirmReceived("completed")).toBe(false);
  });

  it("menyediakan label Bahasa Indonesia untuk seluruh status", () => {
    expect(ORDER_STATUS_META.processing.label).toBe("Diproses");
    expect(ORDER_STATUS_META.shipped.label).toBe("Dikirim");
    expect(ORDER_STATUS_META.completed.label).toBe("Selesai");
  });
});
