import { Router } from 'express';
import { getMaintenanceRecords, reportMaintenance, updateMaintenance } from '../controllers/maintenance.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission, requireAnyPermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requireAnyPermission(['maintenance.read', 'maintenance.create']), getMaintenanceRecords);
router.post('/', requirePermission('maintenance.create'), reportMaintenance);
router.put('/:id', requirePermission('maintenance.update'), updateMaintenance);

export default router;
