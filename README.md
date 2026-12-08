# SADEWA Admin

Dashboard anggota (daftar, cari, unduh CSV/XLSX) untuk https://admin.sadewa.or.id. Data dibaca dari database MySQL Hostinger yang sama dengan yang ditulis formulir pendaftaran di situs utama.

Env (Hostinger): `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (>=32 karakter), `ADMIN_USER`, `ADMIN_PASSWORD`.
Build: `npm run build` (webpack; Turbopack gagal di build server Hostinger).
