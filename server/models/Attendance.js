const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    // Store as Date objects with full timestamp for flexibility
    clockIn: {
      type: Date,
      default: null,
    },
    clockOut: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'half-day', 'on-leave', 'holiday', 'weekend'],
      default: 'present',
    },
    // Work location
    workType: {
      type: String,
      enum: ['office', 'remote', 'hybrid'],
      default: 'office',
    },
    // Notes / remarks (e.g., reason for late arrival)
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    // Overtime hours beyond standard work day
    overtimeHours: {
      type: Number,
      default: 0,
      min: 0,
    },
    // IP address / location at clock-in for audit
    ipAddress: {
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

// ─── Compound index: one record per employee per day ──────────────────────────
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: -1 });
attendanceSchema.index({ status: 1 });

// ─── Virtual: total work hours ────────────────────────────────────────────────
attendanceSchema.virtual('workHours').get(function () {
  if (!this.clockIn || !this.clockOut) return 0;
  const diffMs = this.clockOut.getTime() - this.clockIn.getTime();
  return parseFloat((diffMs / (1000 * 60 * 60)).toFixed(2));
});

// ─── Pre-save: normalise date to midnight UTC ─────────────────────────────────
attendanceSchema.pre('save', function (next) {
  if (this.date) {
    const d = new Date(this.date);
    d.setUTCHours(0, 0, 0, 0);
    this.date = d;
  }

  // Auto-detect late arrival (after 09:30 AM)
  if (this.clockIn && this.status === 'present') {
    const clockInHour = new Date(this.clockIn).getUTCHours();
    const clockInMin = new Date(this.clockIn).getUTCMinutes();
    if (clockInHour > 9 || (clockInHour === 9 && clockInMin > 30)) {
      this.status = 'late';
    }
  }

  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
