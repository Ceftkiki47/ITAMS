import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface IncomingTransactionAttributes {
  id: number;
  invoice_number: string;
  supplier_id: number | null;
  transaction_date: Date;
  pic_user_id: number;
  total_amount: number | null;
  notes: string | null;
}

interface IncomingTransactionCreationAttributes extends Optional<IncomingTransactionAttributes, 'id' | 'supplier_id' | 'total_amount' | 'notes'> {}

class IncomingTransaction extends Model<IncomingTransactionAttributes, IncomingTransactionCreationAttributes> implements IncomingTransactionAttributes {
  public id!: number;
  public invoice_number!: string;
  public supplier_id!: number | null;
  public transaction_date!: Date;
  public pic_user_id!: number;
  public total_amount!: number | null;
  public notes!: string | null;

  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

IncomingTransaction.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    invoice_number: { type: DataTypes.STRING(100), allowNull: false },
    supplier_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'suppliers', key: 'id' },
    },
    transaction_date: { type: DataTypes.DATEONLY, allowNull: false },
    pic_user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    total_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    tableName: 'incoming_transactions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

export default IncomingTransaction;
