"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, LayoutGrid, ShoppingBag, ClipboardList } from "lucide-react";
import { Logo } from "@/components/logo";
import { useCart } from "@/lib/cart";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/produk", label: "All Product", icon: LayoutGrid },
  { href: "/keranjang", label: "Keranjang", icon: ShoppingBag },
  { href: "/lacak-pesanan", label: "Lacak Pesanan", icon: ClipboardList },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Navbar hanya untuk halaman pelanggan; admin, login, dan 404 punya tampilan sendiri.
  if (!TABS.some((t) => t.href === pathname)) return null;

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="site-header-inner shell">
        <Link href="/" className="brand" aria-label="SRUPUTT, ke beranda">
          <Logo />
          <span className="brand-word">
            SRUPUTT<span className="brand-dot">.</span>
          </span>
        </Link>

        <nav className="tabs" aria-label="Navigasi utama">
          {TABS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="tab"
              aria-current={pathname === href ? "page" : undefined}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
              {href === "/keranjang" && ready && count > 0 && (
                <span
                  key={count}
                  className="tab-badge"
                  aria-label={`${count} item di keranjang`}
                >
                  {count}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
