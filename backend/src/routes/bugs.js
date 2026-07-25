const express = require('express');
const Bug = require('../models/Bug');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/bugs?status=Open&severity=Critical&priority=High&module=Login&search=text
router.get('/', async (req, res) => {
  try {
    const { status, severity, priority, module, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (priority) filter.priority = priority;
    if (module) filter.module = module;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const bugs = await Bug.find(filter)
      .populate('reportedBy', 'name email')
      .populate('relatedTestCase', 'title')
      .sort({ createdAt: -1 });
    res.json(bugs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bugs', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate('reportedBy', 'name email')
      .populate('relatedTestCase', 'title');
    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    res.json(bug);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bug', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    const bug = await Bug.create({ ...req.body, reportedBy: req.user.id });
    res.status(201).json(bug);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create bug', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const bug = await Bug.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    res.json(bug);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update bug', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const bug = await Bug.findByIdAndDelete(req.params.id);
    if (!bug) return res.status(404).json({ message: 'Bug not found' });
    res.json({ message: 'Bug deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete bug', error: err.message });
  }
});

module.exports = router;
