import { Router } from 'express';
import { getProjects, getProjectById, createProject, updateProject, getProjectAssets } from '../controllers/project.controller';
import { allocateAsset } from '../controllers/allocation.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { requirePermission } from '../middlewares/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', requirePermission('project.read'), getProjects);
router.get('/:id', requirePermission('project.read'), getProjectById);
router.post('/', requirePermission('project.create'), createProject);
router.put('/:id', requirePermission('project.update'), updateProject);

// Project assets
router.get('/:id/assets', requirePermission('project.read'), getProjectAssets);
router.post('/:id/assets', requirePermission('allocation.create'), allocateAsset);

export default router;
