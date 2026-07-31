import { Request, Response } from 'express';
import { OutgoingTransaction, Asset, User, sequelize } from '../models';
import { AuthRequest, AssetStatus, OutgoingType } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * GET /api/v1/outgoing-transactions
 */
export const getOutgoingTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    
    const { count, rows } = await OutgoingTransaction.findAndCountAll({
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name'] },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['transaction_date', 'DESC'], ['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data barang keluar berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    sendError(res, 'Gagal mengambil data barang keluar');
  }
};

/**
 * GET /api/v1/outgoing-transactions/:id
 */
export const getOutgoingTransactionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const transaction = await OutgoingTransaction.findByPk(req.params.id as string, {
      include: [
        { model: Asset, as: 'asset' },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
      ],
    });

    if (!transaction) { sendNotFound(res, 'Transaksi tidak ditemukan'); return; }
    sendSuccess(res, transaction, 'Detail transaksi berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil detail transaksi');
  }
};

/**
 * POST /api/v1/outgoing-transactions
 */
export const createOutgoingTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const { asset_id, type, transaction_date, reason, destination, amount, notes } = req.body;

    const asset = await Asset.findByPk(asset_id, { transaction });
    if (!asset) {
      await transaction.rollback();
      sendNotFound(res, 'Aset tidak ditemukan');
      return;
    }

    if (asset.status !== AssetStatus.AVAILABLE && asset.status !== AssetStatus.BROKEN) {
      await transaction.rollback();
      sendBadRequest(res, `Hanya aset dengan status Available/Broken yang bisa dikeluarkan. Status saat ini: ${asset.status}`);
      return;
    }

    // Create transaction
    const outgoing = await OutgoingTransaction.create({
      asset_id,
      type,
      transaction_date,
      pic_user_id: req.user!.id,
      reason,
      destination,
      amount,
      notes,
    }, { transaction });

    // Update asset status
    if (type !== OutgoingType.TRANSFERRED) {
      // Sold, Donated, Discarded -> DISPOSED
      await asset.update({ status: AssetStatus.DISPOSED }, { transaction });
    } else {
      // For transfer, location_id update should be handled separately or passed in payload,
      // but status remains AVAILABLE typically.
      // Assumes 'transferred' means transferred to another branch/warehouse (not project allocation)
    }

    await transaction.commit();
    sendCreated(res, outgoing, 'Transaksi barang keluar berhasil dicatat');
  } catch (error) {
    await transaction.rollback();
    console.error('createOutgoing error:', error);
    sendError(res, 'Gagal mencatat transaksi barang keluar');
  }
};
