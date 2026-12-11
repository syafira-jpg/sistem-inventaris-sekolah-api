const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true
    },
    itemSnapshot: {
      name: { type: String, required: true },
      categoryName: { type: String, required: true }
    },
    quantity: { type: Number, required: true, min: 1 },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'borrowed', 'returned', 'rejected', 'overdue'],
      default: 'pending'
    },
    notes: { type: String, default: '' },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    verifiedAt: { type: Date, default: null },

    created_by: { type: String, default: 'system' },
    updated_by: { type: String, default: 'system' },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
    archived: { type: Boolean, default: false }
  },
  { timestamps: false }
);

module.exports = mongoose.model('Loan', loanSchema);