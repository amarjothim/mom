"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency, type OrderRecord } from "@/lib/shop";

export default function BillsPage() {
  const [orders, setOrders] = useState<OrderRecord[] | null>(null);

  useEffect(() => {
    fetch("/api/shop/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders ?? []));
  }, []);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Bills</h1>
        <Link
          href="/shop/pos"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
        >
          + New Bill
        </Link>
      </div>

      {orders === null ? (
        <p className="text-sm text-neutral-500">Loading...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-black/10 bg-white p-12 text-center dark:border-white/10 dark:bg-neutral-900">
          <p className="text-neutral-500">No bills yet. Generate your first bill from the POS screen.</p>
        </div>
      ) : (
        <ul className="divide-y divide-black/5 rounded-xl border border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-900">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/shop/bills/${order.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-black/[.02] dark:hover:bg-white/[.03]"
              >
                <div>
                  <p className="font-medium">Bill #{order.billNumber}</p>
                  <p className="mt-1 text-sm text-neutral-500">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-medium">{formatCurrency(order.total)}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
