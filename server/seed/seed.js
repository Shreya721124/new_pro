/**
 * Helix HRMS — Database Seeder
 *
 * Creates realistic sample data for development/demo:
 *   - 2 admin users
 *   - 8 employees across 4 departments
 *   - 30 days of attendance per employee
 *   - 5 leave requests (mix of statuses)
 *   - Current-month payroll records for all employees
 *
 * Usage:
 *   cd server
 *   node seed/seed.js
 *
 * ⚠️  WARNING: This drops all existing data in the collections listed below!
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { MONGODB_URI } = require('../config/config');

const User = require('../models/User');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const Payroll = require('../models/Payroll');

// ─── Helper utilities ─────────────────────────────────────────────────────────
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const addHours = (date, hours) => new Date(date.getTime() + hours * 60 * 60 * 1000);
const addDays = (date, days) => new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

// ─── Seed data definitions ────────────────────────────────────────────────────
const adminSeeds = [
  {
    email: 'admin@helix-hrms.com',
    password: 'Admin@1234',
    role: 'admin',
    profile: {
      firstName: 'Julia',
      lastName: 'Roberts',
      department: 'Executive',
      jobTitle: 'Super Admin / CEO',
      salary: 180000,
      hireDate: new Date('2020-01-15'),
      phone: '+1-555-0100',
      gender: 'female',
    },
  },
  {
    email: 'hr@helix-hrms.com',
    password: 'HRManager@1234',
    role: 'admin',
    profile: {
      firstName: 'Emily',
      lastName: 'Watson',
      department: 'Human Resources',
      jobTitle: 'HR Manager',
      salary: 95000,
      hireDate: new Date('2021-03-01'),
      phone: '+1-555-0101',
      gender: 'female',
    },
  },
];

const employeeSeeds = [
  {
    email: 'marcus.vance@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Marcus',
      lastName: 'Vance',
      department: 'Engineering',
      jobTitle: 'Engineering Manager',
      salary: 130000,
      hireDate: new Date('2021-06-01'),
      phone: '+1-555-0110',
      gender: 'male',
    },
  },
  {
    email: 'sarah.jenkins@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Sarah',
      lastName: 'Jenkins',
      department: 'Engineering',
      jobTitle: 'Senior Software Engineer',
      salary: 115000,
      hireDate: new Date('2022-01-10'),
      phone: '+1-555-0111',
      gender: 'female',
    },
  },
  {
    email: 'vikram.mehta@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Vikram',
      lastName: 'Mehta',
      department: 'Engineering',
      jobTitle: 'Software Engineer',
      salary: 90000,
      hireDate: new Date('2023-03-15'),
      phone: '+1-555-0112',
      gender: 'male',
    },
  },
  {
    email: 'priya.sharma@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Priya',
      lastName: 'Sharma',
      department: 'Marketing',
      jobTitle: 'Marketing Lead',
      salary: 85000,
      hireDate: new Date('2022-07-01'),
      phone: '+1-555-0120',
      gender: 'female',
    },
  },
  {
    email: 'liam.chen@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Liam',
      lastName: 'Chen',
      department: 'Finance',
      jobTitle: 'Financial Analyst',
      salary: 88000,
      hireDate: new Date('2022-09-01'),
      phone: '+1-555-0130',
      gender: 'male',
    },
  },
  {
    email: 'aisha.okonkwo@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Aisha',
      lastName: 'Okonkwo',
      department: 'Human Resources',
      jobTitle: 'HR Specialist',
      salary: 72000,
      hireDate: new Date('2023-01-20'),
      phone: '+1-555-0140',
      gender: 'female',
    },
  },
  {
    email: 'ryan.foster@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Ryan',
      lastName: 'Foster',
      department: 'Sales',
      jobTitle: 'Sales Executive',
      salary: 68000,
      hireDate: new Date('2023-05-01'),
      phone: '+1-555-0150',
      gender: 'male',
    },
  },
  {
    email: 'nina.petrov@helix-hrms.com',
    password: 'Employee@1234',
    profile: {
      firstName: 'Nina',
      lastName: 'Petrov',
      department: 'Design',
      jobTitle: 'UX Designer',
      salary: 82000,
      hireDate: new Date('2023-07-15'),
      phone: '+1-555-0160',
      gender: 'female',
    },
  },
];

// ─── Main seeder ──────────────────────────────────────────────────────────────
const seed = async () => {
  await mongoose.connect(MONGODB_URI);
  console.log('\n🌱 Connected to MongoDB — starting seed...\n');

  // Drop existing data
  await Promise.all([
    User.deleteMany({}),
    Employee.deleteMany({}),
    Attendance.deleteMany({}),
    LeaveRequest.deleteMany({}),
    Payroll.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data from all collections');

  // ─── Create Admins ─────────────────────────────────────────────────────────
  const createdAdmins = [];
  for (const adminData of adminSeeds) {
    const user = await User.create({
      email: adminData.email,
      password: adminData.password,
      role: 'admin',
    });

    const employee = await Employee.create({
      userId: user._id,
      email: adminData.email,
      ...adminData.profile,
    });

    user.employeeId = employee._id;
    await user.save({ validateBeforeSave: false });

    createdAdmins.push({ user, employee });
    console.log(`  ✅ Admin created: ${adminData.email}`);
  }

  const hrAdmin = createdAdmins[1].user; // Emily Watson (HR Manager) = reviewer

  // ─── Create Employees ──────────────────────────────────────────────────────
  const createdEmployees = [];
  for (const empData of employeeSeeds) {
    const user = await User.create({
      email: empData.email,
      password: empData.profile.password || empData.password,
      role: 'employee',
    });

    const employee = await Employee.create({
      userId: user._id,
      email: empData.email,
      ...empData.profile,
    });

    user.employeeId = employee._id;
    await user.save({ validateBeforeSave: false });

    createdEmployees.push({ user, employee });
    console.log(`  ✅ Employee created: ${empData.email}`);
  }

  const allEmployees = [
    ...createdAdmins.map((a) => a.employee),
    ...createdEmployees.map((e) => e.employee),
  ];

  console.log(`\n👥 Total users created: ${allEmployees.length}`);

  // ─── Generate Attendance (last 30 days) ────────────────────────────────────
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const attendanceRecords = [];
  for (const emp of createdEmployees.map((e) => e.employee)) {
    for (let i = 29; i >= 0; i--) {
      const date = addDays(today, -i);
      const dayOfWeek = date.getUTCDay();

      // Skip weekends
      if (dayOfWeek === 0 || dayOfWeek === 6) continue;

      // ~85% attendance rate, occasional leave
      const rand = Math.random();
      let status, clockIn, clockOut, overtimeHours = 0;

      if (rand < 0.05) {
        // Absent
        status = 'absent';
        clockIn = null;
        clockOut = null;
      } else if (rand < 0.10) {
        // On leave
        status = 'on-leave';
        clockIn = null;
        clockOut = null;
      } else if (rand < 0.20) {
        // Late arrival (9:45 - 11:00)
        const lateMinutes = randomBetween(15, 90);
        clockIn = new Date(date);
        clockIn.setUTCHours(9, 30 + lateMinutes, 0, 0);
        clockOut = addHours(clockIn, randomBetween(7, 9));
        status = 'late';
      } else {
        // On time (8:45 - 9:15)
        const earlyMinutes = randomBetween(-15, 15);
        clockIn = new Date(date);
        clockIn.setUTCHours(9, earlyMinutes, 0, 0);
        const workHours = randomBetween(8, 10);
        clockOut = addHours(clockIn, workHours);
        status = 'present';
        if (workHours > 8) {
          overtimeHours = parseFloat((workHours - 8).toFixed(2));
        }
      }

      attendanceRecords.push({
        employee: emp._id,
        date,
        clockIn,
        clockOut,
        status,
        overtimeHours,
        workType: Math.random() > 0.3 ? 'office' : 'remote',
      });
    }
  }

  await Attendance.insertMany(attendanceRecords);
  console.log(`\n📅 Attendance records created: ${attendanceRecords.length}`);

  // ─── Generate Leave Requests ───────────────────────────────────────────────
  const empList = createdEmployees.map((e) => e.employee);

  const leaveData = [
    {
      employee: empList[2]._id, // Vikram — annual, pending
      leaveType: 'annual',
      startDate: addDays(today, 5),
      endDate: addDays(today, 7),
      reason: 'Family vacation — Diwali celebration',
      status: 'pending',
    },
    {
      employee: empList[0]._id, // Marcus — sick, approved
      leaveType: 'sick',
      startDate: addDays(today, -10),
      endDate: addDays(today, -9),
      reason: 'Medical appointment and recovery',
      status: 'approved',
      reviewedBy: hrAdmin._id,
      reviewedAt: addDays(today, -11),
      reviewComment: 'Approved. Get well soon.',
    },
    {
      employee: empList[1]._id, // Sarah — casual, rejected
      leaveType: 'casual',
      startDate: addDays(today, 2),
      endDate: addDays(today, 2),
      reason: 'Personal errand',
      status: 'rejected',
      reviewedBy: hrAdmin._id,
      reviewedAt: addDays(today, -1),
      reviewComment: 'High workload this week. Please reschedule.',
    },
    {
      employee: empList[3]._id, // Priya — annual, approved
      leaveType: 'annual',
      startDate: addDays(today, 14),
      endDate: addDays(today, 18),
      reason: 'International travel',
      status: 'approved',
      reviewedBy: hrAdmin._id,
      reviewedAt: addDays(today, -1),
      reviewComment: 'Approved. Have a great trip!',
    },
    {
      employee: empList[5]._id, // Aisha — maternity
      leaveType: 'maternity',
      startDate: addDays(today, 30),
      endDate: addDays(today, 120),
      reason: 'Maternity leave',
      status: 'pending',
    },
  ];

  const createdLeaves = await LeaveRequest.insertMany(leaveData);
  console.log(`\n🌴 Leave requests created: ${createdLeaves.length}`);

  // Deduct approved leave from balances
  const approvedLeaves = leaveData.filter((l) => l.status === 'approved');
  for (const leave of approvedLeaves) {
    const days = Math.ceil((leave.endDate - leave.startDate) / (1000 * 60 * 60 * 24)) + 1;
    const key = ['annual', 'sick', 'casual'].includes(leave.leaveType)
      ? leave.leaveType
      : null;
    if (key) {
      await Employee.findByIdAndUpdate(leave.employee, {
        $inc: { [`leaveBalance.${key}`]: -days },
      });
    }
  }

  // ─── Generate Payroll (current month) ─────────────────────────────────────
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const payrollRecords = [];
  for (const empObj of [...createdAdmins, ...createdEmployees]) {
    const emp = empObj.employee;

    // Get attendance summary for current month
    const monthStart = new Date(Date.UTC(currentYear, currentMonth - 1, 1));
    const monthEnd = new Date(Date.UTC(currentYear, currentMonth, 0));

    const attSummary = await Attendance.aggregate([
      { $match: { employee: emp._id, date: { $gte: monthStart, $lte: monthEnd } } },
      {
        $group: {
          _id: null,
          presentDays: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
          leaveDaysTaken: { $sum: { $cond: [{ $eq: ['$status', 'on-leave'] }, 1, 0] } },
          totalOvertimeHours: { $sum: '$overtimeHours' },
        },
      },
    ]);

    const att = attSummary[0] || { presentDays: 0, leaveDaysTaken: 0, totalOvertimeHours: 0 };

    const hourlyRate = emp.salary / (22 * 8);
    const overtimePay = parseFloat((att.totalOvertimeHours * hourlyRate * 1.5).toFixed(2));
    const taxAmount = parseFloat((emp.salary * 0.20).toFixed(2));

    payrollRecords.push({
      employee: emp._id,
      month: currentMonth,
      year: currentYear,
      baseSalary: emp.salary,
      allowances: [
        { name: 'Transport Allowance', amount: 500 },
        { name: 'Meal Allowance', amount: 300 },
      ],
      overtimePay,
      bonus: Math.random() > 0.7 ? randomBetween(500, 2000) : 0,
      deductions: [
        { name: 'Health Insurance', amount: 250 },
        { name: 'Provident Fund', amount: parseFloat((emp.salary * 0.05).toFixed(2)) },
      ],
      taxAmount,
      currency: 'USD',
      workingDays: 22,
      presentDays: att.presentDays,
      leaveDaysTaken: att.leaveDaysTaken,
      overtimeHours: att.totalOvertimeHours,
      status: Math.random() > 0.5 ? 'approved' : 'draft',
      generatedBy: hrAdmin._id,
    });
  }

  await Payroll.insertMany(payrollRecords);
  console.log(`\n💰 Payroll records created: ${payrollRecords.length}`);

  // ─── Summary ───────────────────────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════════');
  console.log('  ✅ Helix HRMS Seed Complete!');
  console.log('═══════════════════════════════════════════════════');
  console.log('\n  🔐 Admin Login Credentials:');
  console.log('     Email:    admin@helix-hrms.com');
  console.log('     Password: Admin@1234');
  console.log('\n     Email:    hr@helix-hrms.com');
  console.log('     Password: HRManager@1234');
  console.log('\n  👤 Employee Login (example):');
  console.log('     Email:    vikram.mehta@helix-hrms.com');
  console.log('     Password: Employee@1234');
  console.log('\n═══════════════════════════════════════════════════\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('\n❌ Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
