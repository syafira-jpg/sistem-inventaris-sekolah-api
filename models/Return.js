const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema(
  {
    loan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Loan',
      required: true
    },
    returnedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    returnDate: { type: Date, default: Date.now },
    condition: {
      type: String,
      enum: ['good', 'minor_damage', 'major_damage'],
      default: 'good'
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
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

module.exports = mongoose.model('Return', returnSchema);