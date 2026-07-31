# Entity Relationship Diagram (ERD)
## IT Asset Management System (ITAMS)

| Info | Keterangan |
|---|---|
| Dokumen | ERD.md |
| Versi | 1.1 (menambahkan `PROJECTS` & `ASSET_PROJECT_ALLOCATIONS`) |
| Rujukan | SDD.md, `diagrams/ERD.mermaid` (source diagram) |

Total 19 entitas. Diagram di bawah ini otomatis ter-render sebagai visual di GitHub, VS Code (dengan ekstensi Mermaid), atau editor Markdown lain yang mendukung Mermaid.

---

## 1. Diagram

```mermaid
erDiagram
    ROLES ||--o{ USERS : "assigned to"
    ROLES ||--o{ ROLE_PERMISSIONS : has
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted_in
    DEPARTMENTS ||--o{ USERS : "belongs to"

    CATEGORIES ||--o{ ASSETS : classifies
    BRANDS ||--o{ ASSETS : classifies
    SUPPLIERS ||--o{ ASSETS : supplies
    LOCATIONS ||--o{ ASSETS : stores
    DEPARTMENTS ||--o{ ASSETS : owns

    SUPPLIERS ||--o{ INCOMING_TRANSACTIONS : supplies
    USERS ||--o{ INCOMING_TRANSACTIONS : "PIC"
    INCOMING_TRANSACTIONS ||--o{ INCOMING_TRANSACTION_DETAILS : contains
    ASSETS ||--o{ INCOMING_TRANSACTION_DETAILS : references

    ASSETS ||--o{ OUTGOING_TRANSACTIONS : "subject of"
    USERS ||--o{ OUTGOING_TRANSACTIONS : "PIC"

    USERS ||--o{ BORROWINGS : requests
    USERS ||--o{ BORROWINGS : approves
    BORROWINGS ||--o{ BORROWING_DETAILS : contains
    ASSETS ||--o{ BORROWING_DETAILS : "is borrowed as"
    BORROWING_DETAILS ||--o| RETURNS : "returned via"
    USERS ||--o{ RETURNS : verifies

    ASSETS ||--o{ MAINTENANCE : undergoes
    USERS ||--o{ MAINTENANCE : reports
    USERS ||--o{ MAINTENANCE : "handles (technician)"

    DEPARTMENTS ||--o{ PROJECTS : owns
    USERS ||--o{ PROJECTS : "PIC"
    PROJECTS ||--o{ ASSET_PROJECT_ALLOCATIONS : allocates
    ASSETS ||--o{ ASSET_PROJECT_ALLOCATIONS : "used in"
    USERS ||--o{ ASSET_PROJECT_ALLOCATIONS : "allocated by"
    USERS ||--o{ ASSET_PROJECT_ALLOCATIONS : "released by"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        int role_id FK
        int department_id FK
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    ROLES {
        int id PK
        string name
        string description
    }

    PERMISSIONS {
        int id PK
        string code
        string description
    }

    ROLE_PERMISSIONS {
        int id PK
        int role_id FK
        int permission_id FK
    }

    CATEGORIES {
        int id PK
        string name
        string description
    }

    BRANDS {
        int id PK
        string name
    }

    SUPPLIERS {
        int id PK
        string name
        string contact_person
        string phone
        string email
        string address
    }

    LOCATIONS {
        int id PK
        string name
        string building
        string floor
        string room
    }

    DEPARTMENTS {
        int id PK
        string name
    }

    ASSETS {
        int id PK
        string asset_code UK
        string name
        int category_id FK
        int brand_id FK
        string model
        string serial_number
        date purchase_date
        date warranty_until
        int supplier_id FK
        int location_id FK
        int department_id FK
        string status
        string photo_url
        string qr_code_url
        decimal price
        datetime created_at
        datetime updated_at
    }

    INCOMING_TRANSACTIONS {
        int id PK
        string invoice_number
        int supplier_id FK
        date transaction_date
        int pic_user_id FK
        decimal total_amount
        string notes
    }

    INCOMING_TRANSACTION_DETAILS {
        int id PK
        int incoming_transaction_id FK
        int asset_id FK
        int quantity
        decimal unit_price
        decimal subtotal
    }

    OUTGOING_TRANSACTIONS {
        int id PK
        int asset_id FK
        string type
        date transaction_date
        int pic_user_id FK
        string reason
        string destination
        decimal amount
        string notes
    }

    BORROWINGS {
        int id PK
        int user_id FK
        date request_date
        int approved_by FK
        date approval_date
        string status
        string purpose
        date expected_return_date
    }

    BORROWING_DETAILS {
        int id PK
        int borrowing_id FK
        int asset_id FK
        string condition_on_borrow
        string notes
    }

    RETURNS {
        int id PK
        int borrowing_detail_id FK
        date return_date
        string condition_on_return
        int verified_by FK
        string notes
    }

    MAINTENANCE {
        int id PK
        int asset_id FK
        int reported_by FK
        string issue_description
        string vendor
        int technician_id FK
        decimal cost
        string status
        date start_date
        date end_date
        string notes
    }

    PROJECTS {
        int id PK
        string code UK
        string name
        int department_id FK
        int pic_user_id FK
        string description
        date start_date
        date end_date_planned
        date end_date_actual
        string status
    }

    ASSET_PROJECT_ALLOCATIONS {
        int id PK
        int asset_id FK
        int project_id FK
        int allocated_by FK
        date allocation_date
        int released_by FK
        date release_date
        string condition_on_release
        string status
        string notes
    }
```

