const mongoose = require('mongoose');

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  relationship: { type: String, trim: true },
  phone: { type: String, trim: true },
}, { _id: false });

const bankInfoSchema = new mongoose.Schema({
  bankName: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  routingNumber: { type: String, trim: true },
  accountType: { type: String, enum: ['checking', 'savings'], default: 'checking' },
}, { _id: false });

const employeeSchema = new mongoose.Schema(
  {
    // Auto-generated employee identifier (e.g., EMP-2026-0001)
    employeeCode: {
      type: String,
      unique: true,
      trim: true,
    },
    // Reference to auth User
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
      default: null,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: [
        'Engineering',
        'Human Resources',
        'Finance',
        'Marketing',
        'Sales',
        'Operations',
        'Legal',
        'Design',
        'Product',
        'Executive',
      ],
    },
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'intern'],
      default: 'full-time',
    },
    employmentStatus: {
      type: String,
      enum: ['active', 'on-leave', 'terminated', 'suspended'],
      default: 'active',
    },
    hireDate: {
      type: Date,
      required: [true, 'Hire date is required'],
    },
    terminationDate: {
      type: Date,
      default: null,
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [0, 'Salary cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
      uppercase: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    address: {
      street: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'prefer-not-to-say'],
    },
    nationality: {
      type: String,
      trim: true,
    },
    emergencyContact: emergencyContactSchema,
    bankInfo: bankInfoSchema,
    // Remaining paid leave days
    leaveBalance: {
      annual: { type: Number, default: 20 },
      sick: { type: Number, default: 10 },
      casual: { type: Number, default: 5 },
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Virtuals ─────────────────────────────────────────────────────────────────
employeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

employeeSchema.virtual('yearsOfService').get(function () {
  if (!this.hireDate) return 0;
  const diff = Date.now() - this.hireDate.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
});

// ─── Indexes ──────────────────────────────────────────────────────────────────
employeeSchema.index({ department: 1 });
employeeSchema.index({ employmentStatus: 1 });
employeeSchema.index({ isDeleted: 1 });
employeeSchema.index({ firstName: 'text', lastName: 'text', jobTitle: 'text' });

// ─── Auto-generate employee code ──────────────────────────────────────────────
employeeSchema.pre('save', async function (next) {
  if (!this.isNew || this.employeeCode) return next();
  const year = new Date().getFullYear();
  const count = await mongoose.model('Employee').countDocuments();
  this.employeeCode = `EMP-${year}-${String(count + 1).padStart(4, '0')}`;
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
