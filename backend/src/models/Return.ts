import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface ReturnAttributes {
  id: number;
  borrowing_detail_id: number;
  return_date: Date;
  condition_on_return: string | null;
  verified_by: number | null;
  notes: string | null;
}

interface ReturnCreationAttributes extends Optional<ReturnAttributes, 'id' | 'condition_on_return' | 'verified_by' | 'notes'> {}

class Return extends Model<ReturnAttributes, ReturnCreationAttributes> implements ReturnAttributes {
  public id!: number;
  public borrowing_detail_id!: number;
  public return_date!: Date;
  public condition_on_return!: string | null;
  public verified_by!: number | null;
  public notes!: string | null;
}

Return.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    borrowing_detail_id: {
      type: DataTypes.INTEGER, allowNull: false, unique: true,
      references: { model: 'borrowing_details', key: 'id' },
    },
    return_date: { type: DataTypes.DATEONLY, allowNull: false },
    condition_on_return: { type: DataTypes.STRING(255), allowNull: true },
    verified_by: {
      type: DataTypes.INTEGER, allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'returns', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default Return;
