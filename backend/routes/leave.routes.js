import express from 'express';
import { body } from 'express-validator';
import {
  applyLeave,
  getMyLeaves,
  getLeaveById,
  updateLeave,
  deleteLeave,
  getTeamLeaves,
  approveLeave,
  rejectLeave,
  getLeaveCalendar,
} from '../controllers/leave.controller.js';
import { authenticate, authorize, isManager } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const leaveValidation = [
  body('leaveType').isIn(['casual', 'sick', 'earned']).withMessage('Invalid leave type'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('reason').notEmpty().withMessage('Reason is required'),
];

// Employee routes
router.post('/apply', leaveValidation, applyLeave);
router.get('/my-leaves', getMyLeaves);
router.get('/my-leaves/:id', getLeaveById);
router.put('/my-leaves/:id', leaveValidation, updateLeave);
router.delete('/my-leaves/:id', deleteLeave);
router.get('/calendar', getLeaveCalendar);

// Manager routes
router.get('/team', authorize('manager', 'hr', 'admin'), getTeamLeaves);
router.put('/:id/approve', authorize('manager', 'hr', 'admin'), approveLeave);
router.put('/:id/reject', authorize('manager', 'hr', 'admin'), rejectLeave);

export default router;
