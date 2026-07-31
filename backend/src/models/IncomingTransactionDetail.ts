import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

interface IncomingTransactionDetailAttributes {
  id: number;
  incoming_transaction_id: number;
  asset_id: number | null;
  quantity: number;
  unit_price: number | null;
  subtotal: number | null;
}

interface IncomingTransactionDetailCreationAttributes extends Optional<IncomingTransactionDetailAttributes, 'id' | 'asset_id' | 'unit_price' | 'subtotal'> {}

class IncomingTransactionDetail extends Model<IncomingTransactionDetailAttributes, IncomingTransactionDetailCreationAttributes> implements IncomingTransactionDetailAttributes {
  public id!: number;
  public incoming_transaction_id!: number;
  public asset_id!: number | null;
  public quantity!: number;
  public unit_price!: number | null;
  public subtotal!: number | null;
}

IncomingTransactionDetail.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    incoming_transaction_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'incoming_transactions', key: 'id' },
    },
    asset_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'assets', key: 'id' },
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    unit_price: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
    subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
  },
  {
    sequelize,
    tableName: 'incoming_transaction_details',
    timestamps: false,
  }
);

export default IncomingTransactionDetail;
