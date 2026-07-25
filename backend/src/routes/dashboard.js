const express = require('express');
const TestCase = require('../models/TestCase');
const Bug = require('../models/Bug');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const [totalTestCases, tcByStatus, totalBugs, bugsByStatus, bugsBySeverity, recentBugs] = await Promise.all([
      TestCase.countDocuments(),
      TestCase.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bug.countDocuments(),
      Bug.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Bug.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Bug.find().sort({ createdAt: -1 }).limit(5).populate('reportedBy', 'name')
    ]);

    const tcStatusMap = { 'Not Run': 0, Pass: 0, Fail: 0, Blocked: 0 };
    tcByStatus.forEach(s => { tcStatusMap[s._id] = s.count; });

    const bugStatusMap = { Open: 0, 'In Progress': 0, Resolved: 0, Closed: 0, Reopened: 0 };
    bugsByStatus.forEach(s => { bugStatusMap[s._id] = s.count; });

    const bugSeverityMap = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    bugsBySeverity.forEach(s => { bugSeverityMap[s._id] = s.count; });

    const runTestCases = tcStatusMap.Pass + tcStatusMap.Fail + tcStatusMap.Blocked;
    const passRate = runTestCases > 0 ? Math.round((tcStatusMap.Pass / runTestCases) * 100) : 0;

    res.json({
      totalTestCases,
      testCasesByStatus: tcStatusMap,
      passRate,
      totalBugs,
      bugsByStatus: bugStatusMap,
      bugsBySeverity: bugSeverityMap,
      openBugs: bugStatusMap.Open + bugStatusMap['In Progress'] + bugStatusMap.Reopened,
      recentBugs
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: err.message });
  }
});

module.exports = router;
