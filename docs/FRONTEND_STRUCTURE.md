# Struktur Folder Frontend
## IT Asset Management System (ITAMS)

| Info | Keterangan |
|---|---|
| Dokumen | FRONTEND_STRUCTURE.md |
| Rujukan | SDD.md (§6 Struktur Endpoint API), PRD.md (§4 Fitur Utama) |
| Stack | React (via Vite) + React Router + Axios + Bootstrap 5 + Chart.js |

Struktur di bawah adalah pengembangan lebih rinci dari kerangka dasar di guideline (Bab 10), dipecah per modul fungsional supaya tiap anggota tim frontend bisa kerja di folder masing-masing tanpa banyak konflik merge.

---

## 1. Struktur Folder Lengkap

```
frontend/
├── public/
│   └── favicon.ico
│
├── src/
│   ├── assets/                      # Aset statis
│   │   └── images/                  # Logo perusahaan, ilustrasi, dll
│   │
│   ├── components/                  # Komponen reusable (bukan halaman utuh)
│   │   ├── common/                  # Button, Modal, Table, Pagination, Loader, InputField, dll
│   │   ├── layout/                  # Navbar, Sidebar, Footer, Breadcrumb
│   │   └── charts/                  # Wrapper Chart.js (BarChartCard, PieChartCard, dll)
│   │
│   ├── layouts/
│   │   ├── MainLayout.jsx           # Layout halaman setelah login (Navbar + Sidebar + content)
│   │   └── AuthLayout.jsx           # Layout halaman login (tanpa sidebar)
│   │
│   ├── pages/                       # Satu folder = satu modul fungsional
│   │   ├── auth/
│   │   │   └── Login.jsx
│   │   │
│   │   ├── dashboard/
│   │   │   └── Dashboard.jsx        # Ringkasan + grafik (asset per kategori/lokasi, tren pinjam, aset per project)
│   │   │
│   │   ├── master-data/
│   │   │   ├── Categories.jsx
│   │   │   ├── Brands.jsx
│   │   │   ├── Suppliers.jsx
│   │   │   ├── Locations.jsx
│   │   │   └── Departments.jsx
│   │   │
│   │   ├── assets/
│   │   │   ├── AssetList.jsx        # List + filter (kategori/lokasi/status/departemen)
│   │   │   ├── AssetDetail.jsx      # Detail aset + QR Code + riwayat status
│   │   │   └── AssetForm.jsx        # Form create/edit aset (termasuk upload foto)
│   │   │
│   │   ├── transactions/
│   │   │   ├── IncomingList.jsx     # Barang masuk
│   │   │   ├── IncomingForm.jsx
│   │   │   ├── OutgoingList.jsx     # Barang keluar
│   │   │   └── OutgoingForm.jsx
│   │   │
│   │   ├── borrowings/
│   │   │   ├── BorrowingList.jsx
│   │   │   ├── BorrowingRequestForm.jsx   # Karyawan ajukan pinjam
│   │   │   ├── BorrowingApproval.jsx      # Manajemen/Admin approve-reject
│   │   │   └── ReturnVerification.jsx     # Teknisi verifikasi kondisi saat kembali
│   │   │
│   │   ├── projects/                       # Modul Penggunaan Aset untuk Project
│   │   │   ├── ProjectList.jsx
│   │   │   ├── ProjectDetail.jsx           # Daftar aset yang dipakai + riwayat alokasi
│   │   │   ├── ProjectForm.jsx             # Create/edit project
│   │   │   └── AssetAllocationForm.jsx     # Alokasikan / release / transfer aset ke project
│   │   │
│   │   ├── maintenance/
│   │   │   ├── MaintenanceList.jsx
│   │   │   └── MaintenanceForm.jsx  # Lapor kerusakan / update status perbaikan
│   │   │
│   │   ├── reports/
│   │   │   └── Reports.jsx          # Export PDF/Excel (aset, peminjaman, maintenance, project)
│   │   │
│   │   ├── users/
│   │   │   ├── UserList.jsx
│   │   │   ├── UserForm.jsx
│   │   │   └── RoleManagement.jsx   # Assign permission ke role
│   │   │
│   │   └── NotFound.jsx             # 404 page
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx            # Deklarasi seluruh route (React Router)
│   │   ├── ProtectedRoute.jsx       # Guard: cek token + role sebelum render page
│   │   └── roleMenuConfig.js        # Konfigurasi menu sidebar per role
│   │
│   ├── services/                    # Satu file = satu resource API (pemanggil Axios)
│   │   ├── api.js                   # Instance Axios (baseURL, interceptor token, refresh)
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── masterDataService.js
│   │   ├── assetService.js
│   │   ├── transactionService.js    # incoming & outgoing
│   │   ├── borrowingService.js
│   │   ├── projectService.js        # allocations: alokasi/release/transfer
│   │   ├── maintenanceService.js
│   │   └── reportService.js
│   │
│   ├── context/
│   │   └── AuthContext.jsx          # Simpan user login, role, token, fungsi login/logout
│   │
│   ├── hooks/
│   │   └── useAuth.js               # Shortcut hook untuk konsumsi AuthContext
│   │
│   ├── utils/
│   │   ├── formatDate.js
│   │   ├── formatCurrency.js
│   │   └── constants.js             # Enum status aset, daftar role, dll (samakan dgn backend)
│   │
│   ├── App.jsx                      # Root component, bungkus AuthProvider + AppRoutes
│   └── main.jsx                     # Entry point Vite (ReactDOM.createRoot)
│
├── index.html
├── .env.example
├── package.json
└── vite.config.js
```

