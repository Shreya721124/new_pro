const mongoose = require('mongoose');

const deductionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
}, { _id: false });

const allowanceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
}, { _id: false });

const payrollSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Employee reference is required'],
    },
    // Pay period
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: 2000,
    },
    // Earnings
    baseSalary: {
      type: Number,
      required: [true, 'Base salary is required'],
      min: 0,
    },
    allowances: [allowanceSchema],
    overtimePay: {
      type: Number,
      default: 0,
      min: 0,
    },
    bonus: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Deductions
    deductions: [deductionSchema],
    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Computed — set by pre-save hook
    grossPay: {
      type: Number,
      default: 0,
    },
    totalDeductions: {
      type: Number,
      default: 0,
    },
    netPay: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    // Attendance-based metrics for the pay period
    workingDays: {
      type: Number,
      default: 22,
    },
    presentDays: {
      type: Number,
      default: 0,
    },
    leaveDaysTaken: {
      type: Number,
      default: 0,
    },
    overtimeHours: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'approved', 'paid'],
      default: 'draft',
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// ─── Compound index: one payroll record per employee per month/year ────────────
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });
payrollSchema.index({ status: 1 });
payrollSchema.index({ year: -1, month: -1 });

// ─── Pre-save: compute gross, deductions, net ─────────────────────────────────
payrollSchema.pre('save', function (next) {
  const totalAllowances = (this.allowances || []).reduce((sum, a) => sum + a.amount, 0);
  this.grossPay = this.baseSalary + totalAllowances + this.overtimePay + this.bonus;

  const totalDeductionItems = (this.deductions || []).reduce((sum, d) => sum + d.amount, 0);
  this.totalDeductions = totalDeductionItems + this.taxAmount;

  this.netPay = Math.max(0, this.grossPay - this.totalDeductions);
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
