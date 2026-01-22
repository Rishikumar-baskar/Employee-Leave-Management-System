import mongoose from 'mongoose';

const leaveBalanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    casual: {
      type: Number,
      default: 12,
      min: 0,
    },
    sick: {
      type: Number,
      default: 10,
      min: 0,
    },
    earned: {
      type: Number,
      default: 15,
      min: 0,
    },
    year: {
      type: Number,
      required: true,
      default: () => new Date().getFullYear(),
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for employee and year
leaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

const LeaveBalance = mongoose.model('LeaveBalance', leaveBalanceSchema);

export default LeaveBalance;
