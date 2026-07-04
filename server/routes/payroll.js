const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const {
  generatePayroll,
  getAllPayroll,
  getMyPayroll,
  getPayrollById,
  markAsPaid,
  generatePayrollValidation,
} = require('../controllers/payrollController');

// All routes require authentication
router.use(protect);

// Employee — own payslips
router.get('/my', getMyPayroll);

// Admin-only
router.post('/generate', authorize('admin'), generatePayrollValidation, validate, generatePayroll);
router.get('/', authorize('admin'), getAllPayroll);
router.patch('/:id/pay', authorize('admin'), markAsPaid);

// Admin or Self (ownership check in controller)
router.get('/:id', getPayrollById);

module.exports = router;
