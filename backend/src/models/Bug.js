const mongoose = require('mongoose');

const bugSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    stepsToReproduce: { type: String, default: '' },
    severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'], default: 'Open' },
    module: { type: String, trim: true, default: 'General' },
    environment: { type: String, default: '' },
    relatedTestCase: { type: mongoose.Schema.Types.ObjectId, ref: 'TestCase', default: null },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    screenshotUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bug', bugSchema);
