import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = Math.min(Number(searchParams.get("limit")) || 50, 200);

  const where: Record<string, unknown> = {};
  if (from || to) {
    const createdAt: Record<string, Date> = {};
    if (from) createdAt.gte = new Date(from);
    if (to) createdAt.lte = new Date(to);
    where.createdAt = createdAt;
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { items: true },
  });

  return NextResponse.json({ orders });
}

type CartItem = { productId: string; quantity: number };

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const items: CartItem[] = Array.isArray(body?.items) ? body.items : [];
  if (items.length === 0) {
    return NextResponse.json({ error: "At least one item is required" }, { status: 400 });
  }
  for (const item of items) {
    if (typeof item.productId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return NextResponse.json({ error: "Invalid item in cart" }, { status: 400 });
    }
  }

  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const missing = items.find((i) => !productMap.has(i.productId));
  if (missing) {
    return NextResponse.json({ error: "One or more items are no longer available" }, { status: 400 });
  }

  const lineItems = items.map((item) => {
    const product = productMap.get(item.productId)!;
    return {
      productId: product.id,
      productName: product.name,
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
    };
  });
  const total = lineItems.reduce((sum, li) => sum + li.lineTotal, 0);

  const order = await prisma.order.create({
    data: {
      total,
      items: { create: lineItems },
    },
    include: { items: true },
  });

  return NextResponse.json({ order }, { status: 201 });
}
