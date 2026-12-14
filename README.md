# SIMPOSIUM FST — Sistem Manajemen Seminar & Konferensi

Aplikasi fullstack **Seminar and Conference Management System** Fakultas Sains dan Teknologi menggunakan **React + Vite + Tailwind CSS** (frontend) dan **Node.js (ESM) + Express 4 + MySQL** (backend REST API).

---

## Panduan Instalasi & Menjalankan Aplikasi

### 1) Menyalakan MySQL (XAMPP / Laragon)
1. Buka **XAMPP Control Panel** atau **Laragon**.
2. Jalankan service **MySQL** (port default `3306`, user `root`, password kosong).

### 2) Membuat Database & Impor `schema.sql`
Jalankan perintah berikut melalui terminal (sesuaikan path `mysql.exe` jika berbeda):
```powershell
C:\xampp\mysql\bin\mysql.exe -u root -e "SOURCE backend/database/schema.sql;"
```
Atau via **phpMyAdmin** (`http://localhost/phpmyadmin`):
- Klik tab **Import** -> pilih file `backend/database/schema.sql` -> klik **Go/Import**.
- Script akan otomatis membuat database `seminar_db` (charset `utf8mb4`, engine `InnoDB`) beserta seluruh 12 tabel.

### 3) Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env` di folder `backend/` (dan pastikan `.env` di root frontend sudah mengarah ke API backend):
```powershell
cd backend
copy .env.example .env
```
Isi default `backend/.env`:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=seminar_db
JWT_SECRET=fst_simposium_super_secret_key_2026_change_me
JWT_EXPIRES_IN=1d
CORS_ORIGIN=http://localhost:5173
```
Isi `.env` di root proyek (frontend):
```env
VITE_API_URL=http://localhost:5000/api
```

### 4) Instalasi Dependensi (`npm install`)
Di folder `backend/`:
```powershell
cd backend
npm install
```
Di folder root proyek (frontend):
```powershell
cd ..
npm install
```

### 5) Mengisi Data Awal (`npm run seed`)
Jalankan seed idempotent untuk mengisi ulang seluruh tabel beserta hash `bcrypt` dan berkas contoh di `backend/uploads/`:
```powershell
cd backend
npm run seed
```
*(Alternatif manual: tersedia juga `backend/database/seed.sql` untuk impor phpMyAdmin, namun hash password aslinya dihasilkan lewat `npm run seed`.)*

### 6) Menjalankan Backend
```powershell
cd backend
npm run dev
```
Backend REST API akan berjalan di `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 7) Menjalankan Frontend
Buka terminal baru di root proyek:
```powershell
npm run dev
```
Buka aplikasi melalui browser di `http://localhost:5173`.

---

### 8) Akun Demo

| Role | Email | Kata Sandi |
| --- | --- | --- |
| **Admin / Panitia** | `admin@fst.ac.id` | `admin123` |
| **Admin / Panitia 2** | `panitia@fst.ac.id` | `panitia123` |
| **Peserta** | `peserta@fst.ac.id` | `peserta123` |

---

### 9) Daftar Endpoint Ringkas (`/api`)

#### Autentikasi & Profil
- `POST /api/auth/register` — Registrasi peserta baru
- `POST /api/auth/login` — Login (`{ token, user }`)
- `GET /api/auth/me` — Data pengguna aktif
- `PUT /api/auth/profile` — Ubah profil pribadi
- `PUT /api/auth/password` — Ganti kata sandi (verifikasi sandi lama)

#### Publik
- `GET /api/events` — Daftar kegiatan `published` (`?search&category&date&type&speaker&page&limit`)
- `GET /api/events/:id` — Detail kegiatan + narasumber + rundown + rating + sisa kuota
- `GET /api/events/:id/reviews` — Ulasan kegiatan
- `GET /api/categories` — Daftar kategori kegiatan
- `GET /api/speakers`, `GET /api/speakers/:id` — Direktori narasumber
- `GET /api/dashboard/public-stats` — Statistik ringkas halaman beranda

#### Peserta (Bearer JWT)
- `POST /api/registrations` — Daftar kegiatan (`multipart/form-data` `payment_proof` jika berbayar)
- `GET /api/registrations/me` — Daftar & riwayat pendaftaran pribadi
- `PUT /api/registrations/:id/payment` — Unggah ulang bukti bayar jika ditolak
- `POST /api/papers` — Unggah makalah PDF (maks 5 MB, kategori Konferensi, status diterima)
- `GET /api/papers/me`, `PUT /api/papers/:id`, `DELETE /api/papers/:id` — Kelola makalah (selama belum terkunci)
- `GET /api/papers/:id/download` — Unduh berkas makalah (terproteksi)
- `GET /api/certificates/me` — Sertifikat peserta yang sudah terbit
- `POST /api/reviews`, `GET /api/reviews/me` — Kirim/ubah ulasan (wajib hadir)
- `GET /api/notifications/me`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` — Notifikasi

#### Admin (`role = admin`)
- `CRUD /api/events` (multipart `poster`), `PUT /api/events/:id/speakers`
- `CRUD /api/categories`
- `CRUD /api/speakers` (multipart `photo`)
- `CRUD /api/schedules?event_id=`, `PUT /api/schedules/reorder`
- `CRUD /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/active`
- `GET /api/registrations`, `PATCH /api/registrations/:id/status`, `PATCH /api/registrations/:id/payment`, `PATCH /api/registrations/:id/attendance`
- `GET /api/papers`, `PATCH /api/papers/:id/status`, `GET /api/papers/:id/download`
- `GET /api/certificates`, `POST /api/certificates/issue`, `GET/PUT /api/certificates/template/:eventId`
- `GET /api/dashboard/stats` — KPI & data grafik analitik
- `GET /api/reports/participants` — Ringkasan laporan & data ekspor Excel
- `GET /api/reviews`, `DELETE /api/reviews/:id` — Moderasi ulasan

---

## Dokumentasi Skema Database
Lihat diagram relasi tabel lengkap di [docs/ERD.md](docs/ERD.md).
