import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./schemas";

describe("Auth schemas", () => {
  it("menerima input login yang valid", () => {
    const result = loginSchema.safeParse({
      email: "budi@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("menolak email login yang tidak valid", () => {
    const result = loginSchema.safeParse({
      email: "bukan-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });

  it("menolak pendaftaran jika konfirmasi kata sandi tidak cocok", () => {
    const result = registerSchema.safeParse({
      fullName: "Budi Santoso",
      email: "budi@example.com",
      password: "password123",
      confirmPassword: "berbeda",
    });
    expect(result.success).toBe(false);
  });

  it("menerima pendaftaran yang valid", () => {
    const result = registerSchema.safeParse({
      fullName: "Budi Santoso",
      email: "budi@example.com",
      password: "password123",
      confirmPassword: "password123",
    });
    expect(result.success).toBe(true);
  });
});
