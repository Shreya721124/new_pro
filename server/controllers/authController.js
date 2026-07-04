const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const User = require('../models/User');
const Employee = require('../models/Employee');
const {
  JWT_SECRET,
  JWT_REFRESH_SECRET,
  JWT_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
  BCRYPT_ROUNDS,
} = require('../config/config');

// ─── Helpers ──────────────────────────────────────────────────────────────────
const signAccessToken = (id, role) =>
  jwt.sign({ id, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

const signRefreshToken = (id) =>
  jwt.sign({ id }, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

// ─── Validation Rules ─────────────────────────────────────────────────────────
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
];

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Explicitly select password (excluded by default)
    const user = await User.findOne({ email }).select('+password +refreshToken');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account deactivated. Contact your administrator.',
      });
    }

    // Generate tokens
    const accessToken = signAccessToken(user._id, user.role);
    const refreshToken = signRefreshToken(user._id);

    // Hash and store refresh token
    user.refreshToken = await bcrypt.hash(refreshToken, BCRYPT_ROUNDS);
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    // Attach employee profile if exists
    let employeeProfile = null;
    if (user.employeeId) {
      employeeProfile = await Employee.findById(user.employeeId).select(
        'firstName lastName employeeCode department jobTitle avatar'
      );
    }

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          employee: employeeProfile,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/auth/refresh
 * @access  Public (requires valid refresh token in cookie or body)
 */
const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token not provided.',
      });
    }

    // Verify refresh token signature
    let decoded;
    try {
      decoded = jwt.verify(token, JWT_REFRESH_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token.',
      });
    }

    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || !(await user.compareRefreshToken(token))) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is invalid or has been revoked.',
      });
    }

    // Rotate tokens
    const newAccessToken = signAccessToken(user._id, user.role);
    const newRefreshToken = signRefreshToken(user._id);

    user.refreshToken = await bcrypt.hash(newRefreshToken, BCRYPT_ROUNDS);
    await user.save({ validateBeforeSave: false });

    res.cookie('refreshToken', newRefreshToken, cookieOptions);

    res.status(200).json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   GET /api/auth/me
 * @access  Protected
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    let employeeProfile = null;

    if (user.employeeId) {
      employeeProfile = await Employee.findById(user.employeeId).populate(
        'manager',
        'firstName lastName jobTitle'
      );
    }

    res.status(200).json({
      success: true,
      data: {
        user,
        employee: employeeProfile,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/auth/logout
 * @access  Protected
 */
const logout = async (req, res, next) => {
  try {
    // Invalidate refresh token in DB
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });

    // Clear cookie
    res.clearCookie('refreshToken');

    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    // Always respond with same message to prevent email enumeration
    const user = await User.findOne({ email });
    if (user) {
      // In production: generate reset token, send email
      // For now, we log it — a real mailer service would go here
      const resetToken = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1h' });
      console.log(`[PASSWORD RESET] Token for ${email}: ${resetToken}`);
    }

    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  login,
  refreshToken,
  getMe,
  logout,
  forgotPassword,
  loginValidation,
  forgotPasswordValidation,
};
