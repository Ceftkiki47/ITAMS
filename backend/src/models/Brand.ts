import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface BrandAttributes {
  id: number;
  name: string;
  deleted_at: Date | null;
}

interface BrandCreationAttributes extends Optional<BrandAttributes, 'id' | 'deleted_at'> {}

class Brand extends Model<BrandAttributes, BrandCreationAttributes> implements BrandAttributes {
  public id!: number;
  public name!: string;
  public deleted_at!: Date | null;
}

Brand.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'brands',
    timestamps: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
  }
);

export default Brand;
