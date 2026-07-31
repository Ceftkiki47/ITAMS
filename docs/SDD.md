# Software Design Document (SDD)
## IT Asset Management System (ITAMS)

| Info | Keterangan |
|---|---|
| Dokumen | SDD.md |
| Versi | 1.0 |
| Rujukan | PRD.md, SRS.md, `diagrams/ERD.mermaid` |
| ORM | Sequelize |

---

## 1. Arsitektur Sistem

Client-Server terpisah — backend murni REST API (JSON), frontend SPA React yang mengonsumsinya lewat Axios.

```mermaid
graph LR
    subgraph Client
        A[React SPA - Vite]
    end
    subgraph Server
        B[Express.js REST API]
        C[JWT Middleware]
        D[Sequelize ORM]
        E[Multer - Upload Foto]
        F[qrcode - Generate QR]
        G[pdfkit / puppeteer - Export PDF]
        H[exceljs - Export Excel]
    end
    I[(MySQL Database)]

    A -- Axios / JSON REST --> B
    B --> C
    B --> D
    B --> E
    B --> F
    B --> G
    B --> H
    D --> I
```

Backend tidak pernah merender HTML — seluruh tampilan ditangani React. Setiap request ke endpoint privat wajib melewati JWT middleware, lalu role-permission middleware, sebelum mencapai controller.

## 2. Entity Relationship Diagram (ERD)

ERD lengkap (19 entitas, termasuk kolom & relasi) ada di file terpisah: [`diagrams/ERD.mermaid`](./diagrams/ERD.mermaid).

Ringkasan relasi kunci:
- `roles` 1—N `users`, `roles` N—N `permissions` lewat `role_permissions`.
- `assets` berelasi ke `categories`, `brands`, `suppliers`, `locations`, `departments`.
- `incoming_transactions` 1—N `incoming_transaction_details` → membuat/mereferensikan `assets`.
- `borrowings` 1—N `borrowing_details` (per-aset) → tiap detail bisa punya satu `returns`. **Ini alur peminjaman individu — aset pasti kembali ke gudang.**
- `projects` 1—N `asset_project_allocations` → tiap alokasi mereferensikan satu `assets`. **Ini alur pemakaian project — aset tidak kembali ke gudang sampai di-release**, entitas terpisah dari `borrowings` karena sifat siklus hidupnya berbeda (bisa berbulan-bulan, bisa transfer antar-project tanpa singgah ke gudang).
- `maintenance` mereferensikan `assets` + `users` (pelapor & teknisi).

> **Kenapa dipisah dari Borrowing, bukan digabung?** Peminjaman punya alur approval + expected return + verifikasi kondisi yang ketat per-individu. Project allocation lebih ke "penempatan" jangka panjang tanpa approval berjenjang dan tanpa expected return date yang kaku. Menyatukan keduanya dalam satu tabel akan membuat banyak kolom nullable dan logic status yang ambigu — dipisah lebih bersih untuk query dan laporan.

## 3. Model / Class Diagram (Sequelize)

Karena ORM yang dipakai adalah **Sequelize**, setiap tabel = satu Model (class). Diagram berikut menggambarkan model & asosiasinya (`belongsTo` / `hasMany` / `belongsToMany`).

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string passwordHash
        +int roleId
        +int departmentId
        +boolean isActive
    }
    class Role {
        +int id
        +string name
    }
    class Permission {
        +int id
        +string code
    }
    class Asset {
        +int id
        +string assetCode
        +string name
        +string status
        +string qrCodeUrl
        +generateQrCode()
        +changeStatus(newStatus)
    }
    class Borrowing {
        +int id
        +string status
        +requestReturn()
        +approve(byUserId)
    }
    class BorrowingDetail {
        +int id
        +string conditionOnBorrow
    }
    class Return {
        +int id
        +string conditionOnReturn
    }
    class Maintenance {
        +int id
        +string status
        +decimal cost
    }
    class IncomingTransaction {
        +int id
        +string invoiceNumber
    }
    class OutgoingTransaction {
        +int id
        +string type
    }
    class Project {
        +int id
        +string code
        +string name
        +string status
        +close()
    }
    class AssetProjectAllocation {
        +int id
        +date allocationDate
        +date releaseDate
        +string status
        +release(condition)
        +transferTo(newProjectId)
    }

    Role "1" --> "many" User : hasMany
    Role "many" --> "many" Permission : belongsToMany (role_permissions)
    User "1" --> "many" Borrowing : hasMany (as requester)
    Borrowing "1" --> "many" BorrowingDetail : hasMany
    BorrowingDetail "1" --> "0..1" Return : hasOne
    Asset "1" --> "many" BorrowingDetail : hasMany
    Asset "1" --> "many" Maintenance : hasMany
    Asset "1" --> "many" OutgoingTransaction : hasMany
    IncomingTransaction "1" --> "many" Asset : hasMany (via details)
    Project "1" --> "many" AssetProjectAllocation : hasMany
    Asset "1" --> "many" AssetProjectAllocation : hasMany
