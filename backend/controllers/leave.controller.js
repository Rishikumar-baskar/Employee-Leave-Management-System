import LeaveRequest from '../models/LeaveRequest.model.js';
import LeaveBalance from '../models/LeaveBalance.model.js';
import User from '../models/User.model.js';
import { validationResult } from 'express-validator';

// Helper function to calculate days between dates
const calculateDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
  return diffDays;
};

// @desc    Apply for leave
// @route   POST /api/leaves/apply
// @access  Private (Employee)
export const applyLeave = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { leaveType, startDate, endDate, reason } = req.body;
    const employeeId = req.user._id;

    // Validate dates
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    // Check if start date is in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      return res.status(400).json({ success: false, message: 'Cannot apply for leave in the past' });
    }

    const totalDays = calculateDays(startDate, endDate);

    // Check leave balance
    const currentYear = new Date().getFullYear();
    let leaveBalance = await LeaveBalance.findOne({ employee: employeeId, year: currentYear });

    if (!leaveBalance) {
      // Initialize leave balance if not exists
      leaveBalance = await LeaveBalance.create({
        employee: employeeId,
        year: currentYear,
        casual: 12,
        sick: 10,
        earned: 15,
      });
    }

    if (leaveBalance[leaveType] < totalDays) {
      return res.status(400).json({
        success: false,
        message: `Insufficient ${leaveType} leave balance. Available: ${leaveBalance[leaveType]} days`,
      });
    }

    // Check for overlapping leaves
    const overlappingLeaves = await LeaveRequest.find({
      employee: employeeId,
      status: { $in: ['pending', 'approved'] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } },
      ],
    });

    if (overlappingLeaves.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You have an overlapping leave request',
      });
    }

    const leaveRequest = await LeaveRequest.create({
      employee: employeeId,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
    });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: { leaveRequest },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my leave requests