---

## 2. Pemetaan Folder `pages/` ke Modul & Role

| Folder | Modul (ref. PRD §4) | Role Utama Pengguna |
|---|---|---|
| `pages/auth` | Autentikasi | Semua role |
| `pages/dashboard` | Dashboard & Statistik | Semua role (data tampilan menyesuaikan role) |
| `pages/master-data` | Master Data | Admin, Staff Inventaris |
| `pages/assets` | Asset Management | Admin, Staff Inventaris (kelola); semua role (lihat) |
| `pages/transactions` | Barang Masuk / Keluar | Admin, Staff Inventaris |
| `pages/borrowings` | Peminjaman & Pengembalian | Karyawan (ajukan), Manajemen/Admin (approve), Teknisi (verifikasi) |
| `pages/projects` | Penggunaan Aset untuk Project | Admin, Staff Inventaris (kelola); Manajemen (lihat) |
| `pages/maintenance` | Maintenance | Karyawan (lapor), Teknisi (kelola) |
| `pages/reports` | Laporan / Export | Manajemen, Admin, Staff Inventaris |
| `pages/users` | User & Role Management | Admin |

## 3. Prinsip Penataan (mengikuti Bab 11 guideline)

- **Satu komponen satu file**, penamaan file & komponen pakai **PascalCase** (`AssetTable.jsx`, bukan `assetTable.jsx`).
- Panggilan Axios **tidak boleh langsung di dalam JSX** komponen — selalu lewat file di `services/`.
- `ProtectedRoute.jsx` mengecek token & role di sisi frontend, tapi ini **bukan pengganti** validasi role di backend (RBAC tetap wajib divalidasi di setiap endpoint, sesuai SRS NFR-02).
- `roleMenuConfig.js` jadi satu sumber kebenaran untuk menu sidebar per role, supaya tidak ada logic role tersebar di banyak komponen.
- Modul `projects/` dan `borrowings/` dipisah folder meski sama-sama "aset keluar dari gudang", karena alur dan pengguna form-nya berbeda (lihat SDD.md §5 — Activity Diagram Peminjaman vs Activity Diagram Project Allocation).
