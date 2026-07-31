# Software Requirement Specification (SRS)
## IT Asset Management System (ITAMS)

| Info | Keterangan |
|---|---|
| Dokumen | SRS.md |
| Versi | 1.0 |
| Rujukan | PRD.md |

---

## 1. Kebutuhan Fungsional (Functional Requirements)

Kode: `FR-<modul>-<nomor>`

### 1.1 Authentication (AUTH)
| Kode | Requirement |
|---|---|
| FR-AUTH-01 | Sistem menyediakan endpoint login yang mengembalikan access token (JWT) & refresh token. |
| FR-AUTH-02 | Sistem menyediakan endpoint refresh token untuk memperpanjang sesi tanpa login ulang. |
| FR-AUTH-03 | Sistem menyediakan endpoint logout yang meng-invalidasi refresh token. |
| FR-AUTH-04 | Password disimpan dalam bentuk hash (bcrypt), tidak pernah plaintext. |
| FR-AUTH-05 | Setiap endpoint yang butuh login wajib divalidasi via JWT middleware. |

### 1.2 User & Role Management (USR)
| Kode | Requirement |
|---|---|
| FR-USR-01 | Admin dapat melakukan CRUD user. |
| FR-USR-02 | Admin dapat membuat role baru dan meng-assign kumpulan permission ke role tersebut. |
| FR-USR-03 | Setiap user memiliki tepat satu role aktif. |
| FR-USR-04 | Sistem menolak (403) request ke endpoint yang permission-nya tidak dimiliki role user. |

### 1.3 Master Data (MST)
| Kode | Requirement |
|---|---|
| FR-MST-01 | Staff Inventaris/Admin dapat CRUD Category, Brand, Supplier, Location, Department. |
| FR-MST-02 | Master data yang sudah terpakai di transaksi tidak boleh dihapus permanen (soft delete/nonaktifkan saja). |

### 1.4 Asset Management (AST)
| Kode | Requirement |
|---|---|
| FR-AST-01 | Sistem dapat membuat aset baru dengan field minimal: Asset Code, Nama, Kategori, Brand, Model, Serial Number, Purchase Date, Warranty, Supplier, Lokasi, Status, Foto. |
| FR-AST-02 | Asset Code digenerate unik oleh sistem (atau divalidasi unik jika diinput manual). |
| FR-AST-03 | Sistem otomatis men-generate QR Code untuk tiap aset yang dibuat, berisi referensi ke Asset Code/ID. |
| FR-AST-04 | Sistem mendukung upload foto aset (format jpg/png, ukuran maksimum ditentukan di SDD). |
| FR-AST-05 | Status aset mengikuti enum: Available, Borrowed, **In Use (Project)**, Maintenance, Broken, Lost, Disposed — dan berubah otomatis mengikuti alur transaksi terkait (peminjaman, alokasi project, maintenance, disposal). |
| FR-AST-08 | Sistem membedakan dua jenis "aset sedang tidak di gudang": **Borrowed** (dipinjam perorangan, pasti kembali lewat alur Peminjaman) dan **In Use (Project)** (dipakai untuk project, dilepas lewat alur Project Allocation, bukan alur pengembalian peminjaman). |
| FR-AST-06 | Sistem menyimpan riwayat perubahan status aset untuk keperluan audit/laporan. |
| FR-AST-07 | Aset dapat difilter/dicari berdasarkan kategori, lokasi, status, dan departemen. |

### 1.5 Barang Masuk / Incoming (INC)
| Kode | Requirement |
|---|---|
| FR-INC-01 | Staff Inventaris dapat mencatat transaksi barang masuk (invoice, supplier, PIC, tanggal). |
| FR-INC-02 | Satu transaksi masuk dapat memiliki banyak item (detail), masing-masing bisa langsung membuat entri Asset baru dengan status Available. |

### 1.6 Barang Keluar / Outgoing (OUT)
| Kode | Requirement |
|---|---|
| FR-OUT-01 | Staff Inventaris dapat mencatat transaksi keluar dengan tipe: Dijual, Hibah, Dibuang, Dipindahkan. |
| FR-OUT-02 | Saat transaksi keluar disetujui, status aset terkait otomatis berubah menjadi Disposed (untuk dijual/hibah/dibuang) atau lokasi aset ter-update (untuk dipindahkan). |

### 1.7 Peminjaman & Pengembalian (BRW)
| Kode | Requirement |
|---|---|
| FR-BRW-01 | Karyawan dapat mengajukan request peminjaman satu atau lebih aset. |
| FR-BRW-02 | Manajemen/Admin dapat approve atau reject request peminjaman. |
| FR-BRW-03 | Aset yang statusnya bukan Available tidak bisa diajukan untuk dipinjam — termasuk aset berstatus In Use (Project), yang harus di-release lebih dulu lewat modul Project Allocation sebelum bisa dipinjam perorangan. |
| FR-BRW-04 | Saat disetujui, status aset berubah menjadi Borrowed dan tercatat peminjamnya. |
| FR-BRW-05 | Karyawan/Teknisi dapat memproses pengembalian aset, mencatat kondisi aset saat kembali. |
| FR-BRW-06 | Teknisi memverifikasi kondisi aset saat pengembalian; jika rusak, aset otomatis dapat diarahkan ke modul Maintenance. |
| FR-BRW-07 | Status peminjaman mengikuti alur: Requested → Approved/Rejected → Borrowed → Returned → Done. |

### 1.8 Penggunaan Aset untuk Project (PRJ)
> Modul ini terpisah dari Peminjaman (BRW). Peminjaman = aset dipegang perorangan dan **pasti kembali ke gudang**. Project Allocation = aset dipakai untuk kebutuhan project/produksi dan **tidak kembali ke gudang** sampai sengaja dilepas (release) — sambil berjalan, sistem cukup mencatat "aset ini sedang dipakai Project A".