// @route   GET /api/leaves/my-leaves
// @access  Private (Employee)
export const getMyLeaves = async (req, res, next) => {
  try {
    const { status, leaveType, page = 1, limit = 10 } = req.query;
    const employeeId = req.user._id;

    const query = { employee: employeeId };
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const leaves = await LeaveRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('approvedBy', 'firstName lastName employeeId');

    const total = await LeaveRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        leaves,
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

// @desc    Get leave by ID
// @route   GET /api/leaves/my-leaves/:id
// @access  Private (Employee)
export const getLeaveById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employeeId = req.user._id;

    const leave = await LeaveRequest.findOne({ _id: id, employee: employeeId })
      .populate('approvedBy', 'firstName lastName employeeId')
      .populate('employee', 'firstName lastName employeeId email');

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    res.json({
      success: true,
      data: { leave },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update leave request (only pending)
// @route   PUT /api/leaves/my-leaves/:id
// @access  Private (Employee)
export const updateLeave = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { id } = req.params;
    const employeeId = req.user._id;
    const { leaveType, startDate, endDate, reason } = req.body;

    const leave = await LeaveRequest.findOne({ _id: id, employee: employeeId });

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending leave requests can be updated',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const totalDays = calculateDays(startDate, endDate);

    // Check leave balance if leave type or days changed
    if (leaveType !== leave.leaveType || totalDays !== leave.totalDays) {
      const currentYear = new Date().getFullYear();
      const leaveBalance = await LeaveBalance.findOne({ employee: employeeId, year: currentYear });

      // Add back old leave days
      leaveBalance[leave.leaveType] += leave.totalDays;

      // Check if new request is valid
      if (leaveBalance[leaveType] < totalDays) {
        // Revert the balance
        leaveBalance[leave.leaveType] -= leave.totalDays;
        await leaveBalance.save();
        return res.status(400).json({
          success: false,
          message: `Insufficient ${leaveType} leave balance. Available: ${leaveBalance[leaveType]} days`,
        });
      }

      // Deduct new leave days
      leaveBalance[leaveType] -= totalDays;
      await leaveBalance.save();
    }

    leave.leaveType = leaveType;
    leave.startDate = start;
    leave.endDate = end;
    leave.totalDays = totalDays;
    leave.reason = reason;

    await leave.save();

    res.json({
      success: true,
      message: 'Leave request updated successfully',
      data: { leave },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete leave request (only pending)
// @route   DELETE /api/leaves/my-leaves/:id
// @access  Private (Employee)
export const deleteLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employeeId = req.user._id;

    const leave = await LeaveRequest.findOne({ _id: id, employee: employeeId });

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending leave requests can be deleted',
      });
    }

    await LeaveRequest.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Leave request deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get team leave requests (Manager)
// @route   GET /api/leaves/team
// @access  Private (Manager, HR, Admin)
export const getTeamLeaves = async (req, res, next) => {
  try {
    const { status, leaveType, page = 1, limit = 10 } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = {};

    if (userRole === 'hr' || userRole === 'admin') {
      // HR/Admin can see all leaves
      if (status) query.status = status;
      if (leaveType) query.leaveType = leaveType;
    } else {
      // Manager can see only their team's leaves
      const teamMembers = await User.find({ manager: userId }).select('_id');
      const teamMemberIds = teamMembers.map((member) => member._id);

      query.employee = { $in: teamMemberIds };
      if (status) query.status = status;
      if (leaveType) query.leaveType = leaveType;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const leaves = await LeaveRequest.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('employee', 'firstName lastName employeeId email department')
      .populate('approvedBy', 'firstName lastName employeeId');

    const total = await LeaveRequest.countDocuments(query);

    res.json({
      success: true,
      data: {
        leaves,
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

// @desc    Approve leave request
// @route   PUT /api/leaves/:id/approve
// @access  Private (Manager, HR, Admin)
export const approveLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { managerComment } = req.body;
    const approverId = req.user._id;

    const leave = await LeaveRequest.findById(id).populate('employee');

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request has already been processed',
      });
    }

    // Check authorization
    const userRole = req.user.role;
    if (userRole !== 'hr' && userRole !== 'admin') {
      // Manager can only approve their team's leaves
      if (leave.employee.manager?.toString() !== approverId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to approve this leave request',
        });
      }
    }

    // Update leave balance
    const currentYear = new Date().getFullYear();
    const leaveBalance = await LeaveBalance.findOne({
      employee: leave.employee._id,
      year: currentYear,
    });

    if (!leaveBalance) {
      return res.status(400).json({
        success: false,
        message: 'Leave balance not found for employee',
      });
    }

    if (leaveBalance[leave.leaveType] < leave.totalDays) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient leave balance',
      });
    }

    leaveBalance[leave.leaveType] -= leave.totalDays;
    await leaveBalance.save();

    // Update leave request
    leave.status = 'approved';
    leave.approvedBy = approverId;
    leave.approvedAt = new Date();
    if (managerComment) leave.managerComment = managerComment;
    await leave.save();

    res.json({
      success: true,
      message: 'Leave request approved successfully',
      data: { leave },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject leave request
// @route   PUT /api/leaves/:id/reject
// @access  Private (Manager, HR, Admin)
export const rejectLeave = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rejectionReason, managerComment } = req.body;
    const approverId = req.user._id;

    if (!rejectionReason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required',
      });
    }

    const leave = await LeaveRequest.findById(id).populate('employee');

    if (!leave) {
      return res.status(404).json({ success: false, message: 'Leave request not found' });
    }

    if (leave.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Leave request has already been processed',
      });
    }

    // Check authorization
    const userRole = req.user.role;
    if (userRole !== 'hr' && userRole !== 'admin') {
      // Manager can only reject their team's leaves
      if (leave.employee.manager?.toString() !== approverId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to reject this leave request',
        });
      }
    }

    // Update leave request
    leave.status = 'rejected';
    leave.approvedBy = approverId;
    leave.approvedAt = new Date();
    leave.rejectionReason = rejectionReason;
    if (managerComment) leave.managerComment = managerComment;
    await leave.save();

    res.json({
      success: true,
      message: 'Leave request rejected',
      data: { leave },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leave calendar
// @route   GET /api/leaves/calendar
// @access  Private
export const getLeaveCalendar = async (req, res, next) => {
  try {
    const { month, year, employeeId } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    const targetMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const targetYear = year ? parseInt(year) : new Date().getFullYear();

    let query = {};

    if (userRole === 'hr' || userRole === 'admin') {
      // HR/Admin can see all leaves or filter by employee
      if (employeeId) {
        query.employee = employeeId;
      }
    } else if (userRole === 'manager') {
      // Manager can see team leaves
      const teamMembers = await User.find({ manager: userId }).select('_id');
      const teamMemberIds = teamMembers.map((member) => member._id);
      query.employee = { $in: teamMemberIds };
    } else {
      // Employee can see only their leaves
      query.employee = userId;
    }

    // Filter by month and year
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    query.$or = [
      { startDate: { $lte: endDate }, endDate: { $gte: startDate } },
    ];

    const leaves = await LeaveRequest.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .sort({ startDate: 1 });

    res.json({
      success: true,
      data: { leaves, month: targetMonth, year: targetYear },
    });
  } catch (error) {
    next(error);
  }
};
