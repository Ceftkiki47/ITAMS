import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import roleRoutes from './role.routes';
import masterDataRoutes from './masterData.routes';
import assetRoutes from './asset.routes';
import incomingRoutes from './incomingTransaction.routes';
import outgoingRoutes from './outgoingTransaction.routes';
import borrowingRoutes from './borrowing.routes';
import returnRoutes from './return.routes';
import projectRoutes from './project.routes';
import allocationRoutes from './allocation.routes';
import maintenanceRoutes from './maintenance.routes';
import dashboardRoutes from './dashboard.routes';
import reportRoutes from './report.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/roles', roleRoutes);
router.use('/', masterDataRoutes); // masterDataRoutes includes /categories, /brands, etc.
router.use('/assets', assetRoutes);
router.use('/incoming-transactions', incomingRoutes);
router.use('/outgoing-transactions', outgoingRoutes);
router.use('/borrowings', borrowingRoutes);
router.use('/returns', returnRoutes);
router.use('/projects', projectRoutes);
router.use('/asset-allocations', allocationRoutes);
router.use('/maintenance', maintenanceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/reports', reportRoutes);

// Health check
router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'ITAMS API is running', timestamp: new Date().toISOString() });
});

export default router;
