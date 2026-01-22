import express from 'express';
import { body } from 'express-validator';
import {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeLeaveBalance,
  updateLeaveBalance,
  assignManager,
} from '../controllers/employee.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Validation rules
const employeeValidation = [
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').optional().notEmpty().withMessage('First name is required'),
  body('lastName').optional().notEmpty().withMessage('Last name is required'),
  body('role').optional().isIn(['employee', 'manager', 'hr', 'admin']).withMessage('Invalid role'),
];

// HR/Admin only routes
router.get('/', authorize('hr', 'admin'), getAllEmployees);
router.post('/', authorize('hr', 'admin'), employeeValidation, createEmployee);
router.get('/:id', authorize('hr', 'admin'), getEmployeeById);
router.put('/:id', authorize('hr', 'admin'), employeeValidation, updateEmployee);
router.delete('/:id', authorize('hr', 'admin'), deleteEmployee);
router.put('/:id/assign-manager', authorize('hr', 'admin'), assignManager);
router.get('/:id/leave-balance', authorize('hr', 'admin'), getEmployeeLeaveBalance);
router.put('/:id/leave-balance', authorize('hr', 'admin'), updateLeaveBalance);

export default router;
