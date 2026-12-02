const router = require('express').Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const Conversation = require('../models/Conversation');

router.use(auth, admin);

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const day = 86400000;
    const since7 = new Date(Date.now() - 7 * day);
    const since14 = new Date(Date.now() - 14 * day);

    const [totalUsers, totalConversations, activeUserIds, recentUsers, byCategory] = await Promise.all([
      User.countDocuments(),
      Conversation.countDocuments(),
      Conversation.distinct('user', { updatedAt: { $gte: since7 } }),
      User.find().sort({ createdAt: -1 }).limit(8).select('name email role createdAt').lean(),
      Conversation.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

    const [msg] = await Conversation.aggregate([
      { $unwind: '$messages' },
      {
        $group: {
          _id: null,
          totalMessages: { $sum: 1 },
          aiMessages: { $sum: { $cond: [{ $eq: ['$messages.role', 'assistant'] }, 1, 0] } },
          avgLatencyMs: { $avg: '$messages.latencyMs' },
          positive: { $sum: { $cond: [{ $eq: ['$messages.rating', 1] }, 1, 0] } },
          negative: { $sum: { $cond: [{ $eq: ['$messages.rating', -1] }, 1, 0] } },
        },
      },
    ]);

    const perDay = await Conversation.aggregate([
      { $unwind: '$messages' },
      { $match: { 'messages.createdAt': { $gte: since14 } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$messages.createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);

    const m = msg || {};
    res.json({
      totalUsers,
      totalConversations,
      activeUsers7d: activeUserIds.length,
      totalMessages: m.totalMessages || 0,
      aiMessages: m.aiMessages || 0,
      avgLatencyMs: Math.round(m.avgLatencyMs || 0),
      positive: m.positive || 0,
      negative: m.negative || 0,
      byCategory: byCategory.map((c) => ({ category: c._id, count: c.count })),
      messagesPerDay: perDay.map((d) => ({ date: d._id, count: d.count })),
      recentUsers,
    });
  })
);

module.exports = router;