import { Request, Response } from 'express';
import { IncomingTransaction, IncomingTransactionDetail, Asset, Supplier, User, sequelize } from '../models';
import { AuthRequest, AssetStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';
import { generateAssetCode } from '../utils/generateAssetCode';
import { generateAndSaveQR } from '../utils/qrHelper';

/**
 * GET /api/v1/incoming-transactions
 */
export const getIncomingTransactions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    
    const { count, rows } = await IncomingTransaction.findAndCountAll({
      include: [
        { model: Supplier, as: 'supplier', attributes: ['id', 'name'] },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['transaction_date', 'DESC'], ['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data barang masuk berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    sendError(res, 'Gagal mengambil data barang masuk');
  }
};

/**
 * GET /api/v1/incoming-transactions/:id
 */
export const getIncomingTransactionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const transaction = await IncomingTransaction.findByPk(req.params.id as string, {
      include: [
        { model: Supplier, as: 'supplier' },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
        { 
          model: IncomingTransactionDetail, 
          as: 'details',
          include: [{ model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name', 'status'] }]
        },
      ],
    });

    if (!transaction) { sendNotFound(res, 'Transaksi tidak ditemukan'); return; }
    sendSuccess(res, transaction, 'Detail transaksi berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil detail transaksi');
  }
};

/**
 * POST /api/v1/incoming-transactions
 * Create incoming transaction and auto-create assets if defined in details.
 */
export const createIncomingTransaction = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const { invoice_number, supplier_id, transaction_date, notes, details } = req.body;

    if (!details || !Array.isArray(details) || details.length === 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Detail barang masuk tidak boleh kosong');
      return;
    }

    let totalAmount = 0;

    // Create header
    const incoming = await IncomingTransaction.create({
      invoice_number,
      supplier_id,
      transaction_date,
      pic_user_id: req.user!.id,
      notes,
      total_amount: 0, // will be updated
    }, { transaction });

    // Process details
    for (const detail of details) {
      const { name, category_id, brand_id, model, serial_number, price, quantity = 1 } = detail;
      
      const subtotal = (price || 0) * quantity;
      totalAmount += subtotal;

      for (let i = 0; i < quantity; i++) {
        const assetCode = generateAssetCode();
        const qrCodeUrl = await generateAndSaveQR(assetCode);

        // Auto-create Asset
        const newAsset = await Asset.create({
          asset_code: assetCode,
          name: name,
          category_id,
          brand_id,
          model,
          serial_number,
          purchase_date: transaction_date,
          supplier_id,
          status: AssetStatus.AVAILABLE,
          price,
          qr_code_url: qrCodeUrl,
        }, { transaction });

        // Create detail linking to the new asset
        await IncomingTransactionDetail.create({
          incoming_transaction_id: incoming.id,
          asset_id: newAsset.id,
          quantity: 1,
          unit_price: price,
          subtotal: price,
        }, { transaction });
      }
    }

    // Update total amount
    await incoming.update({ total_amount: totalAmount }, { transaction });

    await transaction.commit();
    sendCreated(res, incoming, 'Transaksi barang masuk berhasil dicatat');
  } catch (error) {
    await transaction.rollback();
    console.error('createIncoming error:', error);
    sendError(res, 'Gagal mencatat transaksi barang masuk');
  }
};
