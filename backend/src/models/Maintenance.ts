import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { MaintenanceStatus } from '../types';

interface MaintenanceAttributes {
  id: number;
  asset_id: number;
  reported_by: number;
  issue_description: string;
  vendor: string | null;
  technician_id: number | null;
  cost: number | null;
  status: MaintenanceStatus;
  start_date: Date | null;
  end_date: Date | null;
  notes: string | null;
}

interface MaintenanceCreationAttributes extends Optional<MaintenanceAttributes, 'id' | 'vendor' | 'technician_id' | 'cost' | 'status' | 'start_date' | 'end_date' | 'notes'> {}

class Maintenance extends Model<MaintenanceAttributes, MaintenanceCreationAttributes> implements MaintenanceAttributes {
  public id!: number;
  public asset_id!: number;
  public reported_by!: number;
  public issue_description!: string;
  public vendor!: string | null;
  public technician_id!: number | null;
  public cost!: number | null;
  public status!: MaintenanceStatus;
  public start_date!: Date | null;
  public end_date!: Date | null;
  public notes!: string | null;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Maintenance.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asset_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'assets', key: 'id' } },
    reported_by: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
    issue_description: { type: DataTypes.TEXT, allowNull: false },
    vendor: { type: DataTypes.STRING(200), allowNull: true },
    technician_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
    cost: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    status: { type: DataTypes.ENUM(...Object.values(MaintenanceStatus)), allowNull: false, defaultValue: MaintenanceStatus.REPORTED },
    start_date: { type: DataTypes.DATEONLY, allowNull: true },
    end_date: { type: DataTypes.DATEONLY, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'maintenance', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default Maintenance;
