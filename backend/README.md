# ITAMS Backend API

Sistem backend (REST API) untuk **IT Asset Management System** dibangun dengan arsitektur modern menggunakan Node.js dan TypeScript.

## 🛠 Tech Stack
- **Runtime**: Node.js v18
- **Bahasa**: TypeScript
- **Framework**: Express.js 5
- **ORM**: Sequelize
- **Database**: MySQL 8
- **Keamanan**: JWT (Access & Refresh tokens), bcryptjs, Helmet, CORS
- **Media**: Multer (Upload Foto) & qrcode (Generate QR)
- **Ekspor**: ExcelJS & PDFKit
- **Dokumentasi**: Swagger UI

## 📂 Struktur Direktori
```text
backend/
├── src/
│   ├── config/       # Konfigurasi database, dll.
│   ├── controllers/  # Logika bisnis (Auth, Assets, Transactions)
│   ├── middlewares/  # Autentikasi (JWT), RBAC, Global Error Handler
│   ├── models/       # Definisi model Sequelize (19 entitas)
│   ├── routes/       # Definisi endpoint (mounted di /api/v1)
│   ├── seeders/      # Script seeding database otomatis
│   ├── types/        # Definisi TypeScript interface & enum
│   └── utils/        # Helpers (Response format, Pagination, dll)
├── .env              # Variabel environment (kredensial database)
├── package.json
└── tsconfig.json
```

## 🚀 Cara Menjalankan (Development)

1. Pastikan Anda berada di dalam folder `backend/`.
2. Install dependensi:
   ```bash
   npm install
   ```
3. Sesuaikan konfigurasi `.env`. Pastikan MySQL berjalan dan kredensial cocok (khususnya `DB_PASSWORD`).
4. Jalankan seeder untuk membuat tabel dan mengisi data awal (Roles, Permissions, User Admin):
   ```bash
   npm run seed
   ```
5. Mulai server:
   ```bash
   npm run dev
   ```
6. Akses dokumentasi interaktif API (Swagger) di: **[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

## 🛡 Autentikasi & RBAC
Sistem ini menggunakan otentikasi Bearer Token (JWT). Setiap rute (kecuali `/auth/login`) dilindungi oleh middleware `authenticate` dan `requirePermission('kode.izin')`. 
Terdapat 5 jenis _Role_ dengan hak akses yang berbeda (Admin, Manajemen, Staff Inventaris, Teknisi, Karyawan).

## 🗄️ Database
Berjalan di **Port 3306**, nama database default adalah `itams_db`. Constraint seperti 1-aset-1-alokasi di-enforce menggunakan _transaction_ tingkat _controller_ untuk memastikan integritas data.
