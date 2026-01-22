import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

// Verify JWT token
export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -refreshToken');

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'User not found or inactive' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    res.status(500).json({ message: 'Authentication error', error: error.message });
  }
};

// Role-based authorization
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }

    next();
  };
};

// Check if user is manager of the employee
export const isManager = async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const employee = await User.findById(employeeId);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check if current user is the manager or is HR/Admin
    if (
      req.user.role === 'hr' ||
      req.user.role === 'admin' ||
      (req.user.role === 'manager' && employee.manager?.toString() === req.user._id.toString())
    ) {
      return next();
    }

    return res.status(403).json({ message: 'Access denied. You are not authorized to manage this employee.' });
  } catch (error) {
    res.status(500).json({ message: 'Authorization error', error: error.message });
  }
};