| Kode | Requirement |
|---|---|
| FR-PRJ-01 | Staff Inventaris/Admin dapat membuat data project (nama, kode project, departemen/PIC, tanggal mulai, estimasi tanggal selesai, status). |
| FR-PRJ-02 | Staff Inventaris/Admin dapat mengalokasikan satu atau lebih aset berstatus Available ke sebuah project. |
| FR-PRJ-03 | Saat aset dialokasikan, status aset otomatis berubah menjadi **In Use (Project)** dan sistem mencatat aset tersebut sedang dipakai project apa (nama/kode project tampil di detail aset). |
| FR-PRJ-04 | Sistem menyimpan riwayat alokasi per aset (kapan dialokasikan, ke project apa, oleh siapa) — satu aset bisa punya banyak riwayat alokasi sepanjang waktu, tapi hanya boleh punya **satu alokasi aktif** dalam satu waktu. |
| FR-PRJ-05 | Aset yang sedang In Use (Project) dapat **di-release** (kembali ke gudang, status → Available) atau **di-transfer** langsung ke project lain (status tetap In Use (Project), tanpa harus balik ke gudang dulu). |
| FR-PRJ-06 | Saat release, Teknisi/Staff Inventaris mencatat kondisi aset; jika rusak, status aset diarahkan ke Maintenance alih-alih Available. |
| FR-PRJ-07 | Sistem menampilkan daftar aset per project beserta durasi pemakaian (allocation_date s.d. release_date atau "masih berjalan"). |
| FR-PRJ-08 | Project dapat ditandai Closed; sistem menampilkan peringatan (bukan aksi otomatis) jika masih ada aset yang belum di-release saat project ditutup. |

### 1.9 Maintenance (MNT)
| Kode | Requirement |
|---|---|
| FR-MNT-01 | Karyawan/Teknisi dapat melaporkan kerusakan aset. |
| FR-MNT-02 | Teknisi mencatat vendor (jika perbaikan eksternal), biaya, dan status perbaikan. |
| FR-MNT-03 | Status aset otomatis menjadi Maintenance saat laporan dibuat, dan kembali ke Available/Broken saat maintenance selesai/gagal. |

### 1.10 Dashboard & Statistik (DSH)
| Kode | Requirement |
|---|---|
| FR-DSH-01 | Sistem menyediakan endpoint agregasi: jumlah aset per kategori, per lokasi, per status. |
| FR-DSH-02 | Sistem menyediakan endpoint tren peminjaman bulanan (jumlah peminjaman per bulan). |
| FR-DSH-03 | Menu dan data dashboard menyesuaikan role yang login. |
| FR-DSH-04 | Sistem menyediakan endpoint jumlah aset per project aktif (untuk grafik "aset terpakai project"). |

### 1.11 Laporan / Export (RPT)
| Kode | Requirement |
|---|---|
| FR-RPT-01 | Sistem dapat men-generate laporan aset, peminjaman, dan maintenance dalam format PDF. |
| FR-RPT-02 | Sistem dapat men-generate laporan yang sama dalam format Excel. |
| FR-RPT-03 | Laporan dapat difilter berdasarkan rentang tanggal dan/atau kategori/lokasi. |
| FR-RPT-04 | Sistem dapat men-generate laporan pemakaian aset per project (daftar aset, tanggal alokasi, tanggal release, durasi pemakaian) dalam format PDF/Excel. |

---

## 2. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kode | Aspek | Requirement |
|---|---|---|
| NFR-01 | Security | Semua endpoint privat wajib JWT; password di-hash bcrypt; input tervalidasi di backend (express-validator/Joi). |
| NFR-02 | Security | RBAC divalidasi di setiap endpoint (middleware), bukan hanya disembunyikan di UI. |
| NFR-03 | Security | Kredensial (DB, JWT secret) disimpan di `.env`, tidak pernah di-hardcode/commit ke repo. |
| NFR-04 | Performance | Endpoint listing (assets, transactions) mendukung pagination agar tidak membebani response saat data besar. |
| NFR-05 | Usability | Response API konsisten (`success`, `message`, `data`) agar mudah dikonsumsi frontend. |
| NFR-06 | Reliability | Operasi yang melibatkan banyak tabel (misal approve peminjaman → update banyak aset) menggunakan transaction DB agar atomik. |
| NFR-07 | Maintainability | Kode mengikuti struktur folder standar (controllers/models/routes/middlewares/services) dan konsisten pakai Sequelize di seluruh backend. |
| NFR-08 | Documentation | Setiap endpoint terdokumentasi Swagger (method, path, request body, response, status code). |
| NFR-09 | Compatibility | Frontend adalah SPA responsif (desktop & tablet minimum), dikonsumsi lewat REST API murni. |
| NFR-10 | Auditability | Perubahan status aset dan transaksi tercatat dengan timestamp dan PIC (created_by) untuk kebutuhan audit/laporan. |
| NFR-11 | Data Integrity | Satu aset hanya boleh punya satu alokasi project **aktif** dalam satu waktu (divalidasi di level service/DB constraint, bukan hanya di frontend). |

## 3. Kebutuhan Antarmuka (Interface Requirements)

- **API ↔ Frontend:** REST API berformat JSON, dikonsumsi via Axios dari `frontend/src/services/`.
- **Autentikasi:** Access token dikirim via header `Authorization: Bearer <token>`.
- **File upload:** `multipart/form-data` untuk foto aset (Multer di backend).
- **Dokumentasi API:** Swagger UI tersedia di endpoint `/api-docs` (dev/staging).
