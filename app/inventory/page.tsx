"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Boxes, Search, Plus, Edit2, X, Save, Package,
  TrendingUp, AlertTriangle, CheckCircle2, Filter,
} from "lucide-react";
import { toast } from "@/components/Toast";
import PageWrapper from "@/components/PageWrapper";

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(amount);
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
      <X className="w-3 h-3" /> Habis
    </span>
  );
  if (stock < 10) return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20">
      <AlertTriangle className="w-3 h-3" /> Rendah
    </span>
  );
  if (stock < 50) return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
      <TrendingUp className="w-3 h-3" /> Normal
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
      <CheckCircle2 className="w-3 h-3" /> Aman
    </span>
  );
}

const CATEGORIES = ["Semua", "Makanan", "Minuman", "Snack", "Kebersihan", "Perawatan", "Sembako"];

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [filterStock, setFilterStock] = useState("semua");
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", sku: "", price: "", cost: "", category: "", stock: "0" });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(Array.isArray(data) ? data : []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "Semua" || p.category === filterCategory;
    const matchStock =
      filterStock === "semua" ||
      (filterStock === "habis" && p.stock === 0) ||
      (filterStock === "rendah" && p.stock > 0 && p.stock < 10) ||
      (filterStock === "normal" && p.stock >= 10);
    return matchSearch && matchCat && matchStock;
  });

  const handleEdit = (product: Product) => {
    setEditProduct(product);
    setEditForm({
      name: product.name,
      sku: product.sku,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      category: product.category || "",
    });
  };

  const handleSave = async () => {
    if (!editProduct) return;
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editProduct.id, ...editForm }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast(`✅ Produk "${data.name}" berhasil diupdate`, "success");
      setEditProduct(null);
      fetchProducts();
    } catch (err: any) {
      toast(err.message || "Gagal mengupdate produk", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async () => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast(`✅ Produk "${data.name}" berhasil ditambahkan`, "success");
      setNewProduct({ name: "", sku: "", price: "", cost: "", category: "", stock: "0" });
      setShowAddModal(false);
      fetchProducts();
    } catch (err: any) {
      toast(err.message || "Gagal membuat produk", "error");
    }
  };

  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock < 10).length;
  const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);

  return (
    <PageWrapper>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Manajemen Inventori</h1>
            <p className="text-gray-400 text-sm mt-0.5">Kelola semua produk dan stok toko Anda</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white text-sm font-medium shadow-lg shadow-teal-500/25 transition-all hover:shadow-teal-500/40"
          >
            <Plus className="w-4 h-4" /> Tambah Produk
          </motion.button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Produk", value: `${products.length} SKU`, icon: Boxes, color: "from-teal-500 to-teal-600", glow: "shadow-teal-500/20" },
            { label: "Total Stok", value: `${totalStock} pcs`, icon: Package, color: "from-blue-500 to-blue-600", glow: "shadow-blue-500/20" },
            { label: "Nilai Inventori", value: formatCurrency(totalValue), icon: TrendingUp, color: "from-emerald-500 to-emerald-600", glow: "shadow-emerald-500/20" },
          ].map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass-card p-4 shadow-lg ${card.glow}`}
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3 shadow-lg`}>
                <card.icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-gray-400 text-xs mb-0.5">{card.label}</p>
              <p className="text-white font-bold text-lg">{card.value}</p>
              {card.label === "Total Produk" && lowStockCount > 0 && (
                <p className="text-orange-400 text-xs mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> {lowStockCount} stok rendah
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau SKU..."
              className="w-full pl-9 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-gray-500" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterCategory === cat
                    ? "bg-teal-500 text-white"
                    : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={filterStock}
            onChange={(e) => setFilterStock(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500"
          >
            <option value="semua">Semua Stok</option>
            <option value="habis">Stok Habis</option>
            <option value="rendah">Stok Rendah</option>
            <option value="normal">Stok Normal</option>
          </select>
        </div>

        {/* Product Table */}
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left px-5 py-4 text-gray-500 font-medium">Produk</th>
                  <th className="text-left px-5 py-4 text-gray-500 font-medium">SKU</th>
                  <th className="text-left px-5 py-4 text-gray-500 font-medium">Kategori</th>
                  <th className="text-right px-5 py-4 text-gray-500 font-medium">Harga Beli</th>
                  <th className="text-right px-5 py-4 text-gray-500 font-medium">Harga Jual</th>
                  <th className="text-right px-5 py-4 text-gray-500 font-medium">Margin</th>
                  <th className="text-center px-5 py-4 text-gray-500 font-medium">Stok</th>
                  <th className="text-center px-5 py-4 text-gray-500 font-medium">Status</th>
                  <th className="text-center px-5 py-4 text-gray-500 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center">
                      <div className="w-7 h-7 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-16 text-center text-gray-500">
                      <Package className="w-10 h-10 mx-auto mb-3 opacity-20" />
                      <p>Tidak ada produk ditemukan</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((product, i) => {
                    const margin = product.price - product.cost;
                    const marginPct = ((margin / product.cost) * 100).toFixed(1);
                    return (
                      <motion.tr
                        key={product.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <p className="text-white font-medium">{product.name}</p>
                        </td>
                        <td className="px-5 py-3.5 text-gray-400 font-mono text-xs">{product.sku}</td>
                        <td className="px-5 py-3.5">
                          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-lg">
                            {product.category || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right text-gray-400">{formatCurrency(product.cost)}</td>
                        <td className="px-5 py-3.5 text-right text-white font-medium">{formatCurrency(product.price)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <span className="text-emerald-400 text-xs font-medium">+{marginPct}%</span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className={`font-bold text-base ${
                            product.stock === 0 ? "text-red-400" :
                            product.stock < 10 ? "text-orange-400" : "text-white"
                          }`}>
                            {product.stock}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <StockBadge stock={product.stock} />
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleEdit(product)}
                            className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-teal-500/20 hover:text-teal-400 text-gray-400 flex items-center justify-center mx-auto transition-all"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {filtered.length > 0 && (
            <div className="px-5 py-3 border-t border-gray-800 text-xs text-gray-500">
              Menampilkan {filtered.length} dari {products.length} produk
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setEditProduct(null); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Edit2 className="w-4 h-4 text-teal-400" /> Edit Produk
                </h3>
                <button onClick={() => setEditProduct(null)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: "Nama Produk", key: "name", type: "text", col: "col-span-2" },
                  { label: "SKU", key: "sku", type: "text" },
                  { label: "Kategori", key: "category", type: "text" },
                  { label: "Harga Beli", key: "cost", type: "number" },
                  { label: "Harga Jual", key: "price", type: "number" },
                  { label: "Stok", key: "stock", type: "number", col: "col-span-2" },
                ].map((field) => (
                  <div key={field.key} className={field.col || ""}>
                    <label className="block text-xs text-gray-400 mb-1">{field.label}</label>
                    <input
                      type={field.type}
                      value={editForm[field.key as keyof typeof editForm] as string || ""}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, [field.key]: field.type === "number" ? parseFloat(e.target.value) : e.target.value }))}
                      className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setEditProduct(null)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-all text-sm font-medium"
                >
                  Batal
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Menyimpan..." : "Simpan"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Product Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowAddModal(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-teal-400" /> Tambah Produk Baru
                </h3>
                <button onClick={() => setShowAddModal(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: "Nama Produk", key: "name", type: "text", col: "col-span-2", placeholder: "Contoh: Aqua 600ml" },
                  { label: "SKU", key: "sku", type: "text", placeholder: "SKU-013" },
                  { label: "Kategori", key: "category", type: "text", placeholder: "Minuman" },
                  { label: "Harga Beli (Rp)", key: "cost", type: "number", placeholder: "2800" },
                  { label: "Harga Jual (Rp)", key: "price", type: "number", placeholder: "4000" },
                  { label: "Stok Awal", key: "stock", type: "number", col: "col-span-2", placeholder: "0" },
                ].map((field) => (
                  <div key={field.key} className={field.col || ""}>
                    <label className="block text-xs text-gray-400 mb-1">{field.label}</label>
                    <input
                      type={field.type}
                      value={newProduct[field.key as keyof typeof newProduct]}
                      onChange={(e) => setNewProduct((prev) => ({ ...prev, [field.key]: e.target.value }))}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 transition-all"
                    />
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-all text-sm font-medium"
                >
                  Batal
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCreateProduct}
                  className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Tambah Produk
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
