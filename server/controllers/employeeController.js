const { body, param, query } = require('express-validator');
const mongoose = require('mongoose');
const Employee = require('../models/Employee');
const User = require('../models/User');

// ─── Validation Rules ─────────────────────────────────────────────────────────
const createEmployeeValidation = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number'),
  body('department').notEmpty().withMessage('Department is required'),
  body('jobTitle').trim().notEmpty().withMessage('Job title is required'),
  body('salary').isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('hireDate').isISO8601().withMessage('Valid hire date is required'),
  body('role')
    .optional()
    .isIn(['admin', 'employee'])
    .withMessage('Role must be admin or employee'),
];

const updateEmployeeValidation = [
  body('email').optional().isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a positive number'),
  body('hireDate').optional().isISO8601().withMessage('Valid hire date is required'),
];

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * @route   GET /api/employees
 * @access  Admin
 */
const getAllEmployees = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      department,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const filter = { isDeleted: false };

    if (department) filter.department = department;
    if (status) filter.employmentStatus = status;
    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortDir = sortOrder === 'asc' ? 1 : -1;

    const [employees, total] = await Promise.all([
      Employee.find(filter)
        .populate('manager', 'firstName lastName jobTitle')
        .select('-bankInfo -emergencyContact')
        .sort({ [sortBy]: sortDir })
        .skip(skip)
        .limit(parseInt(limit)),
      Employee.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        employees,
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
 * @route   POST /api/employees
 * @access  Admin
 */
const createEmployee = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      firstName,
      lastName,
      email,
      password,
      department,
      jobTitle,
      salary,
      hireDate,
      phone,
      role = 'employee',
      employmentType,
      managerId,
      address,
      dateOfBirth,
      gender,
    } = req.body;

    // Check for duplicate email
    const existingUser = await User.findOne({ email }).session(session);
    if (existingUser) {
      await session.abortTransaction();
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Create User first
    const user = await User.create(
      [{ email, password, role }],
      { session }
    );

    // Create Employee profile
    const employee = await Employee.create(
      [{
        userId: user[0]._id,
        firstName,
        lastName,
        email,
        phone,
        department,
        jobTitle,
        salary,
        hireDate,
        employmentType,
        manager: managerId || null,
        address,
        dateOfBirth,
        gender,
      }],
      { session }
    );

    // Link back
    user[0].employeeId = employee[0]._id;
    await user[0].save({ session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: {
        employee: employee[0],
        userId: user[0]._id,
      },
    });
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};

/**
 * @route   GET /api/employees/:id
 * @access  Admin or Self
 */
const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({
      _id: req.params.id,
      isDeleted: false,
    })
      .populate('manager', 'firstName lastName jobTitle department')
      .populate('userId', 'email role lastLogin');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    // Hide sensitive bank info from non-admin non-self requests
    const isAdmin = req.user.role === 'admin';
    const isSelf = req.user.employeeId?.toString() === employee._id.toString();
    if (!isAdmin && !isSelf) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.status(200).json({ success: true, data: { employee } });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   PATCH /api/employees/:id
 * @access  Admin
 */
const updateEmployee = async (req, res, next) => {
  try {
    const ALLOWED_FIELDS = [
      'firstName', 'lastName', 'phone', 'department', 'jobTitle',
      'salary', 'employmentType', 'employmentStatus', 'manager',
      'address', 'dateOfBirth', 'gender', 'nationality',
      'emergencyContact', 'bankInfo', 'leaveBalance',
    ];

    const updates = {};
    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('manager', 'firstName lastName jobTitle');

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: { employee },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/employees/:id
 * @access  Admin
 * Soft-delete — sets isDeleted=true and deactivates the User account.
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      {
        $set: {
          isDeleted: true,
          employmentStatus: 'terminated',
          terminationDate: new Date(),
        },
      },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found.' });
    }

    // Also deactivate the auth user account
    await User.findByIdAndUpdate(employee.userId, { isActive: false });

    res.status(200).json({
      success: true,
      message: 'Employee terminated and account deactivated.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/employees/stats/summary
 * @access  Admin
 */
const getEmployeeStats = async (req, res, next) => {
  try {
    const [
      totalActive,
      totalByDepartment,
      avgSalary,
      statusBreakdown,
    ] = await Promise.all([
      Employee.countDocuments({ isDeleted: false, employmentStatus: 'active' }),
      Employee.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Employee.aggregate([
        { $match: { isDeleted: false, employmentStatus: 'active' } },
        { $group: { _id: null, avg: { $avg: '$salary' } } },
      ]),
      Employee.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$employmentStatus', count: { $sum: 1 } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalActive,
        byDepartment: totalByDepartment,
        averageSalary: avgSalary[0]?.avg?.toFixed(2) || 0,
        byStatus: statusBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  createEmployeeValidation,
  updateEmployeeValidation,
};
