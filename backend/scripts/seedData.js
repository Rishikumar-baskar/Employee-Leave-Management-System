import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';
import Department from '../models/Department.model.js';
import LeaveBalance from '../models/LeaveBalance.model.js';
import LeaveRequest from '../models/LeaveRequest.model.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/leave_management');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await LeaveBalance.deleteMany({});
    await LeaveRequest.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create departments
    const departments = await Department.insertMany([
      { name: 'Engineering', description: 'Software Development and Engineering' },
      { name: 'Human Resources', description: 'HR and People Management' },
      { name: 'Sales', description: 'Sales and Business Development' },
      { name: 'Marketing', description: 'Marketing and Communications' },
      { name: 'Finance', description: 'Finance and Accounting' },
    ]);
    console.log('✅ Created departments');

    // Create admin user
    const admin = await User.create({
      employeeId: 'EMP001',
      email: 'admin@company.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      department: departments[1]._id, // HR department
      position: 'System Administrator',
      phone: '+1234567890',
      dateOfJoining: new Date('2020-01-01'),
    });

    // Create HR user
    const hr = await User.create({
      employeeId: 'EMP002',
      email: 'hr@company.com',
      password: 'hr123',
      firstName: 'HR',
      lastName: 'Manager',
      role: 'hr',
      department: departments[1]._id,
      position: 'HR Manager',
      phone: '+1234567891',
      dateOfJoining: new Date('2020-02-01'),
    });

    // Create managers
    const manager1 = await User.create({
      employeeId: 'EMP003',
      email: 'manager1@company.com',
      password: 'manager123',
      firstName: 'John',
      lastName: 'Manager',
      role: 'manager',
      department: departments[0]._id, // Engineering
      position: 'Engineering Manager',
      phone: '+1234567892',
      dateOfJoining: new Date('2021-01-15'),
    });

    const manager2 = await User.create({
      employeeId: 'EMP004',
      email: 'manager2@company.com',
      password: 'manager123',
      firstName: 'Sarah',
      lastName: 'Director',
      role: 'manager',
      department: departments[2]._id, // Sales
      position: 'Sales Director',
      phone: '+1234567893',
      dateOfJoining: new Date('2021-03-01'),
    });

    console.log('✅ Created admin, HR, and managers');

    // Create employees
    const employees = [];
    const employeeData = [
      {
        employeeId: 'EMP005',
        email: 'employee1@company.com',
        password: 'employee123',
        firstName: 'Alice',
        lastName: 'Johnson',
        role: 'employee',
        department: departments[0]._id,
        manager: manager1._id,
        position: 'Software Developer',
        phone: '+1234567894',
        dateOfJoining: new Date('2022-01-10'),
      },
      {
        employeeId: 'EMP006',
        email: 'employee2@company.com',
        password: 'employee123',
        firstName: 'Bob',
        lastName: 'Smith',
        role: 'employee',
        department: departments[0]._id,
        manager: manager1._id,
        position: 'Senior Developer',
        phone: '+1234567895',
        dateOfJoining: new Date('2021-06-15'),
      },
      {
        employeeId: 'EMP007',
        email: 'employee3@company.com',
        password: 'employee123',
        firstName: 'Charlie',
        lastName: 'Brown',
        role: 'employee',
        department: departments[0]._id,
        manager: manager1._id,
        position: 'Frontend Developer',
        phone: '+1234567896',
        dateOfJoining: new Date('2022-03-20'),
      },
      {
        employeeId: 'EMP008',
        email: 'employee4@company.com',
        password: 'employee123',
        firstName: 'Diana',
        lastName: 'Wilson',
        role: 'employee',
        department: departments[2]._id,
        manager: manager2._id,
        position: 'Sales Executive',
        phone: '+1234567897',
        dateOfJoining: new Date('2022-05-01'),
      },
      {
        employeeId: 'EMP009',
        email: 'employee5@company.com',
        password: 'employee123',
        firstName: 'Eve',
        lastName: 'Davis',
        role: 'employee',
        department: departments[2]._id,
        manager: manager2._id,
        position: 'Account Manager',
        phone: '+1234567898',
        dateOfJoining: new Date('2021-11-10'),
      },
      {
        employeeId: 'EMP010',
        email: 'employee6@company.com',
        password: 'employee123',
        firstName: 'Frank',
        lastName: 'Miller',
        role: 'employee',
        department: departments[3]._id,
        manager: manager2._id,
        position: 'Marketing Specialist',
        phone: '+1234567899',
        dateOfJoining: new Date('2022-07-15'),
      },
    ];

    for (const empData of employeeData) {
      const emp = await User.create(empData);
      employees.push(emp);
    }

    console.log('✅ Created employees');

    // Create leave balances for all users
    const currentYear = new Date().getFullYear();
    const allUsers = [admin, hr, manager1, manager2, ...employees];

    for (const user of allUsers) {
      await LeaveBalance.create({
        employee: user._id,
        year: currentYear,
        casual: 12,
        sick: 10,
        earned: 15,
      });
    }

    console.log('✅ Created leave balances');

    // Create sample leave requests
    const today = new Date();
    const leaveRequests = [
      {
        employee: employees[0]._id,
        leaveType: 'casual',
        startDate: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        endDate: new Date(today.getTime() + 9 * 24 * 60 * 60 * 1000), // 9 days from now
        totalDays: 3,
        reason: 'Family vacation',
        status: 'pending',
      },
      {
        employee: employees[1]._id,
        leaveType: 'sick',
        startDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        endDate: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
        totalDays: 2,
        reason: 'Medical appointment',
        status: 'approved',
        approvedBy: manager1._id,
        approvedAt: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000),
      },
      {
        employee: employees[2]._id,
        leaveType: 'earned',
        startDate: new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        endDate: new Date(today.getTime() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
        totalDays: 7,
        reason: 'Holiday trip',
        status: 'pending',
      },
      {
        employee: employees[3]._id,
        leaveType: 'casual',
        startDate: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        endDate: new Date(today.getTime() - 8 * 24 * 60 * 60 * 1000), // 8 days ago
        totalDays: 3,
        reason: 'Personal work',
        status: 'rejected',
        approvedBy: manager2._id,
        approvedAt: new Date(today.getTime() - 11 * 24 * 60 * 60 * 1000),
        rejectionReason: 'High workload during that period',
      },
    ];

    await LeaveRequest.insertMany(leaveRequests);

    // Update leave balances for approved/rejected leaves
    const approvedLeave = leaveRequests[1];
    const leaveBalance1 = await LeaveBalance.findOne({
      employee: approvedLeave.employee,
      year: currentYear,
    });
    if (leaveBalance1) {
      leaveBalance1.sick -= approvedLeave.totalDays;
      await leaveBalance1.save();
    }

    console.log('✅ Created sample leave requests');

    console.log('\n🎉 Seed data created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@company.com / admin123');
    console.log('HR: hr@company.com / hr123');
    console.log('Manager 1: manager1@company.com / manager123');
    console.log('Manager 2: manager2@company.com / manager123');
    console.log('Employee 1: employee1@company.com / employee123');
    console.log('Employee 2: employee2@company.com / employee123');
    console.log('... and more employees\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
