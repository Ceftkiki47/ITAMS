import { Request, Response } from 'express';
import { Borrowing, BorrowingDetail, Return, Asset, User, sequelize } from '../models';
import { AuthRequest, BorrowingStatus, AssetStatus, MaintenanceStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * GET /api/v1/borrowings
 */
export const getBorrowings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { status } = req.query;

    const where: any = {};
    if (status) where.status = status;
    
    // Karyawan only sees their own borrowings
    if (req.user!.roleName === 'Karyawan') {
      where.user_id = req.user!.id;
    }

    const { count, rows } = await Borrowing.findAndCountAll({
      where,
      include: [
        { model: User, as: 'requester', attributes: ['id', 'name'] },
        { model: User, as: 'approver', attributes: ['id', 'name'] },
        {
          model: BorrowingDetail,
          as: 'details',
          include: [
            { model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name', 'status'] },
            { model: Return, as: 'return' },
          ],
        },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
      distinct: true,
    });

    sendSuccess(res, rows, 'Data peminjaman berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    sendError(res, 'Gagal mengambil data peminjaman');
  }
};

/**
 * GET /api/v1/borrowings/:id
 */
export const getBorrowingById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const borrowing = await Borrowing.findByPk(req.params.id as string, {
      include: [
        { model: User, as: 'requester', attributes: ['id', 'name'] },
        { model: User, as: 'approver', attributes: ['id', 'name'] },
        { 
          model: BorrowingDetail, 
          as: 'details',
          include: [
            { model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name', 'status'] },
            { model: Return, as: 'return' } // Include return info if exists
          ]
        },
      ],
    });

    if (!borrowing) { sendNotFound(res, 'Data peminjaman tidak ditemukan'); return; }

    // Access control check for Karyawan
    if (req.user!.roleName === 'Karyawan' && borrowing.user_id !== req.user!.id) {
      sendBadRequest(res, 'Akses ditolak', 403);
      return;
    }

    sendSuccess(res, borrowing, 'Detail peminjaman berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil detail peminjaman');
  }
};

/**
 * POST /api/v1/borrowings
 */
export const requestBorrowing = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const { purpose, expected_return_date, asset_ids } = req.body;

    if (!asset_ids || !Array.isArray(asset_ids) || asset_ids.length === 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Minimal 1 aset harus dipilih');
      return;
    }

    // Verify all assets are Available
    const assets = await Asset.findAll({ where: { id: asset_ids }, transaction, lock: true });
    
    if (assets.length !== asset_ids.length) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset tidak valid/ditemukan');
      return;
    }

    const unavailableAssets = assets.filter(a => a.status !== AssetStatus.AVAILABLE);
    if (unavailableAssets.length > 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset tidak tersedia untuk dipinjam (sedang dipinjam/dialokasikan project/maintenance)');
      return;
    }

    // Create borrowing request
    const borrowing = await Borrowing.create({
      user_id: req.user!.id,
      request_date: new Date(),
      status: BorrowingStatus.REQUESTED,
      purpose,
      expected_return_date,
    }, { transaction });

    // Create details
    const details = asset_ids.map((assetId: number) => ({
      borrowing_id: borrowing.id,
      asset_id: assetId,
    }));
    await BorrowingDetail.bulkCreate(details, { transaction });

    await transaction.commit();
    sendCreated(res, borrowing, 'Request peminjaman berhasil diajukan');
  } catch (error) {
    await transaction.rollback();
    console.error('requestBorrowing error:', error);
    sendError(res, 'Gagal mengajukan peminjaman');
  }
};

/**
 * PUT /api/v1/borrowings/:id/approve
 */
export const approveBorrowing = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const borrowing = await Borrowing.findByPk(req.params.id as string, {
      include: [{ model: BorrowingDetail, as: 'details' }],
      transaction,
      lock: true
    });

    if (!borrowing) {
      await transaction.rollback();
      sendNotFound(res, 'Request peminjaman tidak ditemukan');
      return;
    }

    if (borrowing.status !== BorrowingStatus.REQUESTED) {
      await transaction.rollback();
      sendBadRequest(res, `Tidak bisa approve request dengan status ${borrowing.status}`);
      return;
    }

    // Check asset availability again just to be safe
    const assetIds = (borrowing as any).details.map((d: any) => d.asset_id);
    const assets = await Asset.findAll({ where: { id: assetIds }, transaction, lock: true });
    
    const unavailableAssets = assets.filter(a => a.status !== AssetStatus.AVAILABLE);
    if (unavailableAssets.length > 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset sudah tidak tersedia sejak request diajukan. Silakan reject.');
      return;
    }

    // Update borrowing status
    await borrowing.update({
      status: BorrowingStatus.BORROWED,
      approved_by: req.user!.id,
      approval_date: new Date(),
    }, { transaction });

    // Update asset statuses to Borrowed
    await Asset.update(
      { status: AssetStatus.BORROWED },
      { where: { id: assetIds }, transaction }
    );

    await transaction.commit();
    sendSuccess(res, borrowing, 'Request peminjaman disetujui');
  } catch (error) {
    await transaction.rollback();
    console.error('approveBorrowing error:', error);
    sendError(res, 'Gagal approve peminjaman');
  }
};

/**
 * PUT /api/v1/borrowings/:id/reject
 */
