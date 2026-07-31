import { Request, Response } from 'express';
import { AssetProjectAllocation, Asset, Project, sequelize } from '../models';
import { AuthRequest, AssetStatus, AllocationStatus, MaintenanceStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';

/**
 * POST /api/v1/projects/:id/assets
 * Alokasikan aset ke project. Aset harus Available.
 */
export const allocateAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const projectId = parseInt(req.params.id as string, 10);
    const { asset_ids } = req.body;

    if (!asset_ids || !Array.isArray(asset_ids) || asset_ids.length === 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Minimal 1 aset harus dipilih');
      return;
    }

    const project = await Project.findByPk(projectId, { transaction });
    if (!project || project.status === 'Closed') {
      await transaction.rollback();
      sendBadRequest(res, 'Project tidak ditemukan atau sudah ditutup');
      return;
    }

    // Verify all assets are Available and don't have an active allocation
    const assets = await Asset.findAll({ where: { id: asset_ids }, transaction, lock: true });
    
    if (assets.length !== asset_ids.length) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset tidak valid/ditemukan');
      return;
    }

    const unavailableAssets = assets.filter(a => a.status !== AssetStatus.AVAILABLE);
    if (unavailableAssets.length > 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Semua aset harus berstatus Available untuk dialokasikan');
      return;
    }

    // Extra check (NFR-11)
    const activeAllocations = await AssetProjectAllocation.count({
      where: { asset_id: asset_ids, status: AllocationStatus.ACTIVE },
      transaction
    });

    if (activeAllocations > 0) {
      await transaction.rollback();
      sendBadRequest(res, 'Beberapa aset sudah memiliki alokasi project yang aktif');
      return;
    }

    // Create allocations
    const allocationsData = asset_ids.map((assetId: number) => ({
      asset_id: assetId,
      project_id: projectId,
      allocated_by: req.user!.id,
      allocation_date: new Date(),
      status: AllocationStatus.ACTIVE,
    }));

    await AssetProjectAllocation.bulkCreate(allocationsData, { transaction });

    // Update asset statuses to In Use (Project)
    await Asset.update(
      { status: AssetStatus.IN_USE_PROJECT },
      { where: { id: asset_ids }, transaction }
    );

    await transaction.commit();
    sendCreated(res, null, 'Aset berhasil dialokasikan ke project');
  } catch (error) {
    await transaction.rollback();
    console.error('allocateAsset error:', error);
    sendError(res, 'Gagal mengalokasikan aset ke project');
  }
};

/**
 * PUT /api/v1/asset-allocations/:id/release
 * Lepas aset dari project -> kembali ke gudang (Available) atau Maintenance.
 */
export const releaseAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const allocation = await AssetProjectAllocation.findByPk(req.params.id as string, {
      transaction,
      lock: true
    });

    if (!allocation) {
      await transaction.rollback();
      sendNotFound(res, 'Data alokasi tidak ditemukan');
      return;
    }

    if (allocation.status !== AllocationStatus.ACTIVE) {
      await transaction.rollback();
      sendBadRequest(res, `Tidak bisa release aset karena status alokasi sudah ${allocation.status}`);
      return;
    }

    const { is_broken, condition_on_release } = req.body;
    const assetId = allocation.asset_id;

    // Update allocation record
    await allocation.update({
      released_by: req.user!.id,
      release_date: new Date(),
      condition_on_release,
      status: AllocationStatus.RELEASED,
    }, { transaction });

    // Update asset status
    const newAssetStatus = is_broken ? AssetStatus.MAINTENANCE : AssetStatus.AVAILABLE;
    await Asset.update({ status: newAssetStatus }, { where: { id: assetId }, transaction });

    // Auto-create maintenance record if broken
    if (is_broken) {
      const { Maintenance } = await import('../models');
      await Maintenance.create({
        asset_id: assetId,
        reported_by: req.user!.id,
        issue_description: `Rusak saat di-release dari project #${allocation.project_id}. Note: ${condition_on_release}`,
        status: MaintenanceStatus.REPORTED,
        start_date: new Date()
      }, { transaction });
    }

    await transaction.commit();
    sendSuccess(res, allocation, 'Aset berhasil di-release dari project');
  } catch (error) {
    await transaction.rollback();
    console.error('releaseAsset error:', error);
    sendError(res, 'Gagal melepaskan aset dari project');
  }
};

/**
 * PUT /api/v1/asset-allocations/:id/transfer
 * Pindahkan aset langsung ke project lain tanpa balik ke gudang.
 */
export const transferAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const transaction = await sequelize.transaction();
  
  try {
    const { new_project_id, notes } = req.body;
    
    if (!new_project_id) {
      await transaction.rollback();
      sendBadRequest(res, 'new_project_id wajib diisi');
      return;
    }

    const allocation = await AssetProjectAllocation.findByPk(req.params.id as string, {
      transaction,
      lock: true
    });

    if (!allocation || allocation.status !== AllocationStatus.ACTIVE) {
      await transaction.rollback();
      sendBadRequest(res, 'Alokasi tidak valid atau tidak aktif');
      return;
    }

    if (allocation.project_id == new_project_id) {
      await transaction.rollback();
      sendBadRequest(res, 'Project tujuan sama dengan project saat ini');
      return;
    }

    const newProject = await Project.findByPk(new_project_id, { transaction });
    if (!newProject || newProject.status === 'Closed') {
      await transaction.rollback();
      sendBadRequest(res, 'Project tujuan tidak ditemukan atau sudah ditutup');
      return;
    }

    // 1. Mark current allocation as Transferred
    await allocation.update({
      released_by: req.user!.id,
      release_date: new Date(),
      status: AllocationStatus.TRANSFERRED,
      notes: `Ditransfer ke project #${new_project_id}. ${notes || ''}`
    }, { transaction });

    // 2. Create new active allocation for the new project
    const newAllocation = await AssetProjectAllocation.create({
      asset_id: allocation.asset_id,
      project_id: new_project_id,
      allocated_by: req.user!.id,
      allocation_date: new Date(),
      status: AllocationStatus.ACTIVE,
      notes: `Ditransfer dari project #${allocation.project_id}`
    }, { transaction });

    // Note: Asset status remains IN_USE_PROJECT, so no asset update needed.

    await transaction.commit();
    sendCreated(res, newAllocation, 'Aset berhasil ditransfer ke project baru');
  } catch (error) {
    await transaction.rollback();
    console.error('transferAsset error:', error);
    sendError(res, 'Gagal mentransfer aset antar project');
  }
};

/**
 * GET /api/v1/assets/:id/allocation-history
 */
export const getAssetAllocationHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const allocations = await AssetProjectAllocation.findAll({
      where: { asset_id: req.params.id },
      include: [
        { model: Project, as: 'project', attributes: ['id', 'name', 'code'] },
      ],
      order: [['allocation_date', 'DESC']],
    });

    sendSuccess(res, allocations, 'Riwayat alokasi aset berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil riwayat alokasi aset');
  }
};
