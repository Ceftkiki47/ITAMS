import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Role, Permission, Department } from '../models';
import { AuthRequest } from '../types';
import { sendSuccess, sendBadRequest, sendUnauthorized, sendError } from '../utils/responseHelper';

// Store invalidated refresh tokens (in production, use Redis)
const invalidatedTokens = new Set<string>();

/**
 * POST /api/v1/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await (User as any).scope('withPassword').findOne({
      where: { email, is_active: true },
      include: [{ model: Role, as: 'role' }],
    });

    if (!user) {
      sendBadRequest(res, 'Email atau password salah');
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      sendBadRequest(res, 'Email atau password salah');
      return;
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      roleId: user.role_id,
    };

    const accessToken = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } as any
    );

    const refreshToken = jwt.sign(
      tokenPayload,
      process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' } as any
    );

    sendSuccess(res, {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role?.name,
      },
    }, 'Login berhasil');
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, 'Gagal login');
  }
};

/**
 * POST /api/v1/auth/refresh
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      sendBadRequest(res, 'Refresh token diperlukan');
      return;
    }

    if (invalidatedTokens.has(token)) {
      sendUnauthorized(res, 'Refresh token sudah tidak valid');
      return;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET || 'default-refresh-secret'
    ) as any;

    const newAccessToken = jwt.sign(
      { id: decoded.id, email: decoded.email, name: decoded.name, roleId: decoded.roleId },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' } as any
    );

    sendSuccess(res, { accessToken: newAccessToken }, 'Token berhasil diperpanjang');
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      sendUnauthorized(res, 'Refresh token sudah kadaluarsa, silakan login ulang');
      return;
    }
    sendUnauthorized(res, 'Refresh token tidak valid');
  }
};

/**
 * POST /api/v1/auth/logout
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (token) {
      invalidatedTokens.add(token);
    }
    sendSuccess(res, null, 'Logout berhasil');
  } catch (error) {
    sendError(res, 'Gagal logout');
  }
};

/**
 * GET /api/v1/auth/me
 */
export const me = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByPk(req.user!.id, {
      include: [
        { model: Role, as: 'role', include: [{ model: Permission, as: 'permissions', through: { attributes: [] } }] },
        { model: Department, as: 'department' },
      ],
    });

    if (!user) {
      sendUnauthorized(res, 'User tidak ditemukan');
      return;
    }

    sendSuccess(res, user, 'Data user berhasil diambil');
  } catch (error) {
    sendError(res, 'Gagal mengambil data user');
  }
};
