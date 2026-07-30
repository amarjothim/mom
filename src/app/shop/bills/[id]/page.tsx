"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { formatCurrency, type OrderRecord } from "@/lib/shop";

export default function BillPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/shop/orders/${params.id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Not found");
        setOrder(data.order);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Something went wrong"));
  }, [params.id]);

  if (error) {
    return (
      <div className="mx-auto w-full max-w-md flex-1 px-6 py-10">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-md flex-1 px-6 py-10">
        <p className="text-sm text-neutral-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md flex-1 px-6 py-10">
      <div className="no-print mb-6 flex items-center justify-between">
        <Link href="/shop/pos" className="text-sm text-neutral-500 hover:text-black dark:hover:text-white">
          ← New bill
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            Print
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-neutral-900 print:border-none print:p-0">
        <div className="mb-4 text-center">
          <h1 className="text-lg font-semibold tracking-tight">Tea Shop</h1>
          <p className="mt-1 text-xs text-neutral-500">
            Bill #{order.billNumber} &middot; {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/10 text-left text-xs text-neutral-500 dark:border-white/10">
              <th className="py-1.5 font-medium">Item</th>
              <th className="py-1.5 text-right font-medium">Qty</th>
              <th className="py-1.5 text-right font-medium">Price</th>
              <th className="py-1.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-black/5 dark:border-white/5">
                <td className="py-1.5">{item.productName}</td>
                <td className="py-1.5 text-right">{item.quantity}</td>
                <td className="py-1.5 text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="py-1.5 text-right">{formatCurrency(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3 text-base font-semibold dark:border-white/10">
          <span>Total</span>
          <span>{formatCurrency(order.total)}</span>
        </div>

        <p className="mt-6 text-center text-xs text-neutral-400">Thank you, visit again!</p>
      </div>
    </div>
  );
}
