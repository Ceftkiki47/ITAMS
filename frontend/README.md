# ITAMS Frontend

Aplikasi antarmuka pengguna (Frontend) untuk **IT Asset Management System** bergaya modern dan responsif.

## 🛠 Tech Stack
- **Build Tool**: Vite
- **Framework**: React 18
- **Bahasa**: TypeScript
- **Styling**: Vanilla CSS + Bootstrap 5 (CSS framework)
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Ikon**: FontAwesome

## 📂 Struktur Direktori
```text
frontend/
├── src/
│   ├── assets/       # Gambar, font statis
│   ├── components/   # Komponen UI yang dapat digunakan kembali (Tombol, Modal, dll)
│   ├── pages/        # Komponen level halaman (Login, Dashboard, dll)
│   ├── services/     # Axios API service & interceptors
│   ├── App.tsx       # Root routing aplikasi
│   ├── index.css     # Gaya CSS global dan override Bootstrap
│   └── main.tsx      # Entry point aplikasi
├── index.html        # HTML shell
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🚀 Cara Menjalankan (Development)

1. Pastikan Anda berada di dalam folder `frontend/`.
2. Install semua dependensi:
   ```bash
   npm install
   ```
3. Jalankan Vite development server:
   ```bash
   npm run dev
   ```
4. Buka URL yang muncul di terminal (biasanya **[http://localhost:5173](http://localhost:5173)**).

## 🎨 Panduan Desain
- **Warna Utama**: Biru (`#266DF0`) untuk aksi (tombol, tautan aktif).
- **Tipografi**: Menggunakan keluarga font **Inter** dari Google Fonts yang bersih dan premium.
- **Micro-Animations**: Digunakan di hover tombol, transisi kartu, dan notifikasi (_toast_) untuk memberikan kesan _app-like_ yang hidup.
- Semua form input didesain dengan _outline_ halus dan transisi fokus bergaya modern (bukan _default_ bawaan browser).
