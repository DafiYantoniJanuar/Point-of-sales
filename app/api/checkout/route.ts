import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/checkout
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items, note } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 });
    }

    // Validate stock availability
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

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stok ${product.name} tidak cukup (tersedia: ${product.stock})` },
          { status: 400 }
        );
      }
    }

    // Calculate total
    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    // Create transaction with items & reduce stock in a single transaction
    const transaction = await prisma.$transaction(async (tx) => {
      // Create the transaction
      const sale = await tx.transaction.create({
        data: {
          type: "SALE",
          totalAmount,
          note: note || null,
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              priceAtTransaction: item.price,
            })),
          },
        },
        include: { items: true },
      });

      // Reduce stock for each item
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return sale;
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memproses transaksi" }, { status: 500 });
  }
}
