import { Router } from 'express';
import { releaseAsset, transferAsset } from '../controllers/allocation.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.put('/:id/release', requirePermission('allocation.release'), releaseAsset);
router.put('/:id/transfer', requirePermission('allocation.transfer'), transferAsset);

export default router;
