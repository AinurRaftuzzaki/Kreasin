"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from "lucide-react";
import type { CatalogProduct } from "@/features/catalog/types";
import type { OrderWithItems } from "@/features/orders/queries";
import {
  ALLOWED_ADMIN_STATUS_TRANSITIONS,
  ORDER_STATUS_META,
} from "@/features/orders/status";
import { formatRupiah } from "@/lib/format";
import type { CategoryRow, OrderStatus } from "@/types";
import type { AdminDashboardStats } from "../analytics";

interface AdminDashboardViewProps {
  initialProducts: CatalogProduct[];
  categories: CategoryRow[];
  initialOrders: OrderWithItems[];
  stats: AdminDashboardStats;
  isDemoData: boolean;
}

type AdminTab = "overview" | "products" | "orders";

export function AdminDashboardView({
  initialProducts,
  categories,
  initialOrders,
  stats,
  isDemoData,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<CatalogProduct[]>(initialProducts);
  const [orders, setOrders] = useState<OrderWithItems[]>(initialOrders);
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form tambah produk sederhana
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newCategoryId, setNewCategoryId] = useState(categories[0]?.id ?? "");
  const [newBasePrice, setNewBasePrice] = useState("89000");
  const [newSku, setNewSku] = useState("");
  const [newColor, setNewColor] = useState("Hitam");
  const [newColorHex, setNewColorHex] = useState("#18181b");
  const [newSize, setNewSize] = useState("M");
  const [newStock, setNewStock] = useState("20");
  const [newMockupUrl, setNewMockupUrl] = useState("");

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const maxSold = Math.max(1, ...stats.topProducts.map((p) => p.quantitySold));

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        categoryId: newCategoryId,
        name: newName,
        slug:
          newSlug ||
          newName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        basePrice: Number(newBasePrice) || 0,
        isCustomizable: true,
        initialVariant: {
          sku: newSku,
          colorName: newColor,
          colorHex: newColorHex,
          size: newSize,
          stock: Number(newStock) || 0,
          priceAdjustment: 0,
          frontMockupUrl: newMockupUrl.trim() || null,
        },
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Gagal menambahkan produk.");
      return;
    }

    setFeedback(
      "Produk baru berhasil ditambahkan. Muat ulang halaman untuk melihat daftar terbaru."
    );
    setShowCreateForm(false);
    setNewName("");
    setNewSlug("");
    setNewSku("");
  };

  const handleArchiveProduct = async (productId: string) => {
    setError(null);
    setFeedback(null);
    const res = await fetch(
      `/api/admin/products/${encodeURIComponent(productId)}`,
      {
        method: "DELETE",
      }
    );
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Gagal mengarsipkan produk.");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setFeedback("Produk berhasil diarsipkan.");
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    nextStatus: OrderStatus
  ) => {
    setError(null);
    setFeedback(null);
    const res = await fetch(
      `/api/admin/orders/${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      }
    );
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Gagal mengubah status pesanan.");
      return;
    }
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setFeedback(
      `Status pesanan diperbarui ke ${ORDER_STATUS_META[nextStatus].label}.`
    );
  };

  return (
    <div className="space-y-6">
      {isDemoData ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Mode demo aktif. Hubungkan Supabase di{" "}
          <code className="font-mono font-semibold">.env.local</code> untuk
          menyimpan perubahan CRUD admin ke database.
        </div>
      ) : null}

      {/* Tab Navigasi Admin */}
      <div
        role="tablist"
        aria-label="Navigasi dashboard admin"
        className="flex flex-wrap gap-2 border-b border-zinc-200 pb-4"
      >
        {(
          [
            { id: "overview", label: "Ringkasan & Grafik" },
            { id: "products", label: `Produk & Varian (${products.length})` },
            { id: "orders", label: `Pesanan & Desain (${orders.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-zinc-900 text-white"
                : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      {feedback ? (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {feedback}
        </div>
      ) : null}

      {/* TAB 1: Ringkasan & Grafik */}
      {activeTab === "overview" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>Total Pendapatan</span>
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-zinc-900">
                {formatRupiah(stats.totalRevenue)}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>Jumlah Pesanan</span>
                <ShoppingBag className="h-4 w-4 text-zinc-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-zinc-900">
                {stats.totalOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>Perlu Diproses</span>
                <Package className="h-4 w-4 text-sky-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-zinc-900">
                {stats.processingOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
                <span>Produk Aktif</span>
                <BarChart3 className="h-4 w-4 text-zinc-600" />
              </div>
              <p className="mt-2 text-2xl font-bold text-zinc-900">
                {products.length}
              </p>
            </div>
          </div>

          {/* Grafik Produk Terlaris */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="text-base font-bold text-zinc-900">
              Grafik Produk Terlaris
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Berdasarkan total unit terjual dari pesanan yang telah dibayar.
            </p>

            {stats.topProducts.length === 0 ? (
              <p className="py-10 text-center text-sm text-zinc-500">
                Belum ada data penjualan untuk ditampilkan.
              </p>
            ) : (
              <div className="mt-6 space-y-4">
                {stats.topProducts.map((item) => {
                  const pct = Math.round((item.quantitySold / maxSold) * 100);
                  return (
                    <div key={item.productId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-zinc-900">
                          {item.productName}
                        </span>
                        <span className="text-xs text-zinc-600">
                          <strong>{item.quantitySold} pcs</strong> ·{" "}
                          {formatRupiah(item.revenue)}
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full bg-zinc-900 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 2: Produk & Varian */}
      {activeTab === "products" ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900">
              Daftar Produk &amp; Varian
            </h2>
            <button
              type="button"
              onClick={() => setShowCreateForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Produk
            </button>
          </div>

          {showCreateForm ? (
            <form
              onSubmit={handleCreateProduct}
              className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-200 bg-white p-6 sm:grid-cols-2"
            >
              <input
                type="text"
                required
                placeholder="Nama Produk"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Slug (opsional, otomatis dari nama)"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <select
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(e.target.value)}
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min={0}
                placeholder="Harga Dasar (Rp)"
                value={newBasePrice}
                onChange={(e) => setNewBasePrice(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="SKU Varian Awal (mis. KCC-BLK-M)"
                value={newSku}
                onChange={(e) => setNewSku(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Warna"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm"
                />
                <input
                  type="color"
                  aria-label="Warna hex"
                  value={newColorHex}
                  onChange={(e) => setNewColorHex(e.target.value)}
                  className="h-10 w-12 rounded-lg border border-zinc-300 p-0.5"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Ukuran (mis. M)"
                value={newSize}
                onChange={(e) => setNewSize(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                required
                min={0}
                placeholder="Stok Awal"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
              <input
                type="url"
                placeholder="URL Gambar Mockup (opsional)"
                value={newMockupUrl}
                onChange={(e) => setNewMockupUrl(e.target.value)}
                className="rounded-xl border border-zinc-300 px-3 py-2 text-sm sm:col-span-2"
              />
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          ) : null}

          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600">
                <tr>
                  <th className="px-5 py-3">Produk</th>
                  <th className="px-5 py-3">Kategori</th>
                  <th className="px-5 py-3">Harga Dasar</th>
                  <th className="px-5 py-3">Varian &amp; Stok</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3.5 font-semibold text-zinc-900">
                      {p.name}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-600">
                      {p.category.name}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-zinc-900">
                      {formatRupiah(p.base_price)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-zinc-600">
                      {p.variants.length} varian · Total {p.totalStock} pcs
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleArchiveProduct(p.id)}
                        aria-label={`Arsipkan ${p.name}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Arsipkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* TAB 3: Pesanan & Desain Pelanggan */}
      {activeTab === "orders" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "all", label: "Semua" },
                { key: "processing", label: "Diproses" },
                { key: "shipped", label: "Dikirim" },
                { key: "completed", label: "Selesai" },
                { key: "payment_failed", label: "Gagal" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setOrderStatusFilter(f.key)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                  orderStatusFilter === f.key
                    ? "bg-zinc-900 text-white"
                    : "border border-zinc-200 bg-white text-zinc-700"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
              Belum ada pesanan untuk filter ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const allowedNext =
                  ALLOWED_ADMIN_STATUS_TRANSITIONS[order.status];

                return (
                  <article
                    key={order.id}
                    className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-sm font-bold text-zinc-900">
                          {order.order_number}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-zinc-900">
                          {formatRupiah(order.total_amount)}
                        </span>
                        {allowedNext.length > 0 ? (
                          <select
                            aria-label={`Ubah status ${order.order_number}`}
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                void handleUpdateOrderStatus(
                                  order.id,
                                  e.target.value as OrderStatus
                                );
                              }
                            }}
                            className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium"
                          >
                            <option value="">Ubah Status...</option>
                            {allowedNext.map((st) => (
                              <option key={st} value={st}>
                                {ORDER_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        ) : null}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-500">
                      Penerima: {order.shipping_name} ({order.shipping_city}) ·{" "}
                      {order.courier_code} {order.courier_service}
                    </p>

                    <div className="divide-y divide-zinc-100 border-t border-zinc-100 pt-2">
                      {order.order_items.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-zinc-900">
                              {item.product_name} ({item.variant_label}) ×{" "}
                              {item.quantity}
                            </p>
                          </div>
                          {item.front_render_url ? (
                            <a
                              href={item.front_render_url}
                              download={`${order.order_number}-${item.id}.png`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 font-semibold text-zinc-800 hover:bg-zinc-100"
                            >
                              <Download
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Unduh Desain PNG
                            </a>
                          ) : (
                            <span className="text-zinc-400">
                              Tanpa desain kustom
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
