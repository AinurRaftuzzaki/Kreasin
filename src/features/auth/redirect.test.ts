import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "./redirect";

describe("getSafeRedirectPath", () => {
  it("mengembalikan path relatif internal yang aman", () => {
    expect(getSafeRedirectPath("/desain-saya")).toBe("/desain-saya");
    expect(getSafeRedirectPath("/admin?tab=orders")).toBe("/admin?tab=orders");
  });

  it("menolak URL eksternal atau protocol-relative untuk mencegah open redirect", () => {
    expect(getSafeRedirectPath("https://evil.com")).toBe("/");
    expect(getSafeRedirectPath("//evil.com")).toBe("/");
    expect(getSafeRedirectPath("")).toBe("/");
    expect(getSafeRedirectPath(null)).toBe("/");
  });
});
