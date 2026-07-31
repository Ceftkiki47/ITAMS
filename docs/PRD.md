# Product Requirement Document (PRD)
## IT Asset Management System (ITAMS)
### Studi Kasus: PT. Makerindo Prima Solusi

| Info | Keterangan |
|---|---|
| Dokumen | PRD.md |
| Versi | 1.0 |
| Status | Draft — Tahap 1 (Perencanaan & Analisis Kebutuhan) |

---

## 1. Latar Belakang

PT. Makerindo Prima Solusi bergerak di bidang pengembangan software dan perangkat IoT. Jumlah aset IT (laptop, server, perangkat jaringan, perangkat IoT, lisensi software) terus bertambah seiring pertumbuhan proyek dan karyawan, sementara pencatatan masih manual (spreadsheet/kertas).

Masalah utama yang ditemukan:

1. Tidak jelas siapa yang sedang memegang/meminjam aset tertentu.
2. Sulit melacak aset yang sedang maintenance, rusak, atau hilang.
3. Proses peminjaman dan pengembalian tidak terdokumentasi dengan baik.
4. Tidak ada laporan akurat untuk pengambilan keputusan manajemen.
5. Aset yang dipakai untuk kebutuhan project (produksi) tidak sama dengan aset yang dipinjam perorangan — aset jenis ini tidak kembali ke gudang dalam waktu dekat, tapi selama ini tidak ada catatan "aset X sedang dipakai project apa", sehingga sulit dibedakan mana yang benar-benar hilang dan mana yang sedang terpakai project.

ITAMS dibangun sebagai sistem berbasis web untuk mencatat, meminjamkan, mengembalikan, dan memelihara aset IT secara terpusat dan real-time.

## 2. Tujuan Produk

- Menyediakan satu sumber data aset yang akurat dan real-time bagi seluruh perusahaan.
- Mendigitalkan alur peminjaman/pengembalian aset lengkap dengan status dan riwayat.
- Menyediakan dashboard & laporan (PDF/Excel) untuk pengambilan keputusan manajemen.
- Menerapkan kontrol akses berbasis role di setiap endpoint, bukan hanya di tampilan.

## 3. Target Pengguna & Role

| Role | Kebutuhan Utama |
|---|---|
| **Admin** | Kontrol penuh sistem: user, role, permission, seluruh master data & modul. |
| **Manajemen** | Melihat dashboard/laporan ringkas, approve peminjaman/pengadaan bernilai besar. |
| **Staff Inventaris** | Input & kelola aset harian, barang masuk/keluar, supplier. |
| **Teknisi (IT Support)** | Menangani maintenance, verifikasi kondisi aset saat pengembalian. |
| **Karyawan** | Melihat aset yang sedang dipegang, mengajukan peminjaman, melaporkan kerusakan. |

## 4. Fitur Utama (Ringkasan per Modul)

1. **Autentikasi & Otorisasi** — login JWT, refresh token, RBAC per endpoint.
2. **User & Role Management** — CRUD user, assign role & permission granular.
3. **Master Data** — Category, Brand, Supplier, Location, Department.
4. **Asset Management** — CRUD aset, generate QR Code per aset, upload foto, riwayat status.
5. **Barang Masuk (Incoming)** — pencatatan pengadaan: invoice, supplier, qty, harga, PIC.
6. **Barang Keluar (Outgoing)** — dijual, hibah, dibuang, dipindahkan.
7. **Peminjaman & Pengembalian** — alur request → approve → borrowed → return → done. Ditujukan untuk peminjaman **individu** dengan aset yang dipastikan kembali ke gudang.
8. **Penggunaan Aset untuk Project** — alokasi aset ke sebuah project (mis. project produksi/IoT tertentu). Berbeda dari peminjaman: aset **tidak** dianggap "kembali ke gudang", melainkan berpindah status menjadi *In Use (Project)* dengan keterangan sedang dipakai Project A/B, sampai dilepas (release) atau dipindah (transfer) ke project lain.
9. **Maintenance** — pencatatan kerusakan, vendor/teknisi, biaya, status perbaikan.
10. **Dashboard & Statistik** — grafik aset per kategori, per lokasi, tren peminjaman bulanan, dan aset per project aktif.
11. **Laporan (Export)** — export PDF & Excel untuk seluruh modul transaksi, termasuk laporan pemakaian aset per project.

## 5. Ruang Lingkup

**Termasuk (in-scope):**
- Manajemen aset IT (hardware, software, IoT), peminjaman/pengembalian internal.
- Alokasi aset ke project (penggunaan untuk produksi) — terpisah dari alur peminjaman individu, termasuk release & transfer antar-project.
- Barang masuk (pengadaan) & barang keluar (disposal/hibah/dll).
- Maintenance/perbaikan aset.
- Dashboard, laporan export PDF/Excel.
- Autentikasi & otorisasi berbasis role.

**Tidak termasuk (out-of-scope, fase awal):**
- Integrasi sistem akuntansi/keuangan.
- Aplikasi mobile native (fokus web responsif).
- Notifikasi email/WhatsApp (pengembangan lanjutan).

## 6. Asumsi & Batasan

- Backend murni REST API (JSON), tidak merender tampilan (bukan pola Blade).
- Satu database MySQL, akses terpusat via API.
- Setiap endpoint tervalidasi role di backend — validasi frontend saja tidak cukup.
- Tim frontend dan backend bekerja paralel di branch masing-masing (`frontend`, `backend`) dalam satu monorepo.

## 7. Kriteria Sukses (Definition of Done — level produk)

- Seluruh 10 modul fungsional (Bab 4) berjalan end-to-end dan lolos QC (Tahap 9).
- Seluruh endpoint terdokumentasi di Swagger dan diuji dengan Postman Collection.
- RBAC teruji: setiap role hanya bisa mengakses aksi yang diizinkan (diverifikasi lewat Postman, bukan asumsi UI).
- Dashboard menampilkan data real dari database, bukan data dummy.
- Laporan PDF/Excel berhasil di-generate dan bisa diunduh dari UI.
