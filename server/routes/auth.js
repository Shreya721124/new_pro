const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  login,
  refreshToken,
  getMe,
  logout,
  forgotPassword,
  loginValidation,
  forgotPasswordValidation,
} = require('../controllers/authController');

// Public routes
router.post('/login', loginValidation, validate, login);
router.post('/refresh', refreshToken);
router.post('/forgot-password', forgotPasswordValidation, validate, forgotPassword);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
