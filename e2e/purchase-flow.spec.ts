import { expect, test } from "@playwright/test";

test("alur beli lengkap: katalog -> detail produk -> keranjang -> checkout -> pembayaran simulasi", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Kreasin" })).toBeVisible();

  // 1. Buka katalog
  await page.getByRole("link", { name: /Jelajahi Katalog/i }).click();
  await expect(page).toHaveURL(/\/katalog/);
  await expect(page.getByText("Kaos Cotton Combed 30s")).toBeVisible();

  // 2. Buka detail produk Kaos Cotton Combed 30s
  await page
    .locator("article", { hasText: "Kaos Cotton Combed 30s" })
    .getByRole("link", { name: /Lihat Detail/i })
    .click();
  await expect(page).toHaveURL(/\/produk\/kaos-cotton-combed-30s/);

  // 3. Pilih ukuran XL dan tambah ke keranjang
  await page.getByRole("button", { name: "XL" }).click();
  await page.getByRole("button", { name: /Tambah ke Keranjang/i }).click();
  await expect(
    page.getByRole("link", { name: /Lihat Keranjang/i })
  ).toBeVisible();

  // 4. Buka keranjang dan lanjut ke checkout
  await page.getByRole("link", { name: /Lihat Keranjang/i }).click();
  await expect(page).toHaveURL(/\/keranjang/);
  await expect(
    page.getByRole("link", { name: "Kaos Cotton Combed 30s" }).first()
  ).toBeVisible();
  await page.getByRole("link", { name: /Lanjut ke Checkout/i }).click();
  await expect(page).toHaveURL(/\/checkout/);

  // 5. Isi alamat pengiriman, pilih kurir, terapkan voucher, dan buka pembayaran simulasi
  await page.getByLabel("Nama Penerima").fill("Budi Santoso");
  await page.getByLabel("No. Handphone").fill("081234567890");
  await page
    .getByLabel("Alamat Lengkap")
    .fill("Jl. Merdeka No. 12, Kecamatan Coblong");
  await page.getByLabel("Kota / Kabupaten").fill("Bandung");
  await page.getByLabel("Kode Pos").fill("40132");

  await page.getByLabel(/JNE YES/i).click();

  await page.getByLabel("Kode Voucher").fill("WELCOME15");
  await page.getByRole("button", { name: "Terapkan" }).click();
  await expect(page.getByText(/Voucher WELCOME15 aktif/i)).toBeVisible();

  await page
    .getByRole("button", { name: /Lanjut ke Pembayaran Simulasi/i })
    .click();
  await expect(
    page.getByRole("heading", { name: /Simulasi Pembayaran \(Demo\)/i })
  ).toBeVisible();

  // 6. Simulasikan pembayaran berhasil
  await page
    .getByRole("button", { name: /Simulasikan Pembayaran Berhasil/i })
    .click();
  await expect(
    page.getByRole("heading", { name: /Pembayaran Simulasi Berhasil/i })
  ).toBeVisible();
  await expect(page.getByText(/KRS-DEMO-/)).toBeVisible();
});
