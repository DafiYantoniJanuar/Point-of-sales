"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Plus, Minus, Trash2, ShoppingCart, CheckCircle, Package, X } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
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

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(amount);
}

const CATEGORY_COLORS: Record<string, string> = {
  Makanan: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  Minuman: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Snack: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  Kebersihan: "bg-green-500/10 text-green-400 border-green-500/20",
  Perawatan: "bg-pink-500/10 text-pink-400 border-pink-500/20",
  Sembako: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [addedId, setAddedId] = useState<number | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const { items, addItem, removeItem, updateQuantity, clearCart, total, itemCount } = useCartStore();

  const fetchProducts = useCallback(async (q = "") => {
    setLoading(true);
    const res = await fetch(`/api/products?search=${encodeURIComponent(q)}`);
    const data = await res.json();
    setProducts(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    const t = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(t);
  }, [search, fetchProducts]);

  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) {
      toast("Stok habis!", "error");
      return;
    }
    addItem({ id: product.id, name: product.name, sku: product.sku, price: product.price, stock: product.stock });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 600);
  };

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity, price: i.price })),
          note: "Penjualan kasir",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout gagal");
      clearCart();
      setShowCheckoutModal(false);
      toast(`✅ Transaksi berhasil! Total: ${formatCurrency(total())}`, "success");
      fetchProducts(search);
    } catch (err: any) {
      toast(err.message || "Terjadi kesalahan", "error");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <PageWrapper>
      <div className="flex gap-6 h-[calc(100vh-64px)]">
        {/* LEFT — Product Grid */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Kasir / POS</h1>
              <p className="text-gray-400 text-sm mt-0.5">Pilih produk untuk ditambahkan ke keranjang</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk, SKU, atau kategori..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-800/70 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30 text-sm transition-all"
            />
          </div>

          {/* Product Grid */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-40">
                <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 pb-4">
                {products.map((product) => {
                  const inCart = items.find((i) => i.id === product.id);
                  const isAdded = addedId === product.id;
                  const catColor = CATEGORY_COLORS[product.category || ""] || "bg-gray-500/10 text-gray-400 border-gray-500/20";

                  return (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleAddToCart(product)}
                      className={`glass-card p-4 cursor-pointer transition-all duration-200 select-none ${
                        product.stock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : "hover:border-teal-500/30 hover:shadow-lg hover:shadow-teal-500/5"
                      } ${inCart ? "border-teal-500/40 bg-teal-500/5" : ""}`}
                    >
                      {/* Top */}
                      <div className="flex items-start justify-between mb-3">
                        <div className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${catColor}`}>
                          {product.category || "Umum"}
                        </div>
                        <AnimatePresence>
                          {isAdded && (
                            <motion.div
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ type: "spring", stiffness: 500, damping: 25 }}
                            >
                              <CheckCircle className="w-5 h-5 text-teal-400" />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Product info */}
                      <div className="mb-3">
                        <p className="text-white font-semibold text-sm leading-tight line-clamp-2">{product.name}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{product.sku}</p>
                      </div>

                      {/* Price & stock */}
                      <div className="flex items-end justify-between">
                        <p className="text-teal-400 font-bold text-base">{formatCurrency(product.price)}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          product.stock === 0
                            ? "bg-red-500/10 text-red-400"
                            : product.stock < 10
                            ? "bg-orange-500/10 text-orange-400"
                            : "bg-gray-700/60 text-gray-400"
                        }`}>
                          Stok: {product.stock}
                        </span>
                      </div>

                      {/* Cart quantity indicator */}
                      {inCart && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="mt-2 pt-2 border-t border-teal-500/20"
                        >
                          <p className="text-teal-400 text-xs font-medium">
                            {inCart.quantity}x di keranjang
                          </p>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
                {products.length === 0 && !loading && (
                  <div className="col-span-3 flex flex-col items-center justify-center py-16 text-gray-500">
                    <Package className="w-12 h-12 mb-3 opacity-30" />
                    <p>Produk tidak ditemukan</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Cart */}
        <div className="w-80 xl:w-96 flex flex-col glass-card p-0 overflow-hidden">
          {/* Cart header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-teal-400" />
              <span className="text-white font-semibold">Keranjang</span>
              <AnimatePresence>
                {itemCount() > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500 }}
                    className="w-5 h-5 rounded-full bg-teal-500 text-white text-xs font-bold flex items-center justify-center"
                  >
                    {itemCount()}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            {items.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-gray-500 hover:text-red-400 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Kosongkan
              </button>
            )}
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            <AnimatePresence>
              {items.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full py-16 text-gray-600"
                >
                  <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
                  <p className="text-sm">Keranjang kosong</p>
                  <p className="text-xs mt-1">Klik produk untuk menambahkan</p>
                </motion.div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -20, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className="flex items-center gap-3 py-3 border-b border-gray-800/50"
                  >
                    {/* Item info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{item.name}</p>
                      <p className="text-teal-400 text-xs">{formatCurrency(item.price)}</p>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-lg bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-3 h-3 text-white" />
                      </button>
                      <span className="text-white text-sm font-semibold w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                        className="w-6 h-6 rounded-lg bg-gray-700 hover:bg-gray-600 flex items-center justify-center transition-colors disabled:opacity-40"
                      >
                        <Plus className="w-3 h-3 text-white" />
                      </button>
                    </div>

                    {/* Subtotal & delete */}
                    <div className="text-right min-w-[70px]">
                      <p className="text-white text-sm font-semibold">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-gray-600 hover:text-red-400 transition-colors mt-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Cart footer */}
          <div className="px-5 py-4 border-t border-gray-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-white font-bold text-lg">{formatCurrency(total())}</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowCheckoutModal(true)}
              disabled={items.length === 0 || checkingOut}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold text-sm shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              {checkingOut ? "Memproses..." : "Checkout"}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Checkout Confirmation Modal */}
      <AnimatePresence>
        {showCheckoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setShowCheckoutModal(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <h3 className="text-lg font-bold text-white mb-1">Konfirmasi Checkout</h3>
              <p className="text-gray-400 text-sm mb-5">Periksa detail transaksi berikut:</p>

              <div className="space-y-2 mb-5 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-300">{item.name} x{item.quantity}</span>
                    <span className="text-white font-medium">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-800 pt-4 mb-5">
                <div className="flex justify-between">
                  <span className="text-gray-400 font-medium">Total Pembayaran</span>
                  <span className="text-teal-400 font-bold text-lg">{formatCurrency(total())}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCheckoutModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-all text-sm font-medium"
                >
                  Batal
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCheckout}
                  disabled={checkingOut}
                  className="flex-1 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white font-semibold text-sm transition-all disabled:opacity-50"
                >
                  {checkingOut ? "Memproses..." : "Bayar Sekarang"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageWrapper>
  );
}
