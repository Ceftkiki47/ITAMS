import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface LocationAttributes {
  id: number;
  name: string;
  building: string | null;
  floor: string | null;
  room: string | null;
  deleted_at: Date | null;
}

interface LocationCreationAttributes extends Optional<LocationAttributes, 'id' | 'building' | 'floor' | 'room' | 'deleted_at'> {}

class Location extends Model<LocationAttributes, LocationCreationAttributes> implements LocationAttributes {
  public id!: number;
  public name!: string;
  public building!: string | null;
  public floor!: string | null;
  public room!: string | null;
  public deleted_at!: Date | null;
}

Location.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    building: { type: DataTypes.STRING(100), allowNull: true },
    floor: { type: DataTypes.STRING(20), allowNull: true },
    room: { type: DataTypes.STRING(50), allowNull: true },
    deleted_at: { type: DataTypes.DATE, allowNull: true },
  },
  {
    sequelize,
    tableName: 'locations',
    timestamps: true,
    paranoid: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
  }
);

export default Location;
