"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PRODUCT_CATEGORIES, formatCurrency, type ProductRecord } from "@/lib/shop";

type CartLine = { product: ProductRecord; quantity: number };

export default function PosPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/shop/products")
      .then((res) => res.json())
      .then((data) => setProducts((data.products ?? []).filter((p: ProductRecord) => p.active)))
      .finally(() => setLoading(false));
  }, []);

  function addToCart(product: ProductRecord) {
    setCart((prev) => {
      const existing = prev[product.id];
      return {
        ...prev,
        [product.id]: { product, quantity: (existing?.quantity ?? 0) + 1 },
      };
    });
  }

  function setQuantity(productId: string, quantity: number) {
    setCart((prev) => {
      if (quantity <= 0) {
        const rest = { ...prev };
        delete rest[productId];
        return rest;
      }
      return { ...prev, [productId]: { ...prev[productId], quantity } };
    });
  }

  const lines = Object.values(cart);
  const total = useMemo(
    () => lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0),
    [lines]
  );

  async function handleGenerateBill() {
    if (lines.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/shop/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate bill");
      router.push(`/shop/bills/${data.order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        <p className="text-sm text-neutral-500">Loading menu...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New Bill</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {PRODUCT_CATEGORIES.map((cat) => {
            const items = products.filter((p) => p.category === cat.value);
            if (items.length === 0) return null;
            return (
              <div key={cat.value}>
                <h2 className="mb-2 text-sm font-medium text-neutral-500">{cat.label}</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {items.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToCart(product)}
                      className="min-h-[72px] rounded-lg border border-black/10 bg-white p-4 text-left transition-colors active:scale-[0.98] hover:border-black/30 dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30"
                    >
                      <p className="text-base font-semibold">{product.name}</p>
                      <p className="mt-1 text-sm text-neutral-500">{formatCurrency(product.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {products.length === 0 && (
            <p className="text-sm text-neutral-500">
              No menu items yet.{" "}
              <a href="/shop/products" className="underline">
                Add products
              </a>{" "}
              to get started.
            </p>
          )}
        </div>

        <div className="flex h-fit flex-col gap-4 rounded-xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-neutral-900">
          <h2 className="text-sm font-medium">Current bill</h2>
          {lines.length === 0 ? (
            <p className="text-sm text-neutral-500">Tap items to add them to the bill.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {lines.map((line) => (
                <li key={line.product.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{line.product.name}</p>
                    <p className="text-xs text-neutral-500">{formatCurrency(line.product.price)} each</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={() => setQuantity(line.product.id, line.quantity - 1)}
                      className="h-9 w-9 rounded border border-black/10 text-base leading-none hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-base">{line.quantity}</span>
                    <button
                      onClick={() => setQuantity(line.product.id, line.quantity + 1)}
                      className="h-9 w-9 rounded border border-black/10 text-base leading-none hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-black/10 pt-3 dark:border-white/10">
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            onClick={handleGenerateBill}
            disabled={lines.length === 0 || submitting}
            className="rounded-md bg-black py-3 text-base font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {submitting ? "Generating..." : "Generate Bill"}
          </button>
        </div>
      </div>
    </div>
  );
}
