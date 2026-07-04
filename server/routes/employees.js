const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validate');
const {
  getAllEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  createEmployeeValidation,
  updateEmployeeValidation,
} = require('../controllers/employeeController');

// All routes require authentication
router.use(protect);

// Admin-only stats summary (must be before /:id to avoid route collision)
router.get('/stats/summary', authorize('admin'), getEmployeeStats);

// CRUD
router
  .route('/')
  .get(authorize('admin'), getAllEmployees)
  .post(authorize('admin'), createEmployeeValidation, validate, createEmployee);

router
  .route('/:id')
  .get(getEmployee)              // selfOrAdmin logic handled inside controller
  .patch(authorize('admin'), updateEmployeeValidation, validate, updateEmployee)
  .delete(authorize('admin'), deleteEmployee);

module.exports = router;
