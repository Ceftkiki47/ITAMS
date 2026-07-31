# CustomPagination Component

Komponen `CustomPagination` adalah komponen antarmuka yang membungkus (wrapper) `<Pagination>` dari `react-bootstrap`. Komponen ini dirancang untuk menangani render nomor halaman, tombol Previous/Next, serta First/Last secara otomatis dengan gaya yang rapi.

## Lokasi File
`frontend/src/components/common/CustomPagination.tsx`

## Props

| Prop Name | Type | Required | Deskripsi |
|---|---|---|---|
| `currentPage` | `number` | Ya | Halaman yang sedang aktif saat ini (1-indexed). |
| `totalPages` | `number` | Ya | Total jumlah halaman dari backend. |
| `onPageChange` | `(page: number) => void` | Ya | Callback function yang dijalankan ketika user mengklik halaman lain. |
| `maxPageItems`| `number` | Tidak | Batas maksimal tombol angka halaman yang ditampilkan sebelum dipotong dengan ellipsis (...). Default: 5. |

## Contoh Penggunaan (React)

```tsx
import React, { useState, useEffect } from 'react';
import CustomPagination from '../../components/common/CustomPagination';
import api from '../../services/api';

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const limit = 10; // jumlah item per halaman

  useEffect(() => {
    fetchItems(currentPage);
  }, [currentPage]);

  const fetchItems = async (page: number) => {
    try {
      // Mengirimkan parameter page dan limit ke backend
      const res = await api.get(`/items?page=${page}&limit=${limit}`);
      setItems(res.data.data);
      setTotalPages(res.data.meta.totalPages); // meta.totalPages dari backend
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      {/* Tampilkan data... */}
      <ul>{items.map(item => <li key={item.id}>{item.name}</li>)}</ul>

      {/* Tampilkan Paginasi */}
      <CustomPagination 
        currentPage={currentPage} 
        totalPages={totalPages} 
        onPageChange={(page) => setCurrentPage(page)} 
      />
    </div>
  );
};
```

## Fitur Unggulan
- Otomatis menyembunyikan paginasi jika `totalPages <= 1`.
- Mencegah klik di luar batas halaman (`page < 1` atau `page > totalPages`).
- Menambahkan **Ellipsis** (...) secara pintar di antara tombol jika halaman berjumlah sangat banyak.
- Memiliki ukuran compact (`size="sm"`) dan diletakkan di sebelah kanan (*justify-content-end*) untuk menyesuaikan tata letak tabel modern.
