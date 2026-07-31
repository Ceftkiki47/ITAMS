import { Request, Response } from 'express';
import { Maintenance, Asset, User, sequelize } from '../models';
import { AuthRequest, MaintenanceStatus, AssetStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * GET /api/v1/maintenance
 */
export const getMaintenanceRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { status, asset_id } = req.query;

    const where: any = {};
    if (status) where.status = status;
    if (asset_id) where.asset_id = asset_id;
    
    // Karyawan only sees their own reports
    if (req.user!.roleName === 'Karyawan') {
      where.reported_by = req.user!.id;
    }

    const { count, rows } = await Maintenance.findAndCountAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name'] },
        { model: User, as: 'reporter', attributes: ['id', 'name'] },
        { model: User, as: 'technician', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data maintenance berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    sendError(res, 'Gagal mengambil data maintenance');
  }
};

/**
 * POST /api/v1/maintenance
 */
export const reportMaintenance = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const { asset_id, issue_description } = req.body;

    const asset = await Asset.findByPk(asset_id, { transaction, lock: true });
    if (!asset) {
      await transaction.rollback();
      sendNotFound(res, 'Aset tidak ditemukan');
      return;
    }

    // Asset status should generally be Available to be reported normally, 
    // but a user might report a broken asset they just saw. 
    // If it's already in maintenance or lost/disposed, block it.
    if ([AssetStatus.MAINTENANCE, AssetStatus.LOST, AssetStatus.DISPOSED].includes(asset.status as AssetStatus)) {
      await transaction.rollback();
      sendBadRequest(res, `Tidak bisa melaporkan aset yang berstatus ${asset.status}`);
      return;
    }

    const record = await Maintenance.create({
      asset_id,
      reported_by: req.user!.id,
      issue_description,
      status: MaintenanceStatus.REPORTED,
      start_date: new Date(),
    }, { transaction });

    await asset.update({ status: AssetStatus.MAINTENANCE }, { transaction });

    await transaction.commit();
    sendCreated(res, record, 'Kerusakan berhasil dilaporkan');
  } catch (error) {
    await transaction.rollback();
    sendError(res, 'Gagal melaporkan kerusakan');
  }
};

/**
 * PUT /api/v1/maintenance/:id
 */
export const updateMaintenance = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const maintenance = await Maintenance.findByPk(req.params.id as string, { transaction, lock: true });
    if (!maintenance) {
      await transaction.rollback();
      sendNotFound(res, 'Data maintenance tidak ditemukan');
      return;
    }

    const { status, vendor, cost, notes } = req.body;

    const updateData: any = {
      technician_id: req.user!.id, // The technician updating it takes ownership
    };

    if (status) updateData.status = status;
    if (vendor !== undefined) updateData.vendor = vendor;
    if (cost !== undefined) updateData.cost = cost;
    if (notes !== undefined) updateData.notes = notes;

    if (status === MaintenanceStatus.COMPLETED || status === MaintenanceStatus.FAILED) {
      updateData.end_date = new Date();
      
      // Update asset status based on outcome
      const newAssetStatus = status === MaintenanceStatus.COMPLETED ? AssetStatus.AVAILABLE : AssetStatus.BROKEN;
      await Asset.update(
        { status: newAssetStatus }, 
        { where: { id: maintenance.asset_id }, transaction }
      );
    }

    await maintenance.update(updateData, { transaction });

    await transaction.commit();
    sendSuccess(res, maintenance, 'Data maintenance berhasil diupdate');
  } catch (error) {
    await transaction.rollback();
    sendError(res, 'Gagal mengupdate data maintenance');
  }
};
