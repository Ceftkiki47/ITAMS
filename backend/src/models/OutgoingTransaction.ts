import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { OutgoingType } from '../types';

interface OutgoingTransactionAttributes {
  id: number;
  asset_id: number;
  type: OutgoingType;
  transaction_date: Date;
  pic_user_id: number;
  reason: string | null;
  destination: string | null;
  amount: number | null;
  notes: string | null;
}

interface OutgoingTransactionCreationAttributes extends Optional<OutgoingTransactionAttributes, 'id' | 'reason' | 'destination' | 'amount' | 'notes'> {}

class OutgoingTransaction extends Model<OutgoingTransactionAttributes, OutgoingTransactionCreationAttributes> implements OutgoingTransactionAttributes {
  public id!: number;
  public asset_id!: number;
  public type!: OutgoingType;
  public transaction_date!: Date;
  public pic_user_id!: number;
  public reason!: string | null;
  public destination!: string | null;
  public amount!: number | null;
  public notes!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

OutgoingTransaction.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'assets', key: 'id' },
    },
    type: {
      type: DataTypes.ENUM(...Object.values(OutgoingType)),
      allowNull: false,
    },
    transaction_date: { type: DataTypes.DATEONLY, allowNull: false },
    pic_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    reason: { type: DataTypes.TEXT, allowNull: true },
    destination: { type: DataTypes.STRING(255), allowNull: true },
    amount: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'outgoing_transactions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default OutgoingTransaction;
