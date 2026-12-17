import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { SiteNav } from "@/components/site-nav";
export const metadata: Metadata = {
  title: "SRUPUTT — Sruputt sek lurr",
  description: "Pesan minuman favoritmu di SRUPUTT.",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="id"><body><CartProvider><SiteNav />{children}</CartProvider></body></html>;
}