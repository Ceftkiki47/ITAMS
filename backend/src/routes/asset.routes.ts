import { Router } from 'express';
import { body } from 'express-validator';
import { getAssets, getAssetById, createAsset, updateAsset, deleteAsset, uploadAssetPhoto } from '../controllers/asset.controller';
import { getAssetAllocationHistory } from '../controllers/allocation.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission, requireAnyPermission } from '../middlewares/rbac.middleware';
import { validate } from '../middlewares/validate.middleware';
import { uploadPhoto } from '../utils/upload';

const router = Router();

router.use(authenticate);

// All users with read permission (almost everyone)
router.get('/', requireAnyPermission(['asset.read', 'borrowing.request', 'dashboard.read']), getAssets);
router.get('/:id', requireAnyPermission(['asset.read', 'borrowing.request', 'dashboard.read']), getAssetById);
router.get('/:id/allocation-history', requirePermission('asset.read'), getAssetAllocationHistory);

router.post(
  '/',
  requirePermission('asset.create'),
  [
    body('name').notEmpty().withMessage('Nama aset wajib diisi'),
    body('category_id').isInt().withMessage('Kategori tidak valid'),
  ],
  validate,
  createAsset
);

router.put(
  '/:id',
  requirePermission('asset.update'),
  [
    body('name').optional().notEmpty().withMessage('Nama aset tidak boleh kosong'),
  ],
  validate,
  updateAsset
);

router.delete('/:id', requirePermission('asset.delete'), deleteAsset);

// Photo upload (requires update permission)
router.post(
  '/:id/photo',
  requirePermission('asset.update'),
  uploadPhoto.single('photo'),
  uploadAssetPhoto
);

export default router;
