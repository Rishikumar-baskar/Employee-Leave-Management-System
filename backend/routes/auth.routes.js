import express from 'express';
import { body } from 'express-validator';
import { login, register, refreshToken, logout, getCurrentUser } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

// Validation rules
const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const registerValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('role').isIn(['employee', 'manager', 'hr', 'admin']).withMessage('Invalid role'),
];

// Routes
router.post('/login', loginValidation, login);
router.post('/register', authenticate, register); // Only authenticated users can register (HR/Admin)
router.post('/refresh-token', refreshToken);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getCurrentUser);

export default router;
