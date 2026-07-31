import { Router } from 'express';
import { body } from 'express-validator';
import { getUsers, getUserById, createUser, updateUser, deleteUser } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';

const router = Router();

// All user routes require authentication + user management permission
router.use(authenticate);

router.get('/', requirePermission('user.read'), getUsers);
router.get('/:id', requirePermission('user.read'), getUserById);

router.post(
  '/',
  requirePermission('user.create'),
  [
    body('name').notEmpty().withMessage('Nama wajib diisi'),
    body('email').isEmail().withMessage('Email tidak valid'),
    body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
    body('role_id').isInt().withMessage('Role ID wajib diisi'),
  ],
  validate,
  createUser
);

router.put(
  '/:id',
  requirePermission('user.update'),
  [body('email').optional().isEmail().withMessage('Email tidak valid')],
  validate,
  updateUser
);

router.delete('/:id', requirePermission('user.delete'), deleteUser);

export default router;
