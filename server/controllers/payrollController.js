const { body } = require('express-validator');
const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');

// ─── Validation ───────────────────────────────────────────────────────────────
const generatePayrollValidation = [
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').isInt({ min: 2000 }).withMessage('Valid year is required'),
  body('allowances').optional().isArray(),
  body('deductions').optional().isArray(),
  body('bonus').optional().isFloat({ min: 0 }),
];

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * @route   POST /api/payroll/generate
 * @access  Admin
 */
const generatePayroll = async (req, res, next) => {
  try {
    const {
      employeeId,
      month,
      year,
      allowances = [],
      deductions = [],
      bonus = 0,
      notes,
    } = req.body;

    const employee = await Employee.findById(employeeId);
    if (!employee || employee.isDeleted) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    // Check for existing payroll record
    const existing = await Payroll.findOne({ employee: employeeId, month, year });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Payroll for ${employee.firstName} ${employee.lastName} for ${month}/${year} already exists.`,
        data: { existingPayrollId: existing._id },
      });
    }

    // Gather attendance for the pay period
    const periodStart = new Date(Date.UTC(year, month - 1, 1));
    const periodEnd = new Date(Date.UTC(year, month, 0)); // last day of month

    const attendanceSummary = await Attendance.aggregate([
      {
        $match: {
          employee: employee._id,
          date: { $gte: periodStart, $lte: periodEnd },
        },
      },
      {
        $group: {
          _id: null,
          presentDays: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } },
          leaveDaysTaken: { $sum: { $cond: [{ $eq: ['$status', 'on-leave'] }, 1, 0] } },
          totalOvertimeHours: { $sum: '$overtimeHours' },
        },
      },
    ]);

    const attendance = attendanceSummary[0] || {
      presentDays: 0,
      leaveDaysTaken: 0,
      totalOvertimeHours: 0,
    };

    // Overtime pay: 1.5x hourly rate
    const hourlyRate = employee.salary / (22 * 8); // 22 working days, 8 hours each
    const overtimePay = parseFloat((attendance.totalOvertimeHours * hourlyRate * 1.5).toFixed(2));

    // Default deduction: 20% income tax
    const hasExistingTax = deductions.find((d) => d.name.toLowerCase().includes('tax'));
    const taxAmount = hasExistingTax ? 0 : parseFloat((employee.salary * 0.20).toFixed(2));

    const payroll = await Payroll.create({
      employee: employeeId,
      month,
      year,
      baseSalary: employee.salary,
      allowances,
      overtimePay,
      bonus,
      deductions,
      taxAmount,
      currency: employee.currency || 'USD',
      workingDays: 22,
      presentDays: attendance.presentDays,
      leaveDaysTaken: attendance.leaveDaysTaken,
      overtimeHours: attendance.totalOvertimeHours,
      generatedBy: req.user._id,
      notes,
    });

    await payroll.populate('employee', 'firstName lastName employeeCode department jobTitle');

    res.status(201).json({
      success: true,
      message: 'Payroll generated successfully',
      data: { payroll },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/payroll
 * @access  Admin
 */
const getAllPayroll = async (req, res, next) => {
  try {
    const { month, year, status, department, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let records = await Payroll.find(filter)
      .populate({
        path: 'employee',
        select: 'firstName lastName employeeCode department jobTitle',
        match: department ? { department } : {},
      })
      .populate('generatedBy', 'email')
      .sort({ year: -1, month: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    records = records.filter((r) => r.employee !== null);

    const total = await Payroll.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        records,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/payroll/my
 * @access  Employee
 */
const getMyPayroll = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const { year, page = 1, limit = 12 } = req.query;
    const filter = { employee: employee._id };
    if (year) filter.year = parseInt(year);

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      Payroll.find(filter)
        .sort({ year: -1, month: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Payroll.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        records,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/payroll/:id
 * @access  Admin or Self
 */
const getPayrollById = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeCode department jobTitle salary bankInfo')
      .populate('generatedBy', 'email')
      .populate('paidBy', 'email');

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll record not found.' });
    }

    // Non-admin can only view their own payslip
    if (req.user.role !== 'admin') {
      const employee = await Employee.findOne({ userId: req.user._id });
      if (!employee || payroll.employee._id.toString() !== employee._id.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
    }

    res.status(200).json({ success: true, data: { payroll } });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   PATCH /api/payroll/:id/pay
 * @access  Admin
 */
const markAsPaid = async (req, res, next) => {
  try {
    const payroll = await Payroll.findById(req.params.id);

    if (!payroll) {
      return res.status(404).json({ success: false, message: 'Payroll record not found.' });
    }
    if (payroll.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Payroll already marked as paid.' });
    }

    payroll.status = 'paid';
    payroll.paidAt = new Date();
    payroll.paidBy = req.user._id;
    await payroll.save();

    res.status(200).json({
      success: true,
      message: 'Payroll marked as paid',
      data: { payroll },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  generatePayroll,
  getAllPayroll,
  getMyPayroll,
  getPayrollById,
  markAsPaid,
  generatePayrollValidation,
};
