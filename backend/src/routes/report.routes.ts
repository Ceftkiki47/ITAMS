import { Router } from 'express';
import { exportAssetsExcel, exportAssetsPDF } from '../controllers/report.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/assets/excel', requirePermission('report.export'), exportAssetsExcel);
router.get('/assets/pdf', requirePermission('report.export'), exportAssetsPDF);

export default router;
