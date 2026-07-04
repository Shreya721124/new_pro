const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const {
  clockIn,
  clockOut,
  getMyAttendance,
  getAllAttendance,
  getAttendanceReport,
  clockInValidation,
} = require('../controllers/attendanceController');

// All routes require authentication
router.use(protect);

// Employee actions
router.post('/clock-in', clockInValidation, validate, clockIn);
router.post('/clock-out', clockOut);
router.get('/my', getMyAttendance);

// Admin-only
router.get('/report', authorize('admin'), getAttendanceReport);
router.get('/', authorize('admin'), getAllAttendance);

module.exports = router;
