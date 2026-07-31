import { Request, Response } from 'express';
import { Model, ModelStatic } from 'sequelize';
import { sendSuccess, sendCreated, sendNotFound, sendError } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * Creates a standard CRUD controller for simple master data models.
 */
export const createMasterDataController = (model: ModelStatic<Model>) => {
  return {
    getAll: async (req: Request, res: Response): Promise<void> => {
      try {
        const { page, limit, offset } = getPagination(req);
        const { search } = req.query;

        const where: any = {};
        if (search) {
          const { Op } = await import('sequelize');
          where.name = { [Op.like]: `%${search}%` };
        }

        const { count, rows } = await model.findAndCountAll({
          where,
          limit,
          offset,
          order: [['id', 'DESC']],
        });

        sendSuccess(res, rows, 'Data berhasil diambil', 200, getPaginationMeta(count, page, limit));
      } catch (error) {
        sendError(res, 'Gagal mengambil data');
      }
    },

    getById: async (req: Request, res: Response): Promise<void> => {
      try {
        const data = await model.findByPk(req.params.id as string);
        if (!data) { sendNotFound(res, 'Data tidak ditemukan'); return; }
        sendSuccess(res, data, 'Data berhasil diambil');
      } catch (error) {
        sendError(res, 'Gagal mengambil data');
      }
    },

    create: async (req: Request, res: Response): Promise<void> => {
      try {
        const data = await model.create(req.body);
        sendCreated(res, data, 'Data berhasil dibuat');
      } catch (error) {
        sendError(res, 'Gagal membuat data');
      }
    },

    update: async (req: Request, res: Response): Promise<void> => {
      try {
        const data = await model.findByPk(req.params.id as string);
        if (!data) { sendNotFound(res, 'Data tidak ditemukan'); return; }

        await data.update(req.body);
        sendSuccess(res, data, 'Data berhasil diupdate');
      } catch (error) {
        sendError(res, 'Gagal mengupdate data');
      }
    },

    // Soft delete (paranoid mode will set deletedAt automatically)
    remove: async (req: Request, res: Response): Promise<void> => {
      try {
        const data = await model.findByPk(req.params.id as string);
        if (!data) { sendNotFound(res, 'Data tidak ditemukan'); return; }

        await data.destroy();
        sendSuccess(res, null, 'Data berhasil dihapus');
      } catch (error) {
        sendError(res, 'Gagal menghapus data');
      }
    },
  };
};
