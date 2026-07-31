import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Role, Department } from '../models';
import { AuthRequest } from '../types';
import { sendSuccess, sendCreated, sendBadRequest, sendNotFound, sendError } from '../utils/responseHelper';
import { getPagination, getPaginationMeta } from '../utils/paginationHelper';

/**
 * GET /api/v1/users
 */
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit, offset } = getPagination(req);
    const { is_active, role_id, department_id, search } = req.query;

    const where: any = {};
    if (is_active !== undefined) where.is_active = is_active === 'true';
    if (role_id) where.role_id = role_id;
    if (department_id) where.department_id = department_id;

    if (search) {
      const { Op } = await import('sequelize');
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
    });

    sendSuccess(res, rows, 'Data user berhasil diambil', 200, getPaginationMeta(count, page, limit));
  } catch (error) {
    console.error('getUsers error:', error);
    sendError(res, 'Gagal mengambil data user');
  }
};

/**
 * GET /api/v1/users/:id
 */
export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.params.id as string, {
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
    });

    if (!user) { sendNotFound(res, 'User tidak ditemukan'); return; }
    sendSuccess(res, user, 'Data user berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil data user');
  }
};

/**
 * POST /api/v1/users
 */
export const createUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, role_id, department_id } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) { sendBadRequest(res, 'Email sudah terdaftar'); return; }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      role_id,
      department_id: department_id || null,
    });

    const created = await User.findByPk(user.id, {
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
    });

    sendCreated(res, created, 'User berhasil dibuat');
  } catch (error) {
    console.error('createUser error:', error);
    sendError(res, 'Gagal membuat user');
  }
};

/**
 * PUT /api/v1/users/:id
 */
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.params.id as string);
    if (!user) { sendNotFound(res, 'User tidak ditemukan'); return; }

    const { name, email, password, role_id, department_id, is_active } = req.body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (role_id !== undefined) updateData.role_id = role_id;
    if (department_id !== undefined) updateData.department_id = department_id;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (password) updateData.password_hash = await bcrypt.hash(password, 10);

    await user.update(updateData);

    const updated = await User.findByPk(user.id, {
      include: [
        { model: Role, as: 'role', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
    });

    sendSuccess(res, updated, 'User berhasil diupdate');
  } catch (error) {
    sendError(res, 'Gagal mengupdate user');
  }
};

/**
 * DELETE /api/v1/users/:id (soft: set is_active = false)
 */
export const deleteUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.params.id as string);
    if (!user) { sendNotFound(res, 'User tidak ditemukan'); return; }

    if (user.id === req.user!.id) { sendBadRequest(res, 'Tidak bisa menonaktifkan diri sendiri'); return; }

    await user.update({ is_active: false });
    sendSuccess(res, null, 'User berhasil dinonaktifkan');
  } catch (error) {
    sendError(res, 'Gagal menonaktifkan user');
  }
};
