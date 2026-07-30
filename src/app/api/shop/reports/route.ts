import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function dayRange(dateStr: string) {
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

function monthRange(monthStr: string) {
  const start = new Date(`${monthStr}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") === "monthly" ? "monthly" : "daily";

  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = today.slice(0, 7);

  const { start, end } =
    type === "monthly"
      ? monthRange(searchParams.get("month") || thisMonth)
      : dayRange(searchParams.get("date") || today);

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: start, lt: end } },
    include: { items: true },
    orderBy: { createdAt: "asc" },
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalBills = orders.length;
  const totalItemsSold = orders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  const byProduct = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const order of orders) {
    for (const item of order.items) {
      const key = item.productId ?? item.productName;
      const entry = byProduct.get(key) ?? { name: item.productName, quantity: 0, revenue: 0 };
      entry.quantity += item.quantity;
      entry.revenue += item.lineTotal;
      byProduct.set(key, entry);
    }
  }
  const breakdown = Array.from(byProduct.values()).sort((a, b) => b.quantity - a.quantity);

  return NextResponse.json({
    type,
    range: { start, end },
    totalRevenue,
    totalBills,
    totalItemsSold,
    breakdown,
  });
}
