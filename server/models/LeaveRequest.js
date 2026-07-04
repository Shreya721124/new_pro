const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    leaveType: {
      type: String,
      enum: ['annual', 'sick', 'casual', 'maternity', 'paternity', 'bereavement', 'unpaid', 'other'],
      required: [true, 'Leave type is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    // Calculated on save
    totalDays: {
      type: Number,
      min: [0.5, 'Leave must be at least half a day'],
    },
    isHalfDay: {
      type: Boolean,
      default: false,
    },
    halfDayPeriod: {
      type: String,
      enum: ['morning', 'afternoon'],
      default: null,
    },
    reason: {
      type: String,
      required: [true, 'Reason for leave is required'],
      trim: true,
      maxlength: [1000, 'Reason cannot exceed 1000 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    // Admin who reviewed this request
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    // Rejection / approval comment
    reviewComment: {
      type: String,
      trim: true,
      maxlength: [500, 'Review comment cannot exceed 500 characters'],
    },
    // Supporting document URL (medical certificate etc.)
    attachmentUrl: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
leaveRequestSchema.index({ employee: 1, status: 1 });
leaveRequestSchema.index({ startDate: 1, endDate: 1 });

// ─── Pre-save: calculate totalDays ────────────────────────────────────────────
leaveRequestSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    if (this.isHalfDay) {
      this.totalDays = 0.5;
    } else {
      const diffMs = this.endDate.getTime() - this.startDate.getTime();
      // +1 to include the last day
      this.totalDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1;
    }
  }

  // Validate end date is not before start date
  if (this.endDate < this.startDate) {
    const error = new Error('End date cannot be before start date');
    error.statusCode = 400;
    return next(error);
  }

  next();
});

module.exports = mongoose.model('LeaveRequest', leaveRequestSchema);
