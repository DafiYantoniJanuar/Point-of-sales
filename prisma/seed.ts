import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.transactionItem.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.product.deleteMany();

  // Create products
  const products = await Promise.all([
    prisma.product.create({
      data: { name: "Indomie Goreng", sku: "SKU-001", price: 3500, cost: 2500, stock: 100, category: "Makanan" },
    }),
    prisma.product.create({
      data: { name: "Aqua 600ml", sku: "SKU-002", price: 4000, cost: 2800, stock: 200, category: "Minuman" },
    }),
    prisma.product.create({
      data: { name: "Teh Botol Sosro", sku: "SKU-003", price: 5000, cost: 3500, stock: 150, category: "Minuman" },
    }),
    prisma.product.create({
      data: { name: "Pocari Sweat 500ml", sku: "SKU-004", price: 8000, cost: 5500, stock: 80, category: "Minuman" },
    }),
    prisma.product.create({
      data: { name: "Chitato Original", sku: "SKU-005", price: 12000, cost: 9000, stock: 60, category: "Snack" },
    }),
    prisma.product.create({
      data: { name: "Kopi Kapal Api", sku: "SKU-006", price: 2500, cost: 1800, stock: 120, category: "Minuman" },
    }),
    prisma.product.create({
      data: { name: "Sabun Lifebuoy", sku: "SKU-007", price: 6500, cost: 4500, stock: 90, category: "Kebersihan" },
    }),
    prisma.product.create({
      data: { name: "Shampo Pantene 170ml", sku: "SKU-008", price: 22000, cost: 16000, stock: 45, category: "Perawatan" },
    }),
    prisma.product.create({
      data: { name: "Beras Premium 5kg", sku: "SKU-009", price: 75000, cost: 60000, stock: 30, category: "Sembako" },
    }),
    prisma.product.create({
      data: { name: "Minyak Goreng 2L", sku: "SKU-010", price: 35000, cost: 28000, stock: 25, category: "Sembako" },
    }),
    prisma.product.create({
      data: { name: "Roti Tawar Sari Roti", sku: "SKU-011", price: 18000, cost: 13000, stock: 40, category: "Makanan" },
    }),
    prisma.product.create({
      data: { name: "Susu Ultra Milk 250ml", sku: "SKU-012", price: 7500, cost: 5500, stock: 70, category: "Minuman" },
    }),
  ]);

  console.log(`✅ Created ${products.length} products`);

  // Create sample PURCHASE transactions
  const purchase1 = await prisma.transaction.create({
    data: {
      type: "PURCHASE",
      totalAmount: 250000,
      note: "Restock mingguan",
      items: {
        create: [
          { productId: products[0].id, quantity: 50, priceAtTransaction: 2500 },
          { productId: products[1].id, quantity: 50, priceAtTransaction: 2800 },
        ],
      },
    },
  });

  const purchase2 = await prisma.transaction.create({
    data: {
      type: "PURCHASE",
      totalAmount: 180000,
      note: "Restock snack",
      items: {
        create: [
          { productId: products[4].id, quantity: 20, priceAtTransaction: 9000 },
        ],
      },
    },
  });

  // Create sample SALE transactions
  const sale1 = await prisma.transaction.create({
    data: {
      type: "SALE",
      totalAmount: 24500,
      note: "Penjualan kasir",
      items: {
        create: [
          { productId: products[0].id, quantity: 3, priceAtTransaction: 3500 },
          { productId: products[1].id, quantity: 2, priceAtTransaction: 4000 },
          { productId: products[5].id, quantity: 3, priceAtTransaction: 2500 },
        ],
      },
    },
  });

  const sale2 = await prisma.transaction.create({
    data: {
      type: "SALE",
      totalAmount: 57500,
      note: "Penjualan sore",
      items: {
        create: [
          { productId: products[8].id, quantity: 1, priceAtTransaction: 75000 },
          { productId: products[3].id, quantity: 2, priceAtTransaction: 8000 },
        ],
      },
    },
  });

  console.log("✅ Created sample transactions");
  console.log("🎉 Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
