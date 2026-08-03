"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    href: "/shop/pos",
    label: "New Bill",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} className="h-6 w-6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/shop/bills",
    label: "Bills",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} className="h-6 w-6">
        <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" strokeLinejoin="round" />
        <path d="M9 8h6M9 12h6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/shop/reports",
    label: "Reports",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} className="h-6 w-6">
        <path d="M5 20V10M12 20V4M19 20v-7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/shop/products",
    label: "Menu",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 2} className="h-6 w-6">
        <path d="M4 8h16M4 8a2 2 0 0 1 2-2h1l1-3h8l1 3h1a2 2 0 0 1 2 2M4 8l1 11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2l1-11" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function ShopBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-10 flex border-t border-black/10 bg-white sm:hidden dark:border-white/10 dark:bg-neutral-950">
      {tabs.map((tab) => {
        const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
              active ? "text-black dark:text-white" : "text-neutral-400"
            }`}
          >
            {tab.icon(active)}
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
