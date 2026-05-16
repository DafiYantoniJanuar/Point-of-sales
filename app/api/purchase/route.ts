import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/purchase - Get purchase history
export async function GET() {
  try {
    const purchases = await prisma.transaction.findMany({
      where: { type: "PURCHASE" },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json(purchases);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil data pembelian" }, { status: 500 });
  }
}

// POST /api/purchase - Create PURCHASE and increment stock
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, note } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Item pembelian kosong" }, { status: 400 });
    }

    // Validate products exist
    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        return NextResponse.json(
          { error: `Produk ID ${item.productId} tidak ditemukan` },
          { status: 404 }
        );
      }
    }

    const totalAmount = items.reduce(
      (sum: number, item: { cost: number; quantity: number }) =>
        sum + item.cost * item.quantity,
      0
    );

    const transaction = await prisma.$transaction(async (tx) => {
      const purchase = await tx.transaction.create({
        data: {
          type: "PURCHASE",
          totalAmount,
          note: note || null,
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              priceAtTransaction: item.cost,
            })),
          },
        },
        include: { items: true },
      });

      // Increment stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return purchase;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memproses pembelian" }, { status: 500 });
  }
}
