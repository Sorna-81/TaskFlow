const Task = require('../models/Task')

async function stats(req, res) {
  const userId = req.user.id
  const startOfToday = new Date()
  startOfToday.setUTCHours(0, 0, 0, 0)

  const [total, pending, inProgress, completed, overdue, recentTasks, upcomingTasks] = await Promise.all([
    Task.countDocuments({ user: userId }),
    Task.countDocuments({ user: userId, status: 'Pending' }),
    Task.countDocuments({ user: userId, status: 'In Progress' }),
    Task.countDocuments({ user: userId, status: 'Completed' }),
    Task.countDocuments({ user: userId, status: { $ne: 'Completed' }, dueDate: { $lt: startOfToday } }),
    Task.find({ user: userId }).sort({ createdAt: -1 }).limit(5).lean(),
    Task.find({ user: userId, status: { $ne: 'Completed' }, dueDate: { $gte: startOfToday } })
      .sort({ dueDate: 1 }).limit(5).lean(),
  ])
  return res.json({
    stats: {
      total, pending, inProgress, completed, overdue,
      completionRate: total ? Math.round((completed / total) * 100) : 0,
    },
    recentTasks,
    upcomingTasks,
  })
}

module.exports = { stats }
