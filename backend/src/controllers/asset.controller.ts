import { Request, Response } from 'express';
import { Asset, Category, Brand, Supplier, Location, Department } from '../models';
import { AuthRequest, AssetStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';
import { generateAssetCode } from '../utils/generateAssetCode';
import { generateAndSaveQR } from '../utils/qrHelper';

/**
 * GET /api/v1/assets
 */
export const getAssets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { category_id, location_id, status, department_id, search } = req.query;

    const where: any = {};
    if (category_id) where.category_id = category_id;
    if (location_id) where.location_id = location_id;
    if (status) where.status = status;
    if (department_id) where.department_id = department_id;

    if (search) {
      const { Op } = await import('sequelize');
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { asset_code: { [Op.like]: `%${search}%` } },
        { serial_number: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Asset.findAndCountAll({
      where,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: Brand, as: 'brand', attributes: ['id', 'name'] },
        { model: Location, as: 'location', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data aset berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    console.error('getAssets error:', error);
    sendError(res, 'Gagal mengambil data aset');
  }
};

/**
 * GET /api/v1/assets/:id
 */
export const getAssetById = async (req: Request, res: Response): Promise<void> => {
  try {
    const asset = await Asset.findByPk(req.params.id as string, {
      include: [
        { model: Category, as: 'category' },
        { model: Brand, as: 'brand' },
        { model: Supplier, as: 'supplier' },
        { model: Location, as: 'location' },
        { model: Department, as: 'department' },
      ],
    });

    if (!asset) { sendNotFound(res, 'Aset tidak ditemukan'); return; }
    sendSuccess(res, asset, 'Data aset berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil detail aset');
  }
};

/**
 * POST /api/v1/assets
 */
export const createAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const assetData = { ...req.body };
    
    // Auto-generate code if not provided
    if (!assetData.asset_code) {
      assetData.asset_code = generateAssetCode();
    }

    // Generate QR Code
    const qrUrl = await generateAndSaveQR(assetData.asset_code);
    assetData.qr_code_url = qrUrl;

    // Force default status on creation
    assetData.status = AssetStatus.AVAILABLE;

    const asset = await Asset.create(assetData);
    
    sendCreated(res, asset, 'Aset berhasil dibuat');
  } catch (error) {
    console.error('createAsset error:', error);
    sendError(res, 'Gagal membuat aset');
  }
};

/**
 * PUT /api/v1/assets/:id
 */
export const updateAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const asset = await Asset.findByPk(req.params.id as string);
    if (!asset) { sendNotFound(res, 'Aset tidak ditemukan'); return; }

    // Protect status field (status must be updated via transactions)
    const updateData = { ...req.body };
    delete updateData.status; 
    delete updateData.asset_code; // asset_code is immutable

    await asset.update(updateData);
    sendSuccess(res, asset, 'Aset berhasil diupdate');
  } catch (error) {
    sendError(res, 'Gagal mengupdate aset');
  }
};

/**
 * DELETE /api/v1/assets/:id (mark as LOST or DISPOSED? Based on SDD, soft delete or status change)
 * In this system, we change status instead of hard delete.
 */
export const deleteAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const asset = await Asset.findByPk(req.params.id as string);
    if (!asset) { sendNotFound(res, 'Aset tidak ditemukan'); return; }

    if (asset.status !== AssetStatus.AVAILABLE) {
      sendBadRequest(res, `Tidak bisa menonaktifkan aset yang sedang ${asset.status}`);
      return;
    }

    await asset.update({ status: AssetStatus.LOST });
    sendSuccess(res, null, 'Aset ditandai sebagai hilang/nonaktif');
  } catch (error) {
    sendError(res, 'Gagal menonaktifkan aset');
  }
};

/**
 * POST /api/v1/assets/:id/photo
 */
export const uploadAssetPhoto = async (req: Request, res: Response): Promise<void> => {
  try {
    const asset = await Asset.findByPk(req.params.id as string);
    if (!asset) { sendNotFound(res, 'Aset tidak ditemukan'); return; }

    if (!req.file) {
      sendBadRequest(res, 'File foto tidak ditemukan');
      return;
    }

    const photoUrl = `/uploads/photos/${req.file.filename}`;
    await asset.update({ photo_url: photoUrl });

    sendSuccess(res, { photo_url: photoUrl }, 'Foto aset berhasil diupload');
  } catch (error) {
    sendError(res, 'Gagal upload foto aset');
  }
};
