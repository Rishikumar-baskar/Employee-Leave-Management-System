import express from 'express';
import { generateExcelReport, generatePDFReport } from '../controllers/report.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Generate reports (HR/Admin only)
router.get('/excel', authorize('hr', 'admin'), generateExcelReport);
router.get('/pdf', authorize('hr', 'admin'), generatePDFReport);

export default router;
