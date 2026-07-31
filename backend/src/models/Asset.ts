import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { AssetStatus } from '../types';

interface AssetAttributes {
  id: number;
  asset_code: string;
  name: string;
  category_id: number | null;
  brand_id: number | null;
  model: string | null;
  serial_number: string | null;
  purchase_date: Date | null;
  warranty_until: Date | null;
  supplier_id: number | null;
  location_id: number | null;
  department_id: number | null;
  status: AssetStatus;
  photo_url: string | null;
  qr_code_url: string | null;
  price: number | null;
}

interface AssetCreationAttributes extends Optional<AssetAttributes, 'id' | 'category_id' | 'brand_id' | 'model' | 'serial_number' | 'purchase_date' | 'warranty_until' | 'supplier_id' | 'location_id' | 'department_id' | 'status' | 'photo_url' | 'qr_code_url' | 'price'> {}

class Asset extends Model<AssetAttributes, AssetCreationAttributes> implements AssetAttributes {
  public id!: number;
  public asset_code!: string;
  public name!: string;
  public category_id!: number | null;
  public brand_id!: number | null;
  public model!: string | null;
  public serial_number!: string | null;
  public purchase_date!: Date | null;
  public warranty_until!: Date | null;
  public supplier_id!: number | null;
  public location_id!: number | null;
  public department_id!: number | null;
  public status!: AssetStatus;
  public photo_url!: string | null;
  public qr_code_url!: string | null;
  public price!: number | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Asset.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asset_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    name: { type: DataTypes.STRING(200), allowNull: false },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'categories', key: 'id' },
    },
    brand_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'brands', key: 'id' },
    },
    model: { type: DataTypes.STRING(100), allowNull: true },
    serial_number: { type: DataTypes.STRING(100), allowNull: true },
    purchase_date: { type: DataTypes.DATEONLY, allowNull: true },
    warranty_until: { type: DataTypes.DATEONLY, allowNull: true },
    supplier_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'suppliers', key: 'id' },
    },
    location_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'locations', key: 'id' },
    },
    department_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'departments', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM(...Object.values(AssetStatus)),
      allowNull: false,
      defaultValue: AssetStatus.AVAILABLE,
    },
    photo_url: { type: DataTypes.STRING(500), allowNull: true },
    qr_code_url: { type: DataTypes.STRING(500), allowNull: true },
    price: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
  },
  {
    sequelize,
    tableName: 'assets',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Asset;
