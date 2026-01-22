import User from '../models/User.model.js';
import LeaveRequest from '../models/LeaveRequest.model.js';
import LeaveBalance from '../models/LeaveBalance.model.js';
import mongoose from 'mongoose';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;

    let stats = {};

    if (userRole === 'hr' || userRole === 'admin') {
      // HR/Admin dashboard
      const totalEmployees = await User.countDocuments({ isActive: true });
      
      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);
      
      const leavesThisMonth = await LeaveRequest.countDocuments({
        createdAt: { $gte: currentMonth },
      });

      const approvedLeaves = await LeaveRequest.countDocuments({ status: 'approved' });
      const rejectedLeaves = await LeaveRequest.countDocuments({ status: 'rejected' });
      const pendingLeaves = await LeaveRequest.countDocuments({ status: 'pending' });

      // Leave type distribution
      const casualLeaves = await LeaveRequest.countDocuments({ leaveType: 'casual', status: 'approved' });
      const sickLeaves = await LeaveRequest.countDocuments({ leaveType: 'sick', status: 'approved' });
      const earnedLeaves = await LeaveRequest.countDocuments({ leaveType: 'earned', status: 'approved' });

      // Recent leaves
      const recentLeaves = await LeaveRequest.find()
        .populate('employee', 'firstName lastName employeeId')
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(10);

      stats = {
        totalEmployees,
        leavesThisMonth,
        approvedLeaves,
        rejectedLeaves,
        pendingLeaves,
        leaveTypeDistribution: {
          casual: casualLeaves,
          sick: sickLeaves,
          earned: earnedLeaves,
        },
        recentLeaves,
      };
    } else if (userRole === 'manager') {
      // Manager dashboard
      const teamMembers = await User.find({ manager: userId }).select('_id');
      const teamMemberIds = teamMembers.map((member) => member._id);

      const totalTeamMembers = teamMembers.length;

      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const teamLeavesThisMonth = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        createdAt: { $gte: currentMonth },
      });

      const pendingTeamLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        status: 'pending',
      });

      const approvedTeamLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        status: 'approved',
      });

      const rejectedTeamLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        status: 'rejected',
      });

      // Leave type distribution for team
      const casualLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        leaveType: 'casual',
        status: 'approved',
      });
      const sickLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        leaveType: 'sick',
        status: 'approved',
      });
      const earnedLeaves = await LeaveRequest.countDocuments({
        employee: { $in: teamMemberIds },
        leaveType: 'earned',
        status: 'approved',
      });

      // Pending leave requests
      const pendingLeaves = await LeaveRequest.find({
        employee: { $in: teamMemberIds },
        status: 'pending',
      })
        .populate('employee', 'firstName lastName employeeId')
        .sort({ createdAt: -1 })
        .limit(10);

      stats = {
        totalTeamMembers,
        teamLeavesThisMonth,
        pendingTeamLeaves,
        approvedTeamLeaves,
        rejectedTeamLeaves,
        leaveTypeDistribution: {
          casual: casualLeaves,
          sick: sickLeaves,
          earned: earnedLeaves,
        },
        pendingLeaves,
      };
    } else {
      // Employee dashboard
      const currentYear = new Date().getFullYear();
      const leaveBalance = await LeaveBalance.findOne({
        employee: userId,
        year: currentYear,
      });

      const myLeaves = await LeaveRequest.countDocuments({ employee: userId });
      const pendingLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        status: 'pending',
      });
      const approvedLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        status: 'approved',
      });
      const rejectedLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        status: 'rejected',
      });

      const currentMonth = new Date();
      currentMonth.setDate(1);
      currentMonth.setHours(0, 0, 0, 0);

      const leavesThisMonth = await LeaveRequest.countDocuments({
        employee: userId,
        createdAt: { $gte: currentMonth },
      });

      // Leave type distribution
      const casualLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        leaveType: 'casual',
        status: 'approved',
      });
      const sickLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        leaveType: 'sick',
        status: 'approved',
      });
      const earnedLeaves = await LeaveRequest.countDocuments({
        employee: userId,
        leaveType: 'earned',
        status: 'approved',
      });

      // Recent leaves
      const recentLeaves = await LeaveRequest.find({ employee: userId })
        .populate('approvedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .limit(10);

      stats = {
        leaveBalance: leaveBalance || {
          casual: 12,
          sick: 10,
          earned: 15,
        },
        myLeaves,
        pendingLeaves,
        approvedLeaves,
        rejectedLeaves,
        leavesThisMonth,
        leaveTypeDistribution: {
          casual: casualLeaves,
          sick: sickLeaves,
          earned: earnedLeaves,
        },
        recentLeaves,
      };
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};
