import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { AllocationStatus } from '../types';

interface AssetProjectAllocationAttributes {
  id: number;
  asset_id: number;
  project_id: number;
  allocated_by: number;
  allocation_date: Date;
  released_by: number | null;
  release_date: Date | null;
  condition_on_release: string | null;
  status: AllocationStatus;
  notes: string | null;
}

interface AssetProjectAllocationCreationAttributes extends Optional<AssetProjectAllocationAttributes, 'id' | 'released_by' | 'release_date' | 'condition_on_release' | 'status' | 'notes'> {}

class AssetProjectAllocation extends Model<AssetProjectAllocationAttributes, AssetProjectAllocationCreationAttributes> implements AssetProjectAllocationAttributes {
  public id!: number;
  public asset_id!: number;
  public project_id!: number;
  public allocated_by!: number;
  public allocation_date!: Date;
  public released_by!: number | null;
  public release_date!: Date | null;
  public condition_on_release!: string | null;
  public status!: AllocationStatus;
  public notes!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

AssetProjectAllocation.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asset_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'assets', key: 'id' } },
    project_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'projects', key: 'id' } },
    allocated_by: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
    allocation_date: { type: DataTypes.DATEONLY, allowNull: false },
    released_by: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
    release_date: { type: DataTypes.DATEONLY, allowNull: true },
    condition_on_release: { type: DataTypes.STRING(255), allowNull: true },
    status: { type: DataTypes.ENUM(...Object.values(AllocationStatus)), allowNull: false, defaultValue: AllocationStatus.ACTIVE },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'asset_project_allocations', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default AssetProjectAllocation;
