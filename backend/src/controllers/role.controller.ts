import { Response } from 'express';
import { Role, Permission, RolePermission } from '../models';
import { AuthRequest } from '../types';
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from '../utils/responseHelper';

/**
 * GET /api/v1/roles
 */
export const getRoles = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roles = await Role.findAll({
      include: [{ model: Permission, as: 'permissions', through: { attributes: [] } }],
      order: [['id', 'ASC']],
    });
    sendSuccess(res, roles, 'Data role berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil data role');
  }
};

/**
 * POST /api/v1/roles
 */
export const createRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const role = await Role.create({ name, description });
    sendCreated(res, role, 'Role berhasil dibuat');
  } catch (error) {
    sendError(res, 'Gagal membuat role');
  }
};

/**
 * PUT /api/v1/roles/:id/permissions
 */
export const assignPermissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roleId = parseInt(req.params.id as string, 10);
    const { permission_ids } = req.body;

    const role = await Role.findByPk(roleId);
    if (!role) { sendNotFound(res, 'Role tidak ditemukan'); return; }

    if (!Array.isArray(permission_ids)) {
      sendBadRequest(res, 'permission_ids harus berupa array');
      return;
    }

    // Verify all permission IDs exist
    const permissions = await Permission.findAll({ where: { id: permission_ids } });
    if (permissions.length !== permission_ids.length) {
      sendBadRequest(res, 'Beberapa permission_id tidak valid');
      return;
    }

    // Delete existing and insert new
    await RolePermission.destroy({ where: { role_id: roleId } });
    const newMappings = permission_ids.map((pid: number) => ({
      role_id: roleId,
      permission_id: pid,
    }));
    await RolePermission.bulkCreate(newMappings);

    // Return updated role with permissions
    const updated = await Role.findByPk(roleId, {
      include: [{ model: Permission, as: 'permissions', through: { attributes: [] } }],
    });

    sendSuccess(res, updated, 'Permission berhasil di-assign ke role');
  } catch (error) {
    sendError(res, 'Gagal assign permission');
  }
};

/**
 * GET /api/v1/permissions
 */
export const getPermissions = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const permissions = await Permission.findAll({ order: [['code', 'ASC']] });
    sendSuccess(res, permissions, 'Data permission berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil data permission');
  }
};
