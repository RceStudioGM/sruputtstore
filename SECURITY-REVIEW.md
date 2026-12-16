# Catatan Perbaikan Keamanan SRUPUTT

Tanggal pemeriksaan: 16 Desember 2026

## Ringkasan

Pemeriksaan aplikasi dan dependency menemukan beberapa risiko yang dapat
ditangani pada repository ini. Perbaikan di bawah sudah diterapkan. Setelah
perubahan dependency, `npm audit` melaporkan **0 vulnerabilities**.

## Temuan dan mitigasi

| Severity awal | Area | Risiko | Perbaikan |
|---|---|---|---|
| 🔴 CRITICAL | `cross-spawn` di `package-lock.json` | Advisory command injection pada Windows untuk versi rentan. | Dependency diperbarui ke versi yang tidak terdampak (`7.1.2`). |
| 🟡 MODERATE | `minimatch` di `package-lock.json` | Advisory cache-key weighting pada versi rentan. | Dependency diperbarui ke versi yang tidak terdampak (`11.0.13`). |
| 🟠 HIGH | `postcss` yang digunakan Next.js | Versi transitif yang rentan dapat memicu XSS dan pembacaan file melalui source map. | Override Next.js ke PostCSS `8.5.35` tanpa upgrade mayor Next.js. |
| 🟡 MEDIUM | Respons login admin | Pesan autentikasi dari provider ditampilkan langsung dan dapat memberi detail yang tidak perlu. | Pesan gagal login dibuat generik; kegagalan jaringan ditangani, dan status proses selalu dipulihkan. |
| 🟡 MEDIUM | Konfigurasi Next Image | Pola hostname wildcard terlalu luas untuk endpoint optimasi gambar. | Akses remote host wildcard dihapus; tambahkan host spesifik jika kelak aplikasi memakai `next/image`. |
| ⚪ LOW | Header respons HTTP | Belum ada beberapa proteksi browser standar. | Ditambahkan `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, dan HSTS; header `X-Powered-By` dinonaktifkan. |

## File yang berubah

- `next.config.ts`: header keamanan untuk semua route dan menonaktifkan header
  identifikasi Next.js; menghapus pola host remote image yang mengizinkan semua
  host.
- `src/app/admin/login/page.tsx`: respons login yang generik, penanganan
  kegagalan, pemulihan status tombol, dan autocomplete yang sesuai.
- `package.json`: override PostCSS transitif yang dipakai Next.js.
- `package-lock.json`: dependency lock diperbarui agar versi yang dipasang
  sesuai dengan hasil perbaikan.

## Verifikasi

- `npm audit`: berhasil, **0 vulnerabilities**.
- `npm run build`: berhasil.
- `npm run typecheck`: berhasil.
- ESLint pada `next.config.ts` dan `src/app/admin/login/page.tsx`: berhasil.
- Header keamanan diverifikasi pada route produksi `/admin/login`.

`npm run lint` penuh masih melaporkan error pada referensi triple-slash yang
dihasilkan Next.js di `next-env.d.ts`, serta warning `<img>` yang sudah ada pada
komponen keranjang dan kartu produk. Error/warning tersebut tidak berasal dari
file yang diubah dalam perbaikan keamanan ini.

## Batas pemeriksaan dan tindak lanjut

Repository ini tidak menyertakan migration SQL atau definisi database Supabase.
Karena itu, pemeriksaan ini **tidak dapat memastikan** kebijakan RLS, privilege
RPC, maupun isi dan konfigurasi fungsi berikut:

- `lookup_customer_order`
- `quote_order`
- `place_order`
- `list_event_pickup_slots`

Sebelum produksi, pastikan tabel sensitif memiliki RLS dan kebijakan least
privilege; fungsi RPC memvalidasi input dan memeriksa otorisasi di sisi
database; serta pencarian pesanan membatasi percobaan untuk mencegah enumerasi.
Jangan pernah menaruh service-role key di variabel `NEXT_PUBLIC_*` atau kode
browser. HSTS efektif ketika situs diakses melalui HTTPS.
