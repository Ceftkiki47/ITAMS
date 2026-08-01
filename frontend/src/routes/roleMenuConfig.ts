import { faChartPie, faDatabase, faLaptop, faRightLeft, faTools, faFileLines } from '@fortawesome/free-solid-svg-icons';

export const getRoleMenus = (roleName?: string) => {
  const menus = [];

  if (['Administrator', 'Admin', 'Manajemen'].includes(roleName || '')) {
    menus.push({ name: 'Dasbor', path: '/dashboard', icon: faChartPie });
  }
  
  if (['Administrator', 'Admin'].includes(roleName || '')) {
    menus.push({ 
      name: 'Data Master', 
      path: '#', // Prevents navigation
      icon: faDatabase,
      subMenu: [
        { name: 'Kategori', path: '/master-data/categories' },
        { name: 'Merek', path: '/master-data/brands' },
        { name: 'Pemasok', path: '/master-data/suppliers' },
        { name: 'Lokasi', path: '/master-data/locations' },
        { name: 'Departemen', path: '/master-data/departments' }
      ]
    });
  }

  if (['Administrator', 'Admin', 'Staff Inventaris'].includes(roleName || '')) {
    menus.push({ name: 'Aset', path: '/assets', icon: faLaptop });
  }

  if (['Administrator', 'Admin', 'Staff Inventaris', 'Manajemen', 'Karyawan'].includes(roleName || '')) {
    menus.push({ name: 'Peminjaman', path: '/borrowings', icon: faRightLeft });
  }

  if (['Administrator', 'Admin', 'Teknisi'].includes(roleName || '')) {
    menus.push({ name: 'Pemeliharaan', path: '/maintenance', icon: faTools });
  }

  if (['Administrator', 'Admin', 'Manajemen'].includes(roleName || '')) {
    menus.push({ name: 'Laporan', path: '/reports', icon: faFileLines });
  }

  return menus;
};
