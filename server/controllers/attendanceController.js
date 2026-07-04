const { body } = require('express-validator');
const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

// ─── Validation ───────────────────────────────────────────────────────────────
const clockInValidation = [
  body('workType')
    .optional()
    .isIn(['office', 'remote', 'hybrid'])
    .withMessage('Work type must be office, remote, or hybrid'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getEmployeeId = async (userId) => {
  const emp = await Employee.findOne({ userId });
  return emp?._id;
};

const todayUTC = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * @route   POST /api/attendance/clock-in
 * @access  Employee
 */
const clockIn = async (req, res, next) => {
  try {
    const employeeId = req.user.employeeId || (await getEmployeeId(req.user._id));
    if (!employeeId) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const today = todayUTC();
    const existing = await Attendance.findOne({ employee: employeeId, date: today });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already clocked in today.',
        data: { attendance: existing },
      });
    }

    const attendance = await Attendance.create({
      employee: employeeId,
      date: today,
      clockIn: new Date(),
      workType: req.body.workType || 'office',
      notes: req.body.notes,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Clocked in successfully',
      data: { attendance },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/attendance/clock-out
 * @access  Employee
 */
const clockOut = async (req, res, next) => {
  try {
    const employeeId = req.user.employeeId || (await getEmployeeId(req.user._id));
    if (!employeeId) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const today = todayUTC();
    const attendance = await Attendance.findOne({ employee: employeeId, date: today });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'You have not clocked in today.',
      });
    }

    if (attendance.clockOut) {
      return res.status(409).json({
        success: false,
        message: 'You have already clocked out today.',
        data: { attendance },
      });
    }

    attendance.clockOut = new Date();
    if (req.body.notes) attendance.notes = req.body.notes;

    // Calculate overtime (standard 8-hour day)
    const workMs = attendance.clockOut - attendance.clockIn;
    const workHours = workMs / (1000 * 60 * 60);
    if (workHours > 8) {
      attendance.overtimeHours = parseFloat((workHours - 8).toFixed(2));
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Clocked out successfully',
      data: { attendance },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/attendance/my
 * @access  Employee (own data)
 */
const getMyAttendance = async (req, res, next) => {
  try {
    const employeeId = req.user.employeeId || (await getEmployeeId(req.user._id));
    if (!employeeId) {
      return res.status(404).json({ success: false, message: 'Employee profile not found.' });
    }

    const { startDate, endDate, page = 1, limit = 31 } = req.query;
    const filter = { employee: employeeId };

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Attendance.countDocuments(filter),
    ]);

    // Summary stats
    const summary = await Attendance.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        records,
        summary: summary.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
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
 * @route   GET /api/attendance
 * @access  Admin
 */
const getAllAttendance = async (req, res, next) => {
  try {
    const {
      employeeId,
      startDate,
      endDate,
      status,
      department,
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};
    if (employeeId) filter.employee = employeeId;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let query = Attendance.find(filter)
      .populate({
        path: 'employee',
        select: 'firstName lastName employeeCode department jobTitle avatar',
        match: department ? { department } : {},
      })
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const [records, total] = await Promise.all([
      query,
      Attendance.countDocuments(filter),
    ]);

    // Filter out null employee (when department filter is applied)
    const filtered = records.filter((r) => r.employee !== null);

    res.status(200).json({
      success: true,
      data: {
        records: filtered,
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
 * @route   GET /api/attendance/report
 * @access  Admin
 * Returns aggregated attendance statistics for a date range.
 */
const getAttendanceReport = async (req, res, next) => {
  try {
    const { startDate, endDate, department } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'startDate and endDate are required for the report.',
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Aggregate by employee
    const report = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: '$employee',
          presentDays: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } },
          lateDays: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
          absentDays: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } },
          totalOvertimeHours: { $sum: '$overtimeHours' },
          totalDays: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'employees',
          localField: '_id',
          foreignField: '_id',
          as: 'employee',
        },
      },
      { $unwind: '$employee' },
      ...(department ? [{ $match: { 'employee.department': department } }] : []),
      {
        $project: {
          _id: 0,
          employee: {
            _id: '$employee._id',
            firstName: '$employee.firstName',
            lastName: '$employee.lastName',
            employeeCode: '$employee.employeeCode',
            department: '$employee.department',
            jobTitle: '$employee.jobTitle',
          },
          presentDays: 1,
          lateDays: 1,
          absentDays: 1,
          totalOvertimeHours: 1,
          totalDays: 1,
          attendanceRate: {
            $multiply: [{ $divide: ['$presentDays', '$totalDays'] }, 100],
          },
        },
      },
      { $sort: { 'employee.firstName': 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        report,
        period: { startDate, endDate },
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  getAttendanceReport,
  clockInValidation,
};
