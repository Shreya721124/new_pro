const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const {
  submitLeave,
  getMyLeaves,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  createLeaveValidation,
  reviewLeaveValidation,
} = require('../controllers/leaveController');

// All routes require authentication
router.use(protect);

// Employee actions
router.post('/', createLeaveValidation, validate, submitLeave);
router.get('/my', getMyLeaves);
router.delete('/:id', cancelLeave);

// Admin-only
router.get('/', authorize('admin'), getAllLeaves);
router.patch('/:id/approve', authorize('admin'), reviewLeaveValidation, validate, approveLeave);
router.patch('/:id/reject', authorize('admin'), reviewLeaveValidation, validate, rejectLeave);

module.exports = router;
