const { body } = require('express-validator');
const LeaveRequest = require('../models/LeaveRequest');
const Employee = require('../models/Employee');

// ─── Validation ───────────────────────────────────────────────────────────────
const createLeaveValidation = [
  body('leaveType')
    .isIn(['annual', 'sick', 'casual', 'maternity', 'paternity', 'bereavement', 'unpaid', 'other'])
    .withMessage('Invalid leave type'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('reason').trim().notEmpty().withMessage('Reason for leave is required'),
];

const reviewLeaveValidation = [
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment cannot exceed 500 characters'),
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getEmployeeId = async (userId) => {
  const emp = await Employee.findOne({ userId });
  return emp;
};

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * @route   POST /api/leave
 * @access  Employee
 */
const submitLeave = async (req, res, next) => {
  try {
    const employee = await getEmployeeId(req.user._id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const { leaveType, startDate, endDate, reason, isHalfDay, halfDayPeriod } = req.body;

    // Check for overlapping pending/approved requests
    const overlap = await LeaveRequest.findOne({
      employee: employee._id,
      status: { $in: ['pending', 'approved'] },
      $or: [
        { startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } },
      ],
    });

    if (overlap) {
      return res.status(409).json({
        success: false,
        message: 'You already have an active leave request that overlaps with these dates.',
      });
    }

    // Create request
    const leaveRequest = await LeaveRequest.create({
      employee: employee._id,
      leaveType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      reason,
      isHalfDay: isHalfDay || false,
      halfDayPeriod: isHalfDay ? halfDayPeriod : null,
    });

    res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      data: { leaveRequest },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/leave/my
 * @access  Employee
 */
const getMyLeaves = async (req, res, next) => {
  try {
    const employee = await getEmployeeId(req.user._id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const { status, year, page = 1, limit = 10 } = req.query;
    const filter = { employee: employee._id };

    if (status) filter.status = status;
    if (year) {
      filter.startDate = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`),
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [leaves, total] = await Promise.all([
      LeaveRequest.find(filter)
        .populate('reviewedBy', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      LeaveRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        leaves,
        leaveBalance: employee.leaveBalance,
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
 * @route   GET /api/leave
 * @access  Admin
 */
const getAllLeaves = async (req, res, next) => {
  try {
    const { status, leaveType, employeeId, page = 1, limit = 20 } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (leaveType) filter.leaveType = leaveType;
    if (employeeId) filter.employee = employeeId;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [leaves, total] = await Promise.all([
      LeaveRequest.find(filter)
        .populate('employee', 'firstName lastName employeeCode department jobTitle avatar')
        .populate('reviewedBy', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      LeaveRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        leaves,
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
 * @route   PATCH /api/leave/:id/approve
 * @access  Admin
 */
const approveLeave = async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id).populate('employee');

    if (!leaveRequest) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }
    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot approve a leave request with status: ${leaveRequest.status}`,
      });
    }

    // Deduct from leave balance
    const employee = leaveRequest.employee;
    const leaveDays = leaveRequest.totalDays;
    const leaveKey = ['annual', 'sick', 'casual'].includes(leaveRequest.leaveType)
      ? leaveRequest.leaveType
      : null;

    if (leaveKey && employee.leaveBalance[leaveKey] < leaveDays) {
      return res.status(400).json({
        success: false,
        message: `Insufficient ${leaveKey} leave balance. Available: ${employee.leaveBalance[leaveKey]} days, Requested: ${leaveDays} days.`,
      });
    }

    // Update leave request
    leaveRequest.status = 'approved';
    leaveRequest.reviewedBy = req.user._id;
    leaveRequest.reviewedAt = new Date();
    leaveRequest.reviewComment = req.body.comment || null;
    await leaveRequest.save();

    // Deduct from balance
    if (leaveKey) {
      await Employee.findByIdAndUpdate(employee._id, {
        $inc: { [`leaveBalance.${leaveKey}`]: -leaveDays },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Leave request approved',
      data: { leaveRequest },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   PATCH /api/leave/:id/reject
 * @access  Admin
 */
const rejectLeave = async (req, res, next) => {
  try {
    const leaveRequest = await LeaveRequest.findById(req.params.id);

    if (!leaveRequest) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }
    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot reject a leave request with status: ${leaveRequest.status}`,
      });
    }

    leaveRequest.status = 'rejected';
    leaveRequest.reviewedBy = req.user._id;
    leaveRequest.reviewedAt = new Date();
    leaveRequest.reviewComment = req.body.comment || null;
    await leaveRequest.save();

    res.status(200).json({
      success: true,
      message: 'Leave request rejected',
      data: { leaveRequest },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   DELETE /api/leave/:id
 * @access  Employee (own pending requests only)
 */
const cancelLeave = async (req, res, next) => {
  try {
    const employee = await getEmployeeId(req.user._id);
    const leaveRequest = await LeaveRequest.findById(req.params.id);

    if (!leaveRequest) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    // Ensure ownership (admin can also cancel any)
    if (
      req.user.role !== 'admin' &&
      leaveRequest.employee.toString() !== employee?._id.toString()
    ) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    if (leaveRequest.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Only pending requests can be cancelled. Current status: ${leaveRequest.status}`,
      });
    }

    leaveRequest.status = 'cancelled';
    await leaveRequest.save();

    res.status(200).json({
      success: true,
      message: 'Leave request cancelled',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  createLeaveValidation,
  reviewLeaveValidation,
};
