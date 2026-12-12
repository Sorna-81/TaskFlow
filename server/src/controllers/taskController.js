const mongoose = require('mongoose')
const Task = require('../models/Task')
const { validateTask, priorities, statuses } = require('../validators')
const taskService = require('../services/taskService')

function validId(id) {
  return mongoose.isValidObjectId(id)
}

async function list(req, res) {
  if (req.query.priority && !priorities.includes(req.query.priority)) {
    return res.status(400).json({ message: 'Choose Low, Medium, or High priority.' })
  }
  if (req.query.status && !statuses.includes(req.query.status)) {
    return res.status(400).json({ message: 'Choose a valid task status.' })
  }
  if (req.query.overdue && !['true', 'false'].includes(req.query.overdue)) {
    return res.status(400).json({ message: 'Overdue filter must be true or false.' })
  }
  const tasks = await taskService.listTasks(req.user.id, req.query)
  return res.json({ tasks })
}

async function create(req, res) {
  const { errors, value } = validateTask(req.body)
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the task details.', errors })
  const task = await Task.create({ ...value, user: req.user.id })
  return res.status(201).json({ task })
}

async function getOne(req, res) {
  if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found.' })
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id }).lean()
  if (!task) return res.status(404).json({ message: 'Task not found.' })
  return res.json({ task })
}

async function update(req, res) {
  if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found.' })
  const { errors, value } = validateTask(req.body, true)
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Please check the task details.', errors })
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: value },
    { returnDocument: 'after', runValidators: true },
  )
  if (!task) return res.status(404).json({ message: 'Task not found.' })
  return res.json({ task })
}

async function remove(req, res) {
  if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found.' })
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id })
  if (!task) return res.status(404).json({ message: 'Task not found.' })
  return res.json({ message: 'Task deleted successfully.' })
}

module.exports = { list, create, getOne, update, remove }
