"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const momLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/meetings", label: "Fireflies Meetings" },
  { href: "/new", label: "New MOM" },
  { href: "/shop", label: "Tea Shop →" },
];

const shopLinks = [
  { href: "/shop", label: "Dashboard" },
  { href: "/shop/pos", label: "New Bill" },
  { href: "/shop/bills", label: "Bills" },
  { href: "/shop/reports", label: "Reports" },
  { href: "/shop/products", label: "Menu Items" },
];

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") return null;

  const inShop = pathname.startsWith("/shop");
  const links = inShop ? shopLinks : momLinks;
  const brand = inShop ? "Tea Shop" : "MOM Capture";
  const brandHref = inShop ? "/shop" : "/";

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="border-b border-black/10 bg-white dark:border-white/10 dark:bg-neutral-950 no-print">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href={brandHref} className="text-sm font-semibold tracking-tight">
          {brand}
        </Link>
        <nav className="flex items-center gap-1">
          {/* On the shop section this collapses in favor of the bottom tab bar on small screens. */}
          <div className={inShop ? "hidden items-center gap-1 sm:flex" : "flex items-center gap-1"}>
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                    active
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "text-neutral-600 hover:bg-black/5 dark:text-neutral-400 dark:hover:bg-white/10"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          {inShop && (
            <Link
              href="/"
              className="hidden rounded-md px-3 py-1.5 text-sm text-neutral-500 hover:bg-black/5 sm:inline-block dark:text-neutral-400 dark:hover:bg-white/10"
            >
              ← MOM Capture
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="ml-2 rounded-md px-3 py-1.5 text-sm text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10"
          >
            Sign out
          </button>
        </nav>
      </div>
    </header>
  );
}
