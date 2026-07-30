import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

const menu: { name: string; category: "tea" | "snack"; price: number; sortOrder: number }[] = [
  { name: "Tea", category: "tea", price: 15, sortOrder: 1 },
  { name: "Coffee", category: "tea", price: 15, sortOrder: 2 },
  { name: "Ginger Tea", category: "tea", price: 20, sortOrder: 3 },
  { name: "Cardamom Tea", category: "tea", price: 20, sortOrder: 4 },
  { name: "Black Tea", category: "tea", price: 15, sortOrder: 5 },
  { name: "Black Coffee", category: "tea", price: 15, sortOrder: 6 },
  { name: "Puffs", category: "snack", price: 25, sortOrder: 7 },
  { name: "Bajji", category: "snack", price: 20, sortOrder: 8 },
  { name: "Bonda", category: "snack", price: 15, sortOrder: 9 },
  { name: "Veg Roll", category: "snack", price: 30, sortOrder: 10 },
  { name: "Egg Roll", category: "snack", price: 35, sortOrder: 11 },
];

async function main() {
  for (const item of menu) {
    const existing = await prisma.product.findFirst({ where: { name: item.name } });
    if (existing) continue;
    await prisma.product.create({ data: item });
  }
  console.log(`Seeded ${menu.length} menu items (skipping ones that already exist).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
