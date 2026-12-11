const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },

    created_by: { type: String, default: 'system' },
    updated_by: { type: String, default: 'system' },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
    archived: { type: Boolean, default: false }
  },
  { timestamps: false }
);

module.exports = mongoose.model('Category', categorySchema);