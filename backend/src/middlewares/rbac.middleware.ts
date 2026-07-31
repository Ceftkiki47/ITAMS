import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { sendForbidden } from '../utils/responseHelper';

/**
 * RBAC Middleware — checks if the authenticated user has the required permission.
 * Must be used AFTER authenticate middleware.
 *
 * Usage:
 *   router.post('/assets', authenticate, requirePermission('asset.create'), controller);
 *   router.get('/assets', authenticate, requireAnyPermission(['asset.read', 'asset.create']), controller);
 *   router.get('/admin', authenticate, requireRole('Admin'), controller);
 */

/**
 * Require a specific permission code.
 */
export const requirePermission = (permissionCode: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendForbidden(res, 'User tidak terautentikasi');
      return;
    }

    // Admin has all permissions
    if (req.user.roleName === 'Admin') {
      next();
      return;
    }

    if (!req.user.permissions.includes(permissionCode)) {
      sendForbidden(
        res,
        `Akses ditolak: Anda tidak memiliki permission '${permissionCode}'`
      );
      return;
    }

    next();
  };
};

/**
 * Require at least one of the listed permission codes.
 */
export const requireAnyPermission = (permissionCodes: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendForbidden(res, 'User tidak terautentikasi');
      return;
    }

    if (req.user.roleName === 'Admin') {
      next();
      return;
    }

    const hasPermission = permissionCodes.some((code) =>
      req.user!.permissions.includes(code)
    );

    if (!hasPermission) {
      sendForbidden(
        res,
        `Akses ditolak: Anda memerlukan salah satu permission: ${permissionCodes.join(', ')}`
      );
      return;
    }

    next();
  };
};

/**
 * Require a specific role name.
 */
export const requireRole = (...roleNames: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendForbidden(res, 'User tidak terautentikasi');
      return;
    }

    if (!roleNames.includes(req.user.roleName)) {
      sendForbidden(
        res,
        `Akses ditolak: Hanya role ${roleNames.join(', ')} yang diizinkan`
      );
      return;
    }

    next();
  };
};
