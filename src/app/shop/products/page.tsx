"use client";

import { useEffect, useState } from "react";
import { PRODUCT_CATEGORIES, categoryLabel, type ProductRecord } from "@/lib/shop";

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductRecord[] | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"tea" | "snack">("tea");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function load() {
    fetch("/api/shop/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products ?? []));
  }

  useEffect(load, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/shop/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, category, price: Number(price) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add item");
      setName("");
      setPrice("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function updatePrice(product: ProductRecord, newPrice: number) {
    if (!Number.isFinite(newPrice) || newPrice < 0) return;
    await fetch(`/api/shop/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: newPrice }),
    });
    load();
  }

  async function toggleActive(product: ProductRecord) {
    await fetch(`/api/shop/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !product.active }),
    });
    load();
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Menu Items</h1>

      <form
        onSubmit={handleAdd}
        className="mb-8 flex flex-wrap items-end gap-3 rounded-xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-neutral-900"
      >
        <div className="flex-1 min-w-[140px]">
          <label className="mb-1.5 block text-sm font-medium">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Masala Tea" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as "tea" | "snack")} className="input">
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div className="w-28">
          <label className="mb-1.5 block text-sm font-medium">Price (₹)</label>
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="input"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          {saving ? "Adding..." : "+ Add item"}
        </button>
        {error && <p className="w-full text-sm text-red-500">{error}</p>}
      </form>

      {products === null ? (
        <p className="text-sm text-neutral-500">Loading...</p>
      ) : (
        <ul className="divide-y divide-black/5 rounded-xl border border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-neutral-900">
          {products.map((product) => (
            <li key={product.id} className="flex flex-col gap-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className={product.active ? "" : "opacity-40"}>
                <p className="font-medium">{product.name}</p>
                <p className="text-xs text-neutral-500">{categoryLabel(product.category)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <input
                  type="number"
                  min={0}
                  defaultValue={product.price}
                  onBlur={(e) => {
                    const val = Number(e.target.value);
                    if (val !== product.price) updatePrice(product, val);
                  }}
                  className="input w-24 text-right sm:w-20"
                />
                <button
                  onClick={() => toggleActive(product)}
                  className="flex-1 rounded-md border border-black/10 px-3 py-2 text-sm font-medium hover:bg-black/5 sm:flex-none sm:py-1.5 sm:text-xs dark:border-white/15 dark:hover:bg-white/10"
                >
                  {product.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
