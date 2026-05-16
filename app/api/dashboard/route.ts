import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Total penjualan
    const salesAgg = await prisma.transaction.aggregate({
      where: { type: "SALE" },
      _sum: { totalAmount: true },
      _count: true,
    });

    // Total pembelian
    const purchaseAgg = await prisma.transaction.aggregate({
      where: { type: "PURCHASE" },
      _sum: { totalAmount: true },
      _count: true,
    });

    // Total stok & produk
    const productsAgg = await prisma.product.aggregate({
      _sum: { stock: true },
      _count: true,
    });

    // Low stock products (< 10)
    const lowStockCount = await prisma.product.count({
      where: { stock: { lt: 10 } },
    });

    // Recent transactions (last 10)
    const recentTransactions = await prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        items: {
          include: { product: { select: { name: true } } },
        },
      },
    });

    // Daily sales for chart (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const recentSales = await prisma.transaction.findMany({
      where: {
        type: "SALE",
        createdAt: { gte: sevenDaysAgo },
      },
      orderBy: { createdAt: "asc" },
    });

    const recentPurchases = await prisma.transaction.findMany({
      where: {
        type: "PURCHASE",
        createdAt: { gte: sevenDaysAgo },
      },
      orderBy: { createdAt: "asc" },
    });

    // Build chart data (last 7 days)
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const label = date.toLocaleDateString("id-ID", { weekday: "short", day: "numeric" });

      const daySales = recentSales
        .filter((t) => t.createdAt.toISOString().split("T")[0] === dateStr)
        .reduce((sum, t) => sum + t.totalAmount, 0);

      const dayPurchases = recentPurchases
        .filter((t) => t.createdAt.toISOString().split("T")[0] === dateStr)
        .reduce((sum, t) => sum + t.totalAmount, 0);

      chartData.push({ date: label, penjualan: daySales, pembelian: dayPurchases });
    }

    return NextResponse.json({
      totalSales: salesAgg._sum.totalAmount || 0,
      totalSalesCount: salesAgg._count,
      totalPurchases: purchaseAgg._sum.totalAmount || 0,
      totalPurchasesCount: purchaseAgg._count,
      totalProducts: productsAgg._count,
      totalStock: productsAgg._sum.stock || 0,
      lowStockCount,
      recentTransactions,
      chartData,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil data dashboard" }, { status: 500 });
  }
}
