import bcrypt from 'bcryptjs';
import { sequelize, Role, Permission, RolePermission, User, Department } from '../models';

/**
 * Seed script — populates the database with initial data:
 * - 5 Roles
 * - Permission codes
 * - Role-Permission mappings
 * - 1 Department (IT)
 * - 1 Admin user (admin@itams.com)
 */
const seed = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    // Sync all tables
    await sequelize.sync({ force: true });
    console.log('✅ Tables recreated');

    // --- 1. Roles ---
    const roles = await Role.bulkCreate([
      { name: 'Admin', description: 'Kontrol penuh sistem' },
      { name: 'Manajemen', description: 'Dashboard, laporan, approval' },
      { name: 'Staff Inventaris', description: 'Kelola aset harian, barang masuk/keluar' },
      { name: 'Teknisi', description: 'Maintenance, verifikasi kondisi aset' },
      { name: 'Karyawan', description: 'Lihat aset, ajukan peminjaman, lapor kerusakan' },
    ]);
    console.log(`✅ ${roles.length} roles seeded`);

    // --- 2. Permissions ---
    const permissionCodes = [
      // User management
      { code: 'user.create', description: 'Membuat user baru' },
      { code: 'user.read', description: 'Melihat data user' },
      { code: 'user.update', description: 'Mengupdate data user' },
      { code: 'user.delete', description: 'Menonaktifkan user' },
      // Master data
      { code: 'master.create', description: 'Membuat master data' },
      { code: 'master.read', description: 'Melihat master data' },
      { code: 'master.update', description: 'Mengupdate master data' },
      { code: 'master.delete', description: 'Menghapus master data' },
      // Asset
      { code: 'asset.create', description: 'Membuat aset baru' },
      { code: 'asset.read', description: 'Melihat data aset' },
      { code: 'asset.update', description: 'Mengupdate data aset' },
      { code: 'asset.delete', description: 'Menonaktifkan aset' },
      // Incoming transaction
      { code: 'incoming.create', description: 'Mencatat barang masuk' },
      { code: 'incoming.read', description: 'Melihat barang masuk' },
      // Outgoing transaction
      { code: 'outgoing.create', description: 'Mencatat barang keluar' },
      { code: 'outgoing.read', description: 'Melihat barang keluar' },
      // Borrowing
      { code: 'borrowing.request', description: 'Mengajukan peminjaman' },
      { code: 'borrowing.approve', description: 'Approve/reject peminjaman' },
      { code: 'borrowing.read', description: 'Melihat data peminjaman' },
      { code: 'borrowing.return', description: 'Memproses pengembalian' },
      { code: 'return.verify', description: 'Verifikasi kondisi pengembalian' },
      // Project allocation
      { code: 'project.create', description: 'Membuat project' },
      { code: 'project.read', description: 'Melihat data project' },
      { code: 'project.update', description: 'Mengupdate project' },
      { code: 'allocation.create', description: 'Mengalokasikan aset ke project' },
      { code: 'allocation.release', description: 'Melepas aset dari project' },
      { code: 'allocation.transfer', description: 'Transfer aset antar project' },
      // Maintenance
      { code: 'maintenance.create', description: 'Melaporkan kerusakan' },
      { code: 'maintenance.read', description: 'Melihat data maintenance' },
      { code: 'maintenance.update', description: 'Mengupdate status maintenance' },
      // Dashboard & report
      { code: 'dashboard.read', description: 'Melihat dashboard' },
      { code: 'report.export', description: 'Export laporan PDF/Excel' },
    ];

    const permissions = await Permission.bulkCreate(permissionCodes);
    console.log(`✅ ${permissions.length} permissions seeded`);

    // --- 3. Role-Permission Mapping ---
    // Helper: find permission id by code
    const pId = (code: string): number => {
      const p = permissions.find((p) => p.getDataValue('code') === code);
      if (!p) throw new Error(`Permission ${code} not found`);
      return p.getDataValue('id');
    };

    const rId = (name: string): number => {
      const r = roles.find((r) => r.getDataValue('name') === name);
      if (!r) throw new Error(`Role ${name} not found`);
      return r.getDataValue('id');
    };

    // Admin gets ALL permissions (handled in rbac middleware, but map anyway)
    const adminMappings = permissions.map((p) => ({
      role_id: rId('Admin'),
      permission_id: p.getDataValue('id'),
    }));

    // Manajemen
    const manajemenPerms = [
      'asset.read', 'master.read', 'borrowing.approve', 'borrowing.read',
      'project.read', 'incoming.read', 'outgoing.read', 'maintenance.read',
      'dashboard.read', 'report.export',
    ];

    // Staff Inventaris
    const staffPerms = [
      'master.create', 'master.read', 'master.update', 'master.delete',
      'asset.create', 'asset.read', 'asset.update',
      'incoming.create', 'incoming.read', 'outgoing.create', 'outgoing.read',
      'borrowing.read', 'borrowing.return',
      'project.create', 'project.read', 'project.update',
      'allocation.create', 'allocation.release', 'allocation.transfer',
      'maintenance.read', 'dashboard.read', 'report.export',
    ];

    // Teknisi
    const teknisiPerms = [
      'asset.read', 'borrowing.read', 'borrowing.return', 'return.verify',
      'allocation.release', 'maintenance.create', 'maintenance.read', 'maintenance.update',
      'dashboard.read',
    ];

    // Karyawan
    const karyawanPerms = [
      'asset.read', 'borrowing.request', 'borrowing.read', 'borrowing.return',
      'maintenance.create', 'dashboard.read',
    ];

    const mappings = [
      ...adminMappings,
      ...manajemenPerms.map((code) => ({ role_id: rId('Manajemen'), permission_id: pId(code) })),
      ...staffPerms.map((code) => ({ role_id: rId('Staff Inventaris'), permission_id: pId(code) })),
      ...teknisiPerms.map((code) => ({ role_id: rId('Teknisi'), permission_id: pId(code) })),
      ...karyawanPerms.map((code) => ({ role_id: rId('Karyawan'), permission_id: pId(code) })),
    ];

    await RolePermission.bulkCreate(mappings);
    console.log(`✅ ${mappings.length} role-permission mappings seeded`);

    // --- 4. Default Department ---
    const dept = await Department.create({ name: 'IT' });
    console.log('✅ Default department seeded');

    // --- 5. Users for All Roles ---
    const defaultPasswordHash = await bcrypt.hash('123456', 10);
    const adminPasswordHash = await bcrypt.hash('admin123', 10);

    const usersData = [
      {
        name: 'Administrator',
        email: 'admin@itams.com',
        password_hash: adminPasswordHash,
        role_id: rId('Admin'),
        department_id: dept.getDataValue('id'),
      },
      {
        name: 'Manajer IT',
        email: 'manajemen@itams.com',
        password_hash: defaultPasswordHash,
        role_id: rId('Manajemen'),
        department_id: dept.getDataValue('id'),
      },
      {
        name: 'Staff Inventaris',
        email: 'staff@itams.com',
        password_hash: defaultPasswordHash,
        role_id: rId('Staff Inventaris'),
        department_id: dept.getDataValue('id'),
      },
      {
        name: 'Teknisi IT',
        email: 'teknisi@itams.com',
        password_hash: defaultPasswordHash,
        role_id: rId('Teknisi'),
        department_id: dept.getDataValue('id'),
      },
      {
        name: 'Karyawan User',
        email: 'karyawan@itams.com',
        password_hash: defaultPasswordHash,
        role_id: rId('Karyawan'),
        department_id: dept.getDataValue('id'),
      },
    ];

    await User.bulkCreate(usersData);
    console.log('✅ Seeder users for all roles created!');

    console.log('\n🎉 Seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