```

## 4. Activity Diagram — Alur Peminjaman Aset

```mermaid
stateDiagram-v2
    [*] --> Requested : Karyawan ajukan peminjaman
    Requested --> Rejected : Manajemen/Admin tolak
    Requested --> Approved : Manajemen/Admin setuju
    Approved --> Borrowed : Aset diserahkan, status aset -> Borrowed
    Borrowed --> Returned : Karyawan kembalikan aset
    Returned --> UnderVerification : Teknisi cek kondisi
    UnderVerification --> Done : Kondisi baik, status aset -> Available
    UnderVerification --> MaintenanceFlow : Kondisi rusak, status aset -> Maintenance
    MaintenanceFlow --> [*]
    Rejected --> [*]
    Done --> [*]
```

## 5. Activity Diagram — Alur Penggunaan Aset untuk Project

Alur ini **tidak melewati status Borrowed** — aset langsung berpindah ke *In Use (Project)* dan tetap di sana (atau berpindah project) sampai sengaja dilepas.

```mermaid
stateDiagram-v2
    [*] --> Available
    Available --> InUseProject : Staff/Admin alokasikan ke Project A
    InUseProject --> InUseProject : Transfer ke Project B (tanpa balik ke gudang)
    InUseProject --> ReleaseCheck : Release dari project
    ReleaseCheck --> Available : Kondisi baik -> kembali ke gudang
    ReleaseCheck --> MaintenanceFlow : Kondisi rusak
    MaintenanceFlow --> [*]
    Available --> [*]
