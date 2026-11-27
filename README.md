# SRUPUTT — Main Ordering Website

Project A: website pemesanan utama SRUPUTT. Next.js App Router + TypeScript + Supabase.

## Mulai lokal
1. Install Node.js LTS.
2. `npm install`
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. `npm run dev` lalu buka http://localhost:3000.

## Yang masuk Git
Commit source code, `package.json`, lockfile, konfigurasi, dokumentasi, dan migration SQL (jika ada).
JANGAN commit `.env.local`, `.env`, service-role key, token, password, atau secret webhook.

## Deploy Vercel
Import repository GitHub `sruputt-main`, tambahkan environment variables dari `.env.example` di Vercel, lalu deploy.
Jangan deploy ke production sebelum pengujian dan persetujuan.

## Database
Menggunakan Supabase Project A yang sudah ada. Aplikasi memanggil RPC `quote_order` dan `place_order`; harga dan validasi final tetap di database.
Tidak ada migration yang dijalankan oleh scaffold ini.

## Catatan implementasi
- Event preorder: aturan H-21 sampai H-1 mengikuti kolom dan logic di database.
- Checkout tamu, Cash on Pickup; tidak menggunakan Midtrans.
- Payment: UNPAID / PAID. Order: PENDING / COMPLETED / CANCELLED.
- Admin/cashier dan production mengikuti role aktual di enum database.
