const Task = require('../models/Task')

function buildTaskFilter(query) {
  const filter = { user: query.userId }
  if (query.status) filter.status = query.status
  if (query.priority) filter.priority = query.priority
  if (query.search) filter.title = { $regex: escapeRegex(query.search), $options: 'i' }
  if (query.overdue === 'true') {
    const startOfToday = new Date()
    startOfToday.setUTCHours(0, 0, 0, 0)
    filter.dueDate = { $lt: startOfToday }
    if (filter.status) filter.$and = [{ status: { $ne: 'Completed' } }]
    else filter.status = { $ne: 'Completed' }
  }
  return filter
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

async function listTasks(userId, query) {
  const sort = query.sort === 'dueDate-desc' ? { dueDate: -1 } : { dueDate: 1 }
  return Task.find(buildTaskFilter({ ...query, userId })).sort(sort).lean()
}

module.exports = { buildTaskFilter, escapeRegex, listTasks }