```

> Diagram Use Case & Activity Diagram versi visual lengkap (per role) tetap perlu dibuat di draw.io/Figma sebagai pelengkap dokumentasi (lihat Bab 9 guideline) — diagram di atas adalah representasi teknis untuk kebutuhan development.

## 6. Struktur Endpoint API

Base URL: `/api/v1`. Semua response mengikuti format standar:

```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": {}
}
```

Header wajib untuk endpoint privat: `Authorization: Bearer <access_token>`.

### 6.1 Auth
| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| POST | `/auth/login` | Public | Login, return access + refresh token |
| POST | `/auth/refresh` | Public (refresh token) | Perpanjang access token |
| POST | `/auth/logout` | JWT | Invalidate refresh token |
| GET | `/auth/me` | JWT | Data user yang sedang login |

### 6.2 Users & Roles
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET/POST | `/users` | Admin | List / create user |
| GET/PUT/DELETE | `/users/:id` | Admin | Detail / update / nonaktifkan user |
| GET/POST | `/roles` | Admin | List / create role |
| PUT | `/roles/:id/permissions` | Admin | Assign permission ke role |
| GET | `/permissions` | Admin | List semua permission |

### 6.3 Master Data
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET/POST/PUT/DELETE | `/categories` | Admin, Staff Inventaris | CRUD kategori |
| GET/POST/PUT/DELETE | `/brands` | Admin, Staff Inventaris | CRUD brand |
| GET/POST/PUT/DELETE | `/suppliers` | Admin, Staff Inventaris | CRUD supplier |
| GET/POST/PUT/DELETE | `/locations` | Admin, Staff Inventaris | CRUD lokasi |
| GET/POST/PUT/DELETE | `/departments` | Admin | CRUD departemen |

### 6.4 Assets
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET | `/assets` | Semua (read) | List aset (filter: category, location, status, department; pagination) |
| GET | `/assets/:id` | Semua (read) | Detail aset + riwayat status |
| POST | `/assets` | Admin, Staff Inventaris | Buat aset baru (auto generate asset_code + QR) |
| PUT | `/assets/:id` | Admin, Staff Inventaris | Update data aset |
| DELETE | `/assets/:id` | Admin | Nonaktifkan aset |
| POST | `/assets/:id/photo` | Admin, Staff Inventaris | Upload foto (multipart) |
| GET | `/assets/:id/qrcode` | Semua (read) | Ambil gambar QR code |

**Status enum aset** (kolom `status` di tabel `assets`):

| Status | Arti | Diubah oleh alur |
|---|---|---|
| `Available` | Ada di gudang, bisa dipinjam/dialokasikan | default / release / return |
| `Borrowed` | Dipinjam perorangan, pasti kembali | modul Borrowing |
| `In Use (Project)` | Dipakai untuk project, tidak kembali sampai di-release/transfer | modul Project Allocation |
| `Maintenance` | Sedang diperbaiki | modul Maintenance |
| `Broken` | Rusak, belum/tidak diperbaiki | modul Maintenance |
| `Lost` | Hilang | manual oleh Admin/Staff Inventaris |
| `Disposed` | Sudah keluar permanen (dijual/hibah/dibuang) | modul Outgoing Transaction |

### 6.5 Incoming / Outgoing Transactions
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET/POST | `/incoming-transactions` | Admin, Staff Inventaris | List / create barang masuk (+ details) |
| GET | `/incoming-transactions/:id` | Admin, Staff Inventaris | Detail transaksi masuk |
| GET/POST | `/outgoing-transactions` | Admin, Staff Inventaris | List / create barang keluar |
| GET | `/outgoing-transactions/:id` | Admin, Staff Inventaris | Detail transaksi keluar |

### 6.6 Borrowing & Return
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET | `/borrowings` | Sesuai role (Karyawan: milik sendiri) | List peminjaman |
| POST | `/borrowings` | Karyawan | Request peminjaman (1..N aset) |
| PUT | `/borrowings/:id/approve` | Manajemen, Admin | Approve peminjaman |
| PUT | `/borrowings/:id/reject` | Manajemen, Admin | Reject peminjaman |
| POST | `/borrowings/:id/return` | Karyawan, Teknisi | Ajukan pengembalian |
| PUT | `/returns/:id/verify` | Teknisi | Verifikasi kondisi aset saat kembali |

### 6.7 Penggunaan Aset untuk Project
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET/POST | `/projects` | Admin, Staff Inventaris | List / create project |
| GET/PUT | `/projects/:id` | Admin, Staff Inventaris, Manajemen (read) | Detail / update project (termasuk close project) |
| GET | `/projects/:id/assets` | Semua (read) | List aset yang sedang/pernah dipakai project ini |
| POST | `/projects/:id/assets` | Admin, Staff Inventaris | Alokasikan aset (1..N, dari status Available) ke project ini |
| PUT | `/asset-allocations/:id/release` | Admin, Staff Inventaris, Teknisi (verifikasi kondisi) | Lepas aset dari project → kembali ke gudang (Available) atau Maintenance jika rusak |
| PUT | `/asset-allocations/:id/transfer` | Admin, Staff Inventaris | Pindahkan aset langsung ke project lain tanpa balik ke gudang |
| GET | `/assets/:id/allocation-history` | Semua (read) | Riwayat alokasi project untuk satu aset |

> Catatan implementasi: endpoint `POST /projects/:id/assets` wajib menolak (400) jika aset yang dipilih statusnya bukan `Available`, dan wajib memvalidasi tidak ada alokasi aktif ganda untuk aset yang sama (NFR-11 di SRS.md).

### 6.8 Maintenance
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET/POST | `/maintenance` | Karyawan (lapor), Teknisi (kelola) | List / lapor kerusakan |
| PUT | `/maintenance/:id` | Teknisi | Update status, biaya, vendor |

### 6.9 Dashboard & Report
| Method | Endpoint | Role | Deskripsi |
|---|---|---|---|
| GET | `/dashboard/summary` | Semua | Ringkasan jumlah aset per status |
| GET | `/dashboard/assets-by-category` | Semua | Data grafik aset per kategori |
| GET | `/dashboard/assets-by-location` | Semua | Data grafik aset per lokasi |
| GET | `/dashboard/borrowing-trend` | Semua | Tren peminjaman bulanan |
| GET | `/reports/assets?format=pdf\|excel` | Manajemen, Admin, Staff Inventaris | Export laporan aset |
| GET | `/reports/borrowings?format=pdf\|excel` | Manajemen, Admin | Export laporan peminjaman |
| GET | `/reports/maintenance?format=pdf\|excel` | Manajemen, Admin | Export laporan maintenance |

> Spesifikasi lengkap tiap endpoint (request body, response schema, contoh, status code) didokumentasikan di Swagger (`swagger-jsdoc` + `swagger-ui-express`), dapat diakses di `/api-docs` saat server berjalan.

## 7. Standar Status Code

| Code | Kapan dipakai |
|---|---|
| 200 | GET/PUT berhasil |
| 201 | POST berhasil membuat resource |
| 400 | Input tidak valid |
| 401 | Tidak terautentikasi (token invalid/expired) |
| 403 | Terautentikasi tapi tidak punya permission |
| 404 | Resource tidak ditemukan |
| 500 | Error server |

## 8. Struktur Folder

Mengikuti struktur monorepo di guideline Bab 10 (`backend/src/{config,controllers,models,routes,middlewares,utils}`, `frontend/src/{components,pages,layouts,services,context,routes}`, `docs/`).

## 9. Keputusan Teknis

| Keputusan | Pilihan | Alasan |
|---|---|---|
| ORM | Sequelize | Migration & model association bawaan mempercepat development tim yang belum lama pakai ORM. |
| Auth | JWT (access + refresh token) | Stateless, cocok untuk arsitektur API terpisah dari frontend. |
| Validasi | express-validator | Terintegrasi middleware Express, mudah dipasang per-route. |