export const rejectBorrowing = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const borrowing = await Borrowing.findByPk(req.params.id as string);
    if (!borrowing) { sendNotFound(res, 'Request peminjaman tidak ditemukan'); return; }

    if (borrowing.status !== BorrowingStatus.REQUESTED) {
      sendBadRequest(res, `Tidak bisa reject request dengan status ${borrowing.status}`);
      return;
    }

    await borrowing.update({
      status: BorrowingStatus.REJECTED,
      approved_by: req.user!.id,
      approval_date: new Date(),
    });

    sendSuccess(res, borrowing, 'Request peminjaman ditolak');
  } catch (error) {
    sendError(res, 'Gagal reject peminjaman');
  }
};

/**
 * POST /api/v1/borrowings/:id/return
 * Diajukan oleh Karyawan (atau Teknisi) untuk seluruh atau sebagian aset.
 * Hanya membuat record return, aset belum Available sampai diverifikasi Teknisi.
 */
export const submitReturn = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const borrowing = await Borrowing.findByPk(req.params.id as string, {
      include: [{ model: BorrowingDetail, as: 'details' }],
      transaction
    });

    if (!borrowing || borrowing.status !== BorrowingStatus.BORROWED) {
      await transaction.rollback();
      sendBadRequest(res, 'Peminjaman tidak valid atau sudah tidak berstatus Borrowed');
      return;
    }

    const { detail_ids, condition_on_return, notes } = req.body;
    
    // Default to all details if detail_ids not provided
    const targetDetailIds = (detail_ids && Array.isArray(detail_ids) && detail_ids.length > 0)
      ? detail_ids
      : (borrowing as any).details.map((d: any) => d.id);
    
    // Check if these details belong to this borrowing and not returned yet
    const validDetails = (borrowing as any).details.filter((d: any) => targetDetailIds.includes(d.id));
    if (validDetails.length !== targetDetailIds.length) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa detail ID tidak valid');
      return;
    }

    // Check if returns already exist for these details
    const existingReturns = await Return.findAll({ where: { borrowing_detail_id: targetDetailIds }, transaction });
    if (existingReturns.length > 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset sudah diajukan pengembaliannya');
      return;
    }

    // Create Returns
    const returnsToCreate = targetDetailIds.map((detailId: number) => ({
      borrowing_detail_id: detailId,
      return_date: new Date(),
      condition_on_return: condition_on_return || 'Baik',
      notes,
    }));
    await Return.bulkCreate(returnsToCreate, { transaction });

    // Update borrowing status if ALL details have returns now
    const totalDetails = (borrowing as any).details.length;
    const allReturnsCount = await Return.count({
      include: [{ model: BorrowingDetail, as: 'borrowingDetail', where: { borrowing_id: borrowing.id } }],
      transaction
    });

    if (allReturnsCount === totalDetails) {
      await borrowing.update({ status: BorrowingStatus.RETURNED }, { transaction });
    }

    await transaction.commit();
    sendCreated(res, null, 'Pengembalian berhasil diajukan, menunggu verifikasi Teknisi');
  } catch (error) {
    await transaction.rollback();
    sendError(res, 'Gagal mengajukan pengembalian');
  }
};

/**
 * PUT /api/v1/returns/:id/verify
 */
export const verifyReturn = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const returnRecord = await Return.findByPk(req.params.id as string, {
      include: [{ model: BorrowingDetail, as: 'borrowingDetail' }],
      transaction,
      lock: true
    });

    if (!returnRecord) {
      await transaction.rollback();
      sendNotFound(res, 'Data pengembalian tidak ditemukan');
      return;
    }

    if (returnRecord.verified_by) {
      await transaction.rollback();
      sendBadRequest(res, 'Pengembalian ini sudah diverifikasi');
      return;
    }

    const { is_broken, condition_notes } = req.body;
    const detail = (returnRecord as any).borrowingDetail;
    const assetId = detail.asset_id;

    // Update return record
    await returnRecord.update({
      verified_by: req.user!.id,
      condition_on_return: condition_notes,
    }, { transaction });

    // Determine next asset status
    const newAssetStatus = is_broken ? AssetStatus.MAINTENANCE : AssetStatus.AVAILABLE;
    await Asset.update({ status: newAssetStatus }, { where: { id: assetId }, transaction });

    // Check if entire borrowing is DONE (all returns verified)
    const borrowingId = detail.borrowing_id;
    const borrowingDetails = await BorrowingDetail.findAll({ 
      where: { borrowing_id: borrowingId },
      include: [{ model: Return, as: 'return' }],
      transaction 
    });

    const allVerified = borrowingDetails.every((d: any) => d.return && d.return.verified_by !== null);
    if (allVerified) {
      await Borrowing.update({ status: BorrowingStatus.DONE }, { where: { id: borrowingId }, transaction });
    }

    // Auto-create maintenance record if broken
    if (is_broken) {
      const { Maintenance } = await import('../models');
      await Maintenance.create({
        asset_id: assetId,
        reported_by: req.user!.id,
        issue_description: `Rusak saat verifikasi pengembalian dari peminjaman #${borrowingId}. Note: ${condition_notes}`,
        status: MaintenanceStatus.REPORTED,
        start_date: new Date()
      }, { transaction });
    }

    await transaction.commit();
    sendSuccess(res, returnRecord, 'Pengembalian berhasil diverifikasi');
  } catch (error) {
    await transaction.rollback();
    console.error('verifyReturn error:', error);
    sendError(res, 'Gagal verifikasi pengembalian');
  }
};
