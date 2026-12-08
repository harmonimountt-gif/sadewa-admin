# SADEWA Admin

Dashboard anggota (daftar, cari, unduh CSV/XLSX) untuk https://admin.sadewa.or.id. Data dibaca dari Google Sheet lewat Apps Script web app (aksi `list`, kode skripnya ada di repo situs: `tools/google-apps-script.gs`).

Env (Hostinger): `SHEETS_WEBHOOK_URL`, `SHEETS_SECRET`, `JWT_SECRET` (>=32 karakter), `ADMIN_USER`, `ADMIN_PASSWORD`.
Build: `npm run build` (webpack; Turbopack gagal di build server Hostinger).
