import { Request, Response } from 'express';
import { Asset, Borrowing, Maintenance, Project, AssetProjectAllocation } from '../models';
import { AssetStatus, BorrowingStatus, MaintenanceStatus, ProjectStatus } from '../types';
import { sendSuccess, sendError } from '../utils/responseHelper';

/**
 * GET /api/v1/dashboard/summary
 * Provides aggregate counts for the main dashboard.
 */
export const getDashboardSummary = async (_req: Request, res: Response): Promise<void> => {
  try {
    // 1. Asset summary by status
    const assetCountsRaw = await Asset.findAll({
      attributes: ['status', [(await import('sequelize')).fn('COUNT', '*'), 'count']],
      group: ['status'],
    });

    const assetSummary = {
      total: 0,
      available: 0,
      borrowed: 0,
      in_use_project: 0,
      maintenance: 0,
      broken: 0,
      lost: 0,
      disposed: 0,
    };

    assetCountsRaw.forEach((row: any) => {
      const status = row.getDataValue('status') as AssetStatus;
      const count = parseInt(row.getDataValue('count'), 10);
      assetSummary.total += count;
      if (status === AssetStatus.AVAILABLE) assetSummary.available = count;
      if (status === AssetStatus.BORROWED) assetSummary.borrowed = count;
      if (status === AssetStatus.IN_USE_PROJECT) assetSummary.in_use_project = count;
      if (status === AssetStatus.MAINTENANCE) assetSummary.maintenance = count;
      if (status === AssetStatus.BROKEN) assetSummary.broken = count;
      if (status === AssetStatus.LOST) assetSummary.lost = count;
      if (status === AssetStatus.DISPOSED) assetSummary.disposed = count;
    });

    // 2. Pending Borrowing Requests
    const pendingBorrowings = await Borrowing.count({
      where: { status: BorrowingStatus.REQUESTED }
    });

    // 3. Active Maintenance
    const activeMaintenance = await Maintenance.count({
      where: { status: MaintenanceStatus.REPORTED } // Or IN_PROGRESS if we had one
    });

    // 4. Active Projects
    const activeProjects = await Project.count({
      where: { status: ProjectStatus.ACTIVE }
    });

    sendSuccess(res, {
      assets: assetSummary,
      pendingBorrowings,
      activeMaintenance,
      activeProjects,
    }, 'Dashboard summary berhasil diambil');
  } catch (error) {
    console.error('getDashboardSummary error:', error);
    sendError(res, 'Gagal mengambil data dashboard');
  }
};
