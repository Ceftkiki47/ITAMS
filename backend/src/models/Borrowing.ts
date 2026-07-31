import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { BorrowingStatus } from '../types';

interface BorrowingAttributes {
  id: number;
  user_id: number;
  request_date: Date;
  approved_by: number | null;
  approval_date: Date | null;
  status: BorrowingStatus;
  purpose: string | null;
  expected_return_date: Date | null;
}

interface BorrowingCreationAttributes extends Optional<BorrowingAttributes, 'id' | 'approved_by' | 'approval_date' | 'status' | 'purpose' | 'expected_return_date'> {}

class Borrowing extends Model<BorrowingAttributes, BorrowingCreationAttributes> implements BorrowingAttributes {
  public id!: number;
  public user_id!: number;
  public request_date!: Date;
  public approved_by!: number | null;
  public approval_date!: Date | null;
  public status!: BorrowingStatus;
  public purpose!: string | null;
  public expected_return_date!: Date | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Borrowing.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    request_date: { type: DataTypes.DATEONLY, allowNull: false },
    approved_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'users', key: 'id' },
    },
    approval_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM(...Object.values(BorrowingStatus)),
      allowNull: false,
      defaultValue: BorrowingStatus.REQUESTED,
    },
    purpose: { type: DataTypes.TEXT, allowNull: true },
    expected_return_date: { type: DataTypes.DATEONLY, allowNull: true },
  },
  {
    sequelize,
    tableName: 'borrowings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default Borrowing;
