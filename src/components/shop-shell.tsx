import Link from "next/link";
import { Logo } from "@/components/logo";
import { RevealObserver } from "@/components/reveal-observer";
import { CartShortcut } from "@/components/cart-shortcut";

// Kerangka halaman pelanggan. Navbar sticky berada di layout.tsx.
export function ShopShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main className="page shell">{children}</main>
      <CartShortcut />
      <footer className="site-footer shell">
        <Link href="/" className="brand">
          <Logo />
          <span className="brand-word">
            SRUPUTT<span className="brand-dot">.</span>
          </span>
        </Link>
        <p>Good drinks, better days. © {new Date().getFullYear()} SRUPUTT.</p>
      </footer>
      <RevealObserver />
    </>
  );
}
