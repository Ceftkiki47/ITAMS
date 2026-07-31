import sequelize from '../config/database';

// Import all models
import Role from './Role';
import Permission from './Permission';
import RolePermission from './RolePermission';
import Department from './Department';
import User from './User';
import Category from './Category';
import Brand from './Brand';
import Supplier from './Supplier';
import Location from './Location';
import Asset from './Asset';
import IncomingTransaction from './IncomingTransaction';
import IncomingTransactionDetail from './IncomingTransactionDetail';
import OutgoingTransaction from './OutgoingTransaction';
import Borrowing from './Borrowing';
import BorrowingDetail from './BorrowingDetail';
import Return from './Return';
import Maintenance from './Maintenance';
import Project from './Project';
import AssetProjectAllocation from './AssetProjectAllocation';

// ============================================
// ASSOCIATIONS
// ============================================

// --- Role & Permission (N:N via RolePermission) ---
Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'role_id', otherKey: 'permission_id', as: 'permissions' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'permission_id', otherKey: 'role_id', as: 'roles' });

// --- Role -> Users (1:N) ---
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// --- Department -> Users (1:N) ---
Department.hasMany(User, { foreignKey: 'department_id', as: 'users' });
User.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// --- Master Data -> Asset (1:N) ---
Category.hasMany(Asset, { foreignKey: 'category_id', as: 'assets' });
Asset.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

Brand.hasMany(Asset, { foreignKey: 'brand_id', as: 'assets' });
Asset.belongsTo(Brand, { foreignKey: 'brand_id', as: 'brand' });

Supplier.hasMany(Asset, { foreignKey: 'supplier_id', as: 'assets' });
Asset.belongsTo(Supplier, { foreignKey: 'supplier_id', as: 'supplier' });

Location.hasMany(Asset, { foreignKey: 'location_id', as: 'assets' });
Asset.belongsTo(Location, { foreignKey: 'location_id', as: 'location' });

Department.hasMany(Asset, { foreignKey: 'department_id', as: 'assets' });
Asset.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// --- Incoming Transaction ---
Supplier.hasMany(IncomingTransaction, { foreignKey: 'supplier_id', as: 'incomingTransactions' });
IncomingTransaction.belongsTo(Supplier, { foreignKey: 'supplier_id', as: 'supplier' });

User.hasMany(IncomingTransaction, { foreignKey: 'pic_user_id', as: 'incomingTransactions' });
IncomingTransaction.belongsTo(User, { foreignKey: 'pic_user_id', as: 'pic' });

IncomingTransaction.hasMany(IncomingTransactionDetail, { foreignKey: 'incoming_transaction_id', as: 'details' });
IncomingTransactionDetail.belongsTo(IncomingTransaction, { foreignKey: 'incoming_transaction_id', as: 'transaction' });

Asset.hasMany(IncomingTransactionDetail, { foreignKey: 'asset_id', as: 'incomingDetails' });
IncomingTransactionDetail.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// --- Outgoing Transaction ---
Asset.hasMany(OutgoingTransaction, { foreignKey: 'asset_id', as: 'outgoingTransactions' });
OutgoingTransaction.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

User.hasMany(OutgoingTransaction, { foreignKey: 'pic_user_id', as: 'outgoingTransactions' });
OutgoingTransaction.belongsTo(User, { foreignKey: 'pic_user_id', as: 'pic' });

// --- Borrowing ---
User.hasMany(Borrowing, { foreignKey: 'user_id', as: 'borrowings' });
Borrowing.belongsTo(User, { foreignKey: 'user_id', as: 'requester' });

User.hasMany(Borrowing, { foreignKey: 'approved_by', as: 'approvedBorrowings' });
Borrowing.belongsTo(User, { foreignKey: 'approved_by', as: 'approver' });

Borrowing.hasMany(BorrowingDetail, { foreignKey: 'borrowing_id', as: 'details' });
BorrowingDetail.belongsTo(Borrowing, { foreignKey: 'borrowing_id', as: 'borrowing' });

Asset.hasMany(BorrowingDetail, { foreignKey: 'asset_id', as: 'borrowingDetails' });
BorrowingDetail.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

// --- Return (1:1 with BorrowingDetail) ---
BorrowingDetail.hasOne(Return, { foreignKey: 'borrowing_detail_id', as: 'return' });
Return.belongsTo(BorrowingDetail, { foreignKey: 'borrowing_detail_id', as: 'borrowingDetail' });

User.hasMany(Return, { foreignKey: 'verified_by', as: 'verifiedReturns' });
Return.belongsTo(User, { foreignKey: 'verified_by', as: 'verifier' });

// --- Maintenance ---
Asset.hasMany(Maintenance, { foreignKey: 'asset_id', as: 'maintenanceRecords' });
Maintenance.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

User.hasMany(Maintenance, { foreignKey: 'reported_by', as: 'reportedMaintenance' });
Maintenance.belongsTo(User, { foreignKey: 'reported_by', as: 'reporter' });

User.hasMany(Maintenance, { foreignKey: 'technician_id', as: 'assignedMaintenance' });
Maintenance.belongsTo(User, { foreignKey: 'technician_id', as: 'technician' });

// --- Project ---
Department.hasMany(Project, { foreignKey: 'department_id', as: 'projects' });
Project.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

User.hasMany(Project, { foreignKey: 'pic_user_id', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'pic_user_id', as: 'pic' });

// --- Asset Project Allocation ---
Project.hasMany(AssetProjectAllocation, { foreignKey: 'project_id', as: 'allocations' });
AssetProjectAllocation.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

Asset.hasMany(AssetProjectAllocation, { foreignKey: 'asset_id', as: 'projectAllocations' });
AssetProjectAllocation.belongsTo(Asset, { foreignKey: 'asset_id', as: 'asset' });

User.hasMany(AssetProjectAllocation, { foreignKey: 'allocated_by', as: 'allocatedAssets' });
AssetProjectAllocation.belongsTo(User, { foreignKey: 'allocated_by', as: 'allocator' });

User.hasMany(AssetProjectAllocation, { foreignKey: 'released_by', as: 'releasedAssets' });
AssetProjectAllocation.belongsTo(User, { foreignKey: 'released_by', as: 'releaser' });

// ============================================
// EXPORTS
// ============================================
export {
  sequelize,
  Role,
  Permission,
  RolePermission,
  Department,
  User,
  Category,
  Brand,
  Supplier,
  Location,
  Asset,
  IncomingTransaction,
  IncomingTransactionDetail,
  OutgoingTransaction,
  Borrowing,
  BorrowingDetail,
  Return,
  Maintenance,
  Project,
  AssetProjectAllocation,
};
