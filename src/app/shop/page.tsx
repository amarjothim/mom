import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/shop";

export const dynamic = "force-dynamic";

export default async function ShopDashboardPage() {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  const todaysOrders = await prisma.order.findMany({
    where: { createdAt: { gte: start, lt: end } },
    include: { items: true },
  });
  const todaysRevenue = todaysOrders.reduce((sum, o) => sum + o.total, 0);
  const todaysItems = todaysOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tea Shop</h1>
          <p className="mt-1 text-sm text-neutral-500">Billing and daily sales overview</p>
        </div>
        <Link
          href="/shop/pos"
          className="rounded-md bg-black px-5 py-3 text-base font-medium text-white dark:bg-white dark:text-black"
        >
          + New Bill
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">Today&apos;s revenue</p>
          <p className="mt-1 text-xl font-semibold">{formatCurrency(todaysRevenue)}</p>
        </div>
        <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">Bills today</p>
          <p className="mt-1 text-xl font-semibold">{todaysOrders.length}</p>
        </div>
        <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
          <p className="text-xs text-neutral-500">Items sold today</p>
          <p className="mt-1 text-xl font-semibold">{todaysItems}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          href="/shop/bills"
          className="rounded-xl border border-black/10 bg-white p-5 hover:border-black/30 dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30"
        >
          <p className="font-medium">Bills</p>
          <p className="mt-1 text-sm text-neutral-500">View and print past bills</p>
        </Link>
        <Link
          href="/shop/reports"
          className="rounded-xl border border-black/10 bg-white p-5 hover:border-black/30 dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30"
        >
          <p className="font-medium">Reports</p>
          <p className="mt-1 text-sm text-neutral-500">Daily &amp; monthly sales</p>
        </Link>
        <Link
          href="/shop/products"
          className="rounded-xl border border-black/10 bg-white p-5 hover:border-black/30 dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30"
        >
          <p className="font-medium">Menu items</p>
          <p className="mt-1 text-sm text-neutral-500">Manage products &amp; prices</p>
        </Link>
      </div>
    </div>
  );
}
