import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface BorrowingDetailAttributes {
  id: number;
  borrowing_id: number;
  asset_id: number;
  condition_on_borrow: string | null;
  notes: string | null;
}

interface BorrowingDetailCreationAttributes extends Optional<BorrowingDetailAttributes, 'id' | 'condition_on_borrow' | 'notes'> {}

class BorrowingDetail extends Model<BorrowingDetailAttributes, BorrowingDetailCreationAttributes> implements BorrowingDetailAttributes {
  public id!: number;
  public borrowing_id!: number;
  public asset_id!: number;
  public condition_on_borrow!: string | null;
  public notes!: string | null;
}

BorrowingDetail.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    borrowing_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'borrowings', key: 'id' },
    },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'assets', key: 'id' },
    },
    condition_on_borrow: { type: DataTypes.STRING(255), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'borrowing_details',
    timestamps: false,
  }
);

export default BorrowingDetail;
