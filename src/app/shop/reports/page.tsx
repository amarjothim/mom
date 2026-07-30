"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/shop";

type Breakdown = { name: string; quantity: number; revenue: number };
type Report = {
  totalRevenue: number;
  totalBills: number;
  totalItemsSold: number;
  breakdown: Breakdown[];
};

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function thisMonthISO() {
  return todayISO().slice(0, 7);
}

export default function ReportsPage() {
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [date, setDate] = useState(todayISO());
  const [month, setMonth] = useState(thisMonthISO());
  const [report, setReport] = useState<Report | null>(null);

  useEffect(() => {
    const params = new URLSearchParams({ type: period });
    if (period === "daily") params.set("date", date);
    else params.set("month", month);
    let cancelled = false;
    fetch(`/api/shop/reports?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setReport(data);
      });
    return () => {
      cancelled = true;
    };
  }, [period, date, month]);

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Sales Reports</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex rounded-md border border-black/10 p-0.5 dark:border-white/15">
          {(["daily", "monthly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded px-3 py-1.5 text-sm capitalize transition-colors ${
                period === p
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-neutral-600 dark:text-neutral-400"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        {period === "daily" ? (
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input w-auto" />
        ) : (
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="input w-auto" />
        )}
      </div>

      {!report ? (
        <p className="text-sm text-neutral-500">Loading...</p>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
              <p className="text-xs text-neutral-500">Revenue</p>
              <p className="mt-1 text-xl font-semibold">{formatCurrency(report.totalRevenue)}</p>
            </div>
            <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
              <p className="text-xs text-neutral-500">Bills</p>
              <p className="mt-1 text-xl font-semibold">{report.totalBills}</p>
            </div>
            <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-neutral-900">
              <p className="text-xs text-neutral-500">Items sold</p>
              <p className="mt-1 text-xl font-semibold">{report.totalItemsSold}</p>
            </div>
          </div>

          <h2 className="mb-2 text-sm font-medium text-neutral-500">Item-wise breakdown</h2>
          {report.breakdown.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/10 bg-white p-10 text-center dark:border-white/10 dark:bg-neutral-900">
              <p className="text-neutral-500">No sales in this period.</p>
            </div>
          ) : (
            <table className="w-full overflow-hidden rounded-xl border border-black/10 bg-white text-sm dark:border-white/10 dark:bg-neutral-900">
              <thead>
                <tr className="border-b border-black/10 text-left text-xs text-neutral-500 dark:border-white/10">
                  <th className="px-4 py-2 font-medium">Item</th>
                  <th className="px-4 py-2 text-right font-medium">Qty sold</th>
                  <th className="px-4 py-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {report.breakdown.map((row) => (
                  <tr key={row.name} className="border-b border-black/5 last:border-0 dark:border-white/5">
                    <td className="px-4 py-2">{row.name}</td>
                    <td className="px-4 py-2 text-right">{row.quantity}</td>
                    <td className="px-4 py-2 text-right">{formatCurrency(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
