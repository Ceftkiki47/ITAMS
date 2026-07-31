import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types';
import { sendUnauthorized } from '../utils/responseHelper';
import Role from '../models/Role';
import Permission from '../models/Permission';

/**
 * JWT Authentication Middleware.
 * Verifies the access token from Authorization header,
 * attaches user data (including role & permissions) to req.user.
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendUnauthorized(res, 'Token tidak ditemukan');
      return;
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'default-secret'
    ) as {
      id: number;
      email: string;
      name: string;
      roleId: number;
    };

    // Fetch role and permissions for this user
    const role = await Role.findByPk(decoded.roleId, {
      include: [
        {
          model: Permission,
          as: 'permissions',
          through: { attributes: [] }, // exclude pivot table columns
        },
      ],
    });

    if (!role) {
      sendUnauthorized(res, 'Role tidak ditemukan');
      return;
    }

    const permissions = (role as any).permissions?.map(
      (p: any) => p.code
    ) || [];

    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      roleId: decoded.roleId,
      roleName: role.getDataValue('name'),
      permissions,
    };

    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      sendUnauthorized(res, 'Token sudah kadaluarsa');
      return;
    }
    if (error.name === 'JsonWebTokenError') {
      sendUnauthorized(res, 'Token tidak valid');
      return;
    }
    sendUnauthorized(res, 'Autentikasi gagal');
  }
};
