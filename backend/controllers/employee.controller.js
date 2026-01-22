import User from '../models/User.model.js';
import LeaveBalance from '../models/LeaveBalance.model.js';
import { validationResult } from 'express-validator';

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (HR/Admin)
export const getAllEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, role, department } = req.query;

    const query = {};
    if (role) query.role = role;
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const employees = await User.find(query)
      .select('-password -refreshToken')
      .populate('department', 'name')
      .populate('manager', 'firstName lastName employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        employees,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee by ID
// @route   GET /api/employees/:id
// @access  Private (HR/Admin)
export const getEmployeeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const employee = await User.findById(id)
      .select('-password -refreshToken')
      .populate('department', 'name')
      .populate('manager', 'firstName lastName employeeId email');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({
      success: true,
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create employee
// @route   POST /api/employees
// @access  Private (HR/Admin)
export const createEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      email,
      password,
      firstName,
      lastName,
      employeeId,
      role,
      department,
      manager,
      position,
      phone,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { employeeId }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or employee ID already exists',
      });
    }

    const user = await User.create({
      email,
      password: password || 'defaultPassword123', // Should be changed on first login
      firstName,
      lastName,
      employeeId,
      role: role || 'employee',
      department,
      manager,
      position,
      phone,
    });

    // Initialize leave balance
    const currentYear = new Date().getFullYear();
    await LeaveBalance.create({
      employee: user._id,
      year: currentYear,
      casual: 12,
      sick: 10,
      earned: 15,
    });

    const employee = await User.findById(user._id)
      .select('-password -refreshToken')
      .populate('department', 'name')
      .populate('manager', 'firstName lastName employeeId');

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (HR/Admin)
export const updateEmployee = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = { ...req.body };

    // Don't allow updating password directly here (use separate endpoint)
    delete updateData.password;

    const employee = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .select('-password -refreshToken')
      .populate('department', 'name')
      .populate('manager', 'firstName lastName employeeId');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (HR/Admin)
export const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Don't allow deleting yourself
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account',
      });
    }

    const employee = await User.findById(id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Soft delete - set isActive to false
    employee.isActive = false;
    await employee.save();

    res.json({
      success: true,
      message: 'Employee deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign manager to employee
// @route   PUT /api/employees/:id/assign-manager
// @access  Private (HR/Admin)
export const assignManager = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { managerId } = req.body;

    if (!managerId) {
      return res.status(400).json({
        success: false,
        message: 'Manager ID is required',
      });
    }

    // Verify manager exists and has manager role
    const manager = await User.findById(managerId);
    if (!manager || (manager.role !== 'manager' && manager.role !== 'hr' && manager.role !== 'admin')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid manager. Manager must have manager, hr, or admin role',
      });
    }

    const employee = await User.findByIdAndUpdate(
      id,
      { manager: managerId },
      { new: true, runValidators: true }
    )
      .select('-password -refreshToken')
      .populate('department', 'name')
      .populate('manager', 'firstName lastName employeeId');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({
      success: true,
      message: 'Manager assigned successfully',
      data: { employee },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee leave balance
// @route   GET /api/employees/:id/leave-balance
// @access  Private (HR/Admin)
export const getEmployeeLeaveBalance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { year } = req.query;
    const currentYear = year ? parseInt(year) : new Date().getFullYear();

    const leaveBalance = await LeaveBalance.findOne({
      employee: id,
      year: currentYear,
    }).populate('employee', 'firstName lastName employeeId');

    if (!leaveBalance) {
      // Return default balance if not found
      return res.json({
        success: true,
        data: {
          leaveBalance: {
            employee: id,
            year: currentYear,
            casual: 12,
            sick: 10,
            earned: 15,
          },
        },
      });
    }

    res.json({
      success: true,
      data: { leaveBalance },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee leave balance
// @route   PUT /api/employees/:id/leave-balance
// @access  Private (HR/Admin)
export const updateLeaveBalance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { casual, sick, earned, year } = req.body;
    const currentYear = year || new Date().getFullYear();

    let leaveBalance = await LeaveBalance.findOne({
      employee: id,
      year: currentYear,
    });

    if (!leaveBalance) {
      leaveBalance = await LeaveBalance.create({
        employee: id,
        year: currentYear,
        casual: casual || 12,
        sick: sick || 10,
        earned: earned || 15,
      });
    } else {
      if (casual !== undefined) leaveBalance.casual = casual;
      if (sick !== undefined) leaveBalance.sick = sick;
      if (earned !== undefined) leaveBalance.earned = earned;
      await leaveBalance.save();
    }

    const updatedBalance = await LeaveBalance.findById(leaveBalance._id)
      .populate('employee', 'firstName lastName employeeId');

    res.json({
      success: true,
      message: 'Leave balance updated successfully',
      data: { leaveBalance: updatedBalance },
    });
  } catch (error) {
    next(error);
  }
};
