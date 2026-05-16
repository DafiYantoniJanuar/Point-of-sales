"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp, TrendingDown, Package, AlertTriangle,
  ShoppingBag, Receipt, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";
import PageWrapper from "@/components/PageWrapper";

interface DashboardData {
  totalSales: number;
  totalSalesCount: number;
  totalPurchases: number;
  totalPurchasesCount: number;
  totalProducts: number;
  totalStock: number;
  lowStockCount: number;
  chartData: { date: string; penjualan: number; pembelian: number }[];
  recentTransactions: any[];
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    if (end === 0) return;
    const duration = 1200;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setDisplay(end);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{formatCurrency(display)}</>;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: "easeOut" },
  }),
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const profit = (data?.totalSales || 0) - (data?.totalPurchases || 0);

  const stats = [
    {
      label: "Total Penjualan",
      value: data?.totalSales || 0,
      count: `${data?.totalSalesCount || 0} transaksi`,
      icon: TrendingUp,
      color: "from-teal-500 to-teal-600",
      glow: "shadow-teal-500/20",
      trend: "+",
    },
    {
      label: "Total Pembelian",
      value: data?.totalPurchases || 0,
      count: `${data?.totalPurchasesCount || 0} transaksi`,
      icon: TrendingDown,
      color: "from-violet-500 to-violet-600",
      glow: "shadow-violet-500/20",
      trend: "-",
    },
    {
      label: "Laba Kotor",
      value: profit,
      count: "estimasi keuntungan",
      icon: Receipt,
      color: profit >= 0 ? "from-emerald-500 to-emerald-600" : "from-red-500 to-red-600",
      glow: profit >= 0 ? "shadow-emerald-500/20" : "shadow-red-500/20",
      trend: profit >= 0 ? "+" : "-",
    },
    {
      label: "Total Stok",
      value: null,
      displayValue: `${data?.totalStock || 0} pcs`,
      count: `${data?.lowStockCount || 0} produk stok rendah`,
      icon: Package,
      color: "from-orange-500 to-orange-600",
      glow: "shadow-orange-500/20",
      warn: (data?.lowStockCount || 0) > 0,
    },
  ];

  if (loading) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Ringkasan performa toko Anda</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className={`glass-card p-5 shadow-lg ${stat.glow}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                {stat.warn && (
                  <span className="flex items-center gap-1 text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-full px-2 py-0.5">
                    <AlertTriangle className="w-3 h-3" /> Perhatian
                  </span>
                )}
              </div>
              <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-white">
                {stat.displayValue || (stat.value !== null ? <AnimatedNumber value={Math.abs(stat.value)} /> : "—")}
              </p>
              <p className="text-xs text-gray-500 mt-1">{stat.count}</p>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-white">Grafik 7 Hari Terakhir</h2>
              <p className="text-gray-500 text-sm">Penjualan vs Pembelian</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data?.chartData || []} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: "#64748b", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, color: "#f1f5f9" }}
                formatter={(v: any) => [formatCurrency(v), ""]}
              />
              <Legend wrapperStyle={{ color: "#94a3b8", fontSize: 12 }} />
              <Bar dataKey="penjualan" fill="#14b8a6" radius={[6, 6, 0, 0]} name="Penjualan" />
              <Bar dataKey="pembelian" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="Pembelian" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="glass-card p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Transaksi Terbaru</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left pb-3 font-medium">ID</th>
                  <th className="text-left pb-3 font-medium">Tipe</th>
                  <th className="text-left pb-3 font-medium">Items</th>
                  <th className="text-right pb-3 font-medium">Total</th>
                  <th className="text-right pb-3 font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {(data?.recentTransactions || []).map((tx: any) => (
                  <tr key={tx.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 text-gray-400">#{tx.id}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                        tx.type === "SALE"
                          ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                          : "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                      }`}>
                        {tx.type === "SALE"
                          ? <><ArrowUpRight className="w-3 h-3" /> Penjualan</>
                          : <><ArrowDownRight className="w-3 h-3" /> Pembelian</>
                        }
                      </span>
                    </td>
                    <td className="py-3 text-gray-400">{tx.items?.length || 0} item</td>
                    <td className="py-3 text-right font-medium text-white">
                      {formatCurrency(tx.totalAmount)}
                    </td>
                    <td className="py-3 text-right text-gray-500">
                      {new Date(tx.createdAt).toLocaleString("id-ID", {
                        day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
                {!(data?.recentTransactions?.length) && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500">
                      Belum ada transaksi
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