---

## 2. Daftar Entitas & Deskripsi

| Entitas | Deskripsi Singkat |
|---|---|
| `users` | Akun pengguna sistem, terhubung ke satu role & (opsional) satu department. |
| `roles` | Peran pengguna: Admin, Manajemen, Staff Inventaris, Teknisi, Karyawan. |
| `permissions` | Daftar hak akses granular (mis. `asset.create`, `asset.delete`). |
| `role_permissions` | Tabel pivot many-to-many antara `roles` dan `permissions`. |
| `categories` | Kategori aset (Laptop, Server, Networking, IoT, Software License, dll). |
| `brands` | Merek aset. |
| `suppliers` | Data pemasok/vendor pengadaan aset. |
| `locations` | Lokasi fisik penyimpanan aset (gedung/lantai/ruangan). |
| `departments` | Departemen internal perusahaan. |
| `assets` | Data induk aset IT — inti dari seluruh sistem. |
| `incoming_transactions` | Header transaksi barang masuk (pengadaan). |
| `incoming_transaction_details` | Detail item per transaksi masuk (bisa membuat entri `assets` baru). |
| `outgoing_transactions` | Transaksi barang keluar: dijual, hibah, dibuang, dipindahkan. |
| `borrowings` | Header peminjaman **individu** — aset pasti kembali ke gudang. |
| `borrowing_details` | Detail aset per peminjaman (satu peminjaman bisa banyak aset). |
| `returns` | Pencatatan & verifikasi kondisi aset saat dikembalikan dari peminjaman. |
| `maintenance` | Riwayat perbaikan/kerusakan aset. |
| `projects` | Data project/produksi yang menggunakan aset dalam jangka panjang. |
| `asset_project_allocations` | Riwayat alokasi aset ke project — aset **tidak** kembali ke gudang selama status aktif; dilepas lewat release atau dipindah lewat transfer. |

## 3. Ringkasan Relasi

| Dari | Ke | Kardinalitas | Catatan |
|---|---|---|---|
| `roles` | `users` | 1—N | Satu role dipakai banyak user. |
| `roles` ↔ `permissions` | via `role_permissions` | N—N | RBAC granular per role. |
| `categories` / `brands` / `suppliers` / `locations` / `departments` | `assets` | 1—N | Master data pengklasifikasi aset. |
| `incoming_transactions` | `incoming_transaction_details` | 1—N | Satu transaksi masuk bisa banyak item. |
| `borrowings` | `borrowing_details` | 1—N | Satu peminjaman bisa mencakup banyak aset. |
| `borrowing_details` | `returns` | 1—0..1 | Satu detail peminjaman punya maksimal satu pengembalian. |
| `assets` | `maintenance` | 1—N | Riwayat perbaikan per aset. |
| `projects` | `asset_project_allocations` | 1—N | Satu project bisa memakai banyak aset sekaligus/berturutan. |
| `assets` | `asset_project_allocations` | 1—N | Satu aset bisa punya banyak riwayat alokasi (tapi hanya 1 aktif — lihat NFR-11 di SRS.md). |

> **Constraint penting (di luar diagram, wajib diterapkan di level service/DB):** satu `asset_id` hanya boleh punya satu baris `asset_project_allocations` dengan `status = 'Active'` dalam satu waktu, dan hanya boleh punya satu `borrowing_details` yang belum di-*return* dalam satu waktu. Kombinasi keduanya memastikan status `assets.status` selalu konsisten dengan tepat satu sumber kebenaran (Borrowing **atau** Project Allocation **atau** Maintenance, tidak bisa dua-duanya sekaligus).
