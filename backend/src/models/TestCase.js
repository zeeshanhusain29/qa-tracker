const mongoose = require('mongoose');

const testCaseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    module: { type: String, trim: true, default: 'General' },
    preconditions: { type: String, default: '' },
    steps: { type: String, required: true },
    expectedResult: { type: String, required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    status: { type: String, enum: ['Not Run', 'Pass', 'Fail', 'Blocked'], default: 'Not Run' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lastRunAt: { type: Date, default: null }
  },
  { timestamps: true }
);

module.exports = mongoose.model('TestCase', testCaseSchema);
