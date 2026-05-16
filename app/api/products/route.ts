import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/products
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    const products = await prisma.product.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search } },
              { sku: { contains: search } },
              { category: { contains: search } },
            ],
          }
        : {},
      orderBy: { name: "asc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengambil produk" }, { status: 500 });
  }
}

// POST /api/products - Create new product
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, sku, price, cost, stock, category } = body;

    if (!name || !sku || price == null || cost == null) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        sku,
        price: parseFloat(price),
        cost: parseFloat(cost),
        stock: parseInt(stock) || 0,
        category: category || null,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "SKU sudah digunakan" }, { status: 409 });
    }
    console.error(error);
    return NextResponse.json({ error: "Gagal membuat produk" }, { status: 500 });
  }
}

// PATCH /api/products - Update product
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, name, sku, price, cost, stock, category } = body;

    if (!id) {
      return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });
    }

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(sku && { sku }),
        ...(price != null && { price: parseFloat(price) }),
        ...(cost != null && { cost: parseFloat(cost) }),
        ...(stock != null && { stock: parseInt(stock) }),
        ...(category !== undefined && { category }),
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal mengupdate produk" }, { status: 500 });
  }
}
