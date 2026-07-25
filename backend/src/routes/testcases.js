const express = require('express');
const TestCase = require('../models/TestCase');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/testcases?status=Pass&priority=High&module=Login&search=text
router.get('/', async (req, res) => {
  try {
    const { status, priority, module, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (module) filter.module = module;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const testCases = await TestCase.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(testCases);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch test cases', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const tc = await TestCase.findById(req.params.id).populate('createdBy', 'name email');
    if (!tc) return res.status(404).json({ message: 'Test case not found' });
    res.json(tc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch test case', error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, module, preconditions, steps, expectedResult, priority, status } = req.body;
    if (!title || !steps || !expectedResult) {
      return res.status(400).json({ message: 'Title, steps and expectedResult are required' });
    }
    const tc = await TestCase.create({
      title, module, preconditions, steps, expectedResult, priority, status,
      createdBy: req.user.id
    });
    res.status(201).json(tc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create test case', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const update = { ...req.body };
    if (update.status && update.status !== 'Not Run') {
      update.lastRunAt = new Date();
    }
    const tc = await TestCase.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!tc) return res.status(404).json({ message: 'Test case not found' });
    res.json(tc);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update test case', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const tc = await TestCase.findByIdAndDelete(req.params.id);
    if (!tc) return res.status(404).json({ message: 'Test case not found' });
    res.json({ message: 'Test case deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete test case', error: err.message });
  }
});

module.exports = router;
