const router = require('express').Router();
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const User = require('../models/User');

router.put(
  '/settings',
  auth,
  asyncHandler(async (req, res) => {
    const { botName, theme, category } = req.body;
    const set = {};

    if (botName !== undefined) {
      const name = String(botName).trim();
      if (!name || name.length > 30) throw httpError(400, 'Chatbot name must be 1-30 characters');
      set['settings.botName'] = name;
    }
    if (theme !== undefined) {
      if (!['light', 'dark'].includes(theme)) throw httpError(400, 'Invalid theme');
      set['settings.theme'] = theme;
    }
    if (category !== undefined) {
      if (!['casual', 'professional', 'creative'].includes(category)) throw httpError(400, 'Invalid category');
      set['settings.category'] = category;
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: set }, { new: true });
    res.json({ user: user.toSafe() });
  })
);

module.exports = router;