import { Request, Response } from 'express';
import { Project, Department, User, AssetProjectAllocation, Asset } from '../models';
import { AuthRequest, ProjectStatus } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * GET /api/v1/projects
 */
export const getProjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { status, search } = req.query;

    const where: any = {};
    if (status) where.status = status;
    
    if (search) {
      const { Op } = await import('sequelize');
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { code: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Project.findAndCountAll({
      where,
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name'] },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data project berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    sendError(res, 'Gagal mengambil data project');
  }
};

/**
 * GET /api/v1/projects/:id
 */
export const getProjectById = async (req: Request, res: Response): Promise<void> => {
  try {
    const project = await Project.findByPk(req.params.id as string, {
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name'] },
        { model: User, as: 'pic', attributes: ['id', 'name'] },
      ],
    });

    if (!project) { sendNotFound(res, 'Project tidak ditemukan'); return; }
    sendSuccess(res, project, 'Detail project berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil detail project');
  }
};

/**
 * POST /api/v1/projects
 */
export const createProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const project = await Project.create(req.body);
    sendCreated(res, project, 'Project berhasil dibuat');
  } catch (error) {
    sendError(res, 'Gagal membuat project');
  }
};

/**
 * PUT /api/v1/projects/:id
 */
export const updateProject = async (req: Request, res: Response): Promise<void> => {
  try {
    const project = await Project.findByPk(req.params.id as string);
    if (!project) { sendNotFound(res, 'Project tidak ditemukan'); return; }

    const { status } = req.body;
    
    if (status === ProjectStatus.CLOSED && project.status !== ProjectStatus.CLOSED) {
      // Check if there are active asset allocations
      const activeAllocations = await AssetProjectAllocation.count({
        where: { project_id: project.id, status: 'Active' }
      });

      if (activeAllocations > 0) {
        // SDD mentions: "Sistem menampilkan peringatan jika masih ada aset yang belum di-release"
        // Here we can either block it or just send a warning flag. Let's block it for data integrity.
        sendBadRequest(res, `Gagal menutup project: masih ada ${activeAllocations} aset yang dialokasikan dan belum di-release.`);
        return;
      }
      
      req.body.end_date_actual = new Date();
    }

    await project.update(req.body);
    sendSuccess(res, project, 'Project berhasil diupdate');
  } catch (error) {
    sendError(res, 'Gagal mengupdate project');
  }
};

/**
 * GET /api/v1/projects/:id/assets
 */
export const getProjectAssets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const where: any = { project_id: req.params.id };
    if (status) where.status = status; // Active, Released, Transferred

    const allocations = await AssetProjectAllocation.findAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'asset_code', 'name', 'status'] },
        { model: User, as: 'allocator', attributes: ['id', 'name'] },
        { model: User, as: 'releaser', attributes: ['id', 'name'] },
      ],
      order: [['allocation_date', 'DESC']],
    });

    sendSuccess(res, allocations, 'Aset project berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil aset project');
  }
};
