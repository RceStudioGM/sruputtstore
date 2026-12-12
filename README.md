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

## Latest Project Documentation

### Overview
SRUPUTT Store is the customer-facing ordering website.

### Main Features
- Product catalog and product detail.
- Shopping cart and quantity controls.
- Customer checkout with offline payment.
- Customer name and automatically generated order code.
- Order submission for cashier processing.
- Product promotions and discount display integration.
- Promotional banners and product highlights.
- Events and other store information.

### Architecture
- Framework: Next.js
- Language: TypeScript
- Database and backend: Supabase
- Deployment: Vercel
- Repository: https://github.com/RceStudioGM/sruputtstore

### Promotion Integration
The customer website is designed to consume promotion data managed through Project B.

Planned customer-facing promotion behavior:
- Display promotion badges on applicable product cards.
- Support percentage and fixed discounts.
- Support Buy X Get Y promotions.
- Apply eligible promotions during cart and checkout calculations.

End-to-end promotion integration must be tested before considering all promotion features production-ready.

### Order Flow
1. Customer selects products.
2. Customer enters their name.
3. System generates an additional random order code when the order is submitted.
4. Order information is sent to the cashier system.
5. Cashier handles offline payment and order processing.
