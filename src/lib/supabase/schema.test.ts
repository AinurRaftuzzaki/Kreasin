import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const rootDir = path.resolve(import.meta.dirname, "../../..");

const EXPECTED_TABLES = [
  "profiles",
  "categories",
  "products",
  "product_variants",
  "designs",
  "cart_items",
  "vouchers",
  "orders",
  "order_items",
];

describe("Supabase schema, RLS, and seed", () => {
  const schemaSql = fs.readFileSync(
    path.join(rootDir, "supabase/migrations/20261229000001_initial_schema.sql"),
    "utf8"
  );
  const rlsSql = fs.readFileSync(
    path.join(
      rootDir,
      "supabase/migrations/20261229000002_rls_and_storage.sql"
    ),
    "utf8"
  );
  const seedSql = fs.readFileSync(
    path.join(rootDir, "supabase/seed.sql"),
    "utf8"
  );
  const rpcSql = fs.readFileSync(
    path.join(
      rootDir,
      "supabase/migrations/20261230000003_atomic_order_rpc.sql"
    ),
    "utf8"
  );

  it("mendefinisikan seluruh tabel utama dan constraint stok non-negatif", () => {
    for (const table of EXPECTED_TABLES) {
      expect(schemaSql).toContain(`create table public.${table}`);
    }
    expect(schemaSql).toContain(
      "stock integer not null default 0 check (stock >= 0)"
    );
  });

  it("mengaktifkan RLS pada seluruh tabel dan membuat bucket storage", () => {
    for (const table of EXPECTED_TABLES) {
      expect(rlsSql).toContain(
        `alter table public.${table} enable row level security;`
      );
    }
    expect(rlsSql).toContain("'product-mockups'");
    expect(rlsSql).toContain("'design-assets'");
    expect(rlsSql).toContain("'design-renders'");
  });

  it("menyediakan seed data kategori, produk, varian, dan voucher", () => {
    expect(seedSql).toContain("insert into public.categories");
    expect(seedSql).toContain("insert into public.products");
    expect(seedSql).toContain("insert into public.product_variants");
    expect(seedSql).toContain("insert into public.vouchers");
  });

  it("menyediakan fungsi RPC atomik create_order_atomic dengan row locking", () => {
    expect(rpcSql).toContain(
      "create or replace function public.create_order_atomic"
    );
    expect(rpcSql).toContain("for update of pv");
    expect(rpcSql).toContain("set stock = stock - v_item.quantity");
  });
});
