import { faChartPie, faDatabase, faLaptop, faRightLeft, faTools, faFileLines } from '@fortawesome/free-solid-svg-icons';

export const getRoleMenus = (roleName?: string) => {
  const menus = [];

  if (['Administrator', 'Admin', 'Manajemen'].includes(roleName || '')) {
    menus.push({ name: 'Dashboard', path: '/dashboard', icon: faChartPie });
  }
  
  if (['Administrator', 'Admin'].includes(roleName || '')) {
    menus.push({ 
      name: 'Master Data', 
      path: '#', // Prevents navigation
      icon: faDatabase,
      subMenu: [
        { name: 'Categories', path: '/master-data/categories' },
        { name: 'Brands', path: '/master-data/brands' },
        { name: 'Suppliers', path: '/master-data/suppliers' },
        { name: 'Locations', path: '/master-data/locations' },
        { name: 'Departments', path: '/master-data/departments' }
      ]
    });
  }

  if (['Administrator', 'Admin', 'Staff Inventaris'].includes(roleName || '')) {
    menus.push({ name: 'Assets', path: '/assets', icon: faLaptop });
  }

  if (['Administrator', 'Admin', 'Staff Inventaris', 'Manajemen', 'Karyawan'].includes(roleName || '')) {
    menus.push({ name: 'Borrowings', path: '/borrowings', icon: faRightLeft });
  }

  if (['Administrator', 'Admin', 'Teknisi'].includes(roleName || '')) {
    menus.push({ name: 'Maintenance', path: '/maintenance', icon: faTools });
  }

  if (['Administrator', 'Admin', 'Manajemen'].includes(roleName || '')) {
    menus.push({ name: 'Reports', path: '/reports', icon: faFileLines });
  }

  return menus;
};
