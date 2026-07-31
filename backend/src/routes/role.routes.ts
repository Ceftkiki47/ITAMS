import { Router } from 'express';
import { body } from 'express-validator';
import { getRoles, createRole, assignPermissions, getPermissions } from '../controllers/role.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

router.use(authenticate, requireRole('Admin'));

router.get('/', getRoles);
router.post(
  '/',
  [body('name').notEmpty().withMessage('Nama role wajib diisi')],
  validate,
  createRole
);

router.put(
  '/:id/permissions',
  [body('permission_ids').isArray().withMessage('permission_ids harus berupa array')],
  validate,
  assignPermissions
);

router.get('/permissions', getPermissions);

export default router;
