import express from 'express';
import { getAllDepartments, createDepartment } from '../controllers/department.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllDepartments);
router.post('/', authorize('hr', 'admin'), createDepartment);

export default router;
