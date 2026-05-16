"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PackagePlus, Search, Plus, Trash2, ShoppingBag,
  ChevronDown, Calendar, ArrowDownRight,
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
}

interface PurchaseItem {
  productId: number;
  productName: string;
  quantity: number;
  cost: number;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(amount);
}

export default function PurchasesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchProduct, setSearchProduct] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [customCost, setCustomCost] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // New product form
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", sku: "", price: "", cost: "", category: "", stock: "0" });

  const fetchProducts = useCallback(async () => {
    const res = await fetch("/api/products");
    const data = await res.json();
    setProducts(data);
  }, []);

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    const res = await fetch("/api/purchase");
    const data = await res.json();
    setHistory(data);
    setLoadingHistory(false);
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchHistory();
  }, [fetchProducts, fetchHistory]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const handleAddItem = () => {
    if (!selectedProduct) return;
    const cost = parseFloat(customCost) || selectedProduct.cost;
    const existing = purchaseItems.find((i) => i.productId === selectedProduct.id);
    if (existing) {
      setPurchaseItems((prev) =>
        prev.map((i) =>
          i.productId === selectedProduct.id
            ? { ...i, quantity: i.quantity + quantity, cost }
            : i
        )
      );
    } else {
      setPurchaseItems((prev) => [
        ...prev,
        {
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          quantity,
          cost,
        },
      ]);
    }
    setSelectedProduct(null);
    setSearchProduct("");
    setQuantity(1);
    setCustomCost("");
  };

  const handleRemoveItem = (productId: number) => {
    setPurchaseItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const total = purchaseItems.reduce((sum, i) => sum + i.cost * i.quantity, 0);

  const handleSubmit = async () => {
    if (purchaseItems.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: purchaseItems, note }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal");
      setPurchaseItems([]);
      setNote("");
      toast(`✅ Pembelian berhasil! Total: ${formatCurrency(total)}`, "success");
      fetchProducts();
      fetchHistory();
    } catch (err: any) {
      toast(err.message || "Terjadi kesalahan", "error");
    } finally {
      setSubmitting(false);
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
      setShowNewProduct(false);
      fetchProducts();
    } catch (err: any) {
      toast(err.message || "Gagal membuat produk", "error");
    }
  };

  return (
    <PageWrapper>
      <div className="space-y-6 max-w-5xl">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Pembelian / Restock</h1>
            <p className="text-gray-400 text-sm mt-0.5">Tambah stok produk atau daftarkan produk baru</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowNewProduct(!showNewProduct)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-all"
          >
            <Plus className="w-4 h-4" />
            Produk Baru
          </motion.button>
        </div>

        {/* New Product Form */}
        <AnimatePresence>
          {showNewProduct && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-card p-5 border border-violet-500/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <PackagePlus className="w-4 h-4 text-violet-400" /> Tambah Produk Baru
                </h3>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { label: "Nama Produk", key: "name", placeholder: "Indomie Goreng" },
                    { label: "SKU", key: "sku", placeholder: "SKU-XXX" },
                    { label: "Harga Jual", key: "price", placeholder: "5000", type: "number" },
                    { label: "Harga Beli", key: "cost", placeholder: "3500", type: "number" },
                    { label: "Kategori", key: "category", placeholder: "Makanan" },
                    { label: "Stok Awal", key: "stock", placeholder: "0", type: "number" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-xs text-gray-400 mb-1">{field.label}</label>
                      <input
                        type={field.type || "text"}
                        value={newProduct[field.key as keyof typeof newProduct]}
                        onChange={(e) => setNewProduct((prev) => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-3">
                  <button onClick={() => setShowNewProduct(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                    Batal
                  </button>
                  <button
                    onClick={handleCreateProduct}
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-sm font-medium transition-all"
                  >
                    Simpan Produk
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Purchase Form */}
        <div className="glass-card p-5">
          <h2 className="text-white font-semibold mb-4">Form Restock</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            {/* Product search */}
            <div className="relative md:col-span-1">
              <label className="block text-xs text-gray-400 mb-1">Produk</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={selectedProduct ? selectedProduct.name : searchProduct}
                  onChange={(e) => { setSearchProduct(e.target.value); setSelectedProduct(null); setShowProductDropdown(true); }}
                  onFocus={() => setShowProductDropdown(true)}
                  placeholder="Cari produk..."
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-teal-500"
                />
                <AnimatePresence>
                  {showProductDropdown && !selectedProduct && filteredProducts.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="absolute top-full mt-1 left-0 right-0 bg-gray-800 border border-gray-700 rounded-xl shadow-xl z-50 max-h-48 overflow-y-auto"
                    >
                      {filteredProducts.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => { setSelectedProduct(p); setSearchProduct(p.name); setCustomCost(p.cost.toString()); setShowProductDropdown(false); }}
                          className="w-full px-3 py-2.5 text-left text-sm hover:bg-gray-700 transition-colors"
                        >
                          <span className="text-white">{p.name}</span>
                          <span className="text-gray-500 text-xs ml-2">({p.sku}) — Stok: {p.stock}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Jumlah</label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500"
              />
            </div>

            {/* Cost */}
            <div>
              <label className="block text-xs text-gray-400 mb-1">Harga Beli (Rp)</label>
              <input
                type="number"
                min={0}
                value={customCost}
                onChange={(e) => setCustomCost(e.target.value)}
                placeholder={selectedProduct ? selectedProduct.cost.toString() : "0"}
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleAddItem}
            disabled={!selectedProduct}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" /> Tambah ke Daftar
          </motion.button>
        </div>

        {/* Purchase Items List */}
        <AnimatePresence>
          {purchaseItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="glass-card overflow-hidden"
            >
              <div className="p-5 border-b border-gray-800">
                <h2 className="text-white font-semibold">Daftar Pembelian ({purchaseItems.length} item)</h2>
              </div>
              <div className="divide-y divide-gray-800/50">
                {purchaseItems.map((item, i) => (
                  <motion.div
                    key={item.productId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-4 px-5 py-3.5"
                  >
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{item.productName}</p>
                      <p className="text-gray-500 text-xs">{formatCurrency(item.cost)} / item</p>
                    </div>
                    <p className="text-gray-400 text-sm">x{item.quantity}</p>
                    <p className="text-white font-semibold text-sm w-28 text-right">{formatCurrency(item.cost * item.quantity)}</p>
                    <button onClick={() => handleRemoveItem(item.productId)} className="text-gray-600 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>

              {/* Total & Note & Submit */}
              <div className="p-5 border-t border-gray-800 space-y-4">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Catatan (opsional)..."
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-teal-500"
                />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Pembelian</p>
                    <p className="text-white font-bold text-xl">{formatCurrency(total)}</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-400 hover:to-teal-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-teal-500/25 transition-all disabled:opacity-50"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {submitting ? "Menyimpan..." : "Simpan Pembelian"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Purchase History */}
        <div className="glass-card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-violet-400" />
            <h2 className="text-white font-semibold">Riwayat Pembelian</h2>
          </div>
          {loadingHistory ? (
            <div className="flex justify-center py-10">
              <div className="w-7 h-7 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>Belum ada riwayat pembelian</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-800/50">
              {history.map((tx: any) => (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="px-5 py-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                        <ArrowDownRight className="w-3 h-3" /> Pembelian #{tx.id}
                      </span>
                      <span className="text-gray-500 text-xs">
                        {new Date(tx.createdAt).toLocaleString("id-ID", {
                          day: "2-digit", month: "short", year: "numeric",
                          hour: "2-digit", minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <span className="text-white font-semibold">{formatCurrency(tx.totalAmount)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tx.items?.map((item: any) => (
                      <span key={item.id} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-lg">
                        {item.product?.name} x{item.quantity}
                      </span>
                    ))}
                  </div>
                  {tx.note && <p className="text-gray-500 text-xs mt-1.5">📝 {tx.note}</p>}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
