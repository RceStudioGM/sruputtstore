import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SRUPUTT — Segarnya Bikin Balik Lagi", description: "Pesan minuman favoritmu di SRUPUTT." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="id"><body>{children}</body></html>;
}