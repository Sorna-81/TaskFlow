const priorities = ['Low', 'Medium', 'High']
const statuses = ['Pending', 'In Progress', 'Completed']

function parseDueDate(value) {
  if (typeof value !== 'string') return null

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00.000Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value ? date : null
  }

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    const date = new Date(value)
    return !Number.isNaN(date.getTime()) && date.toISOString() === value ? date : null
  }

  return null
}

function validateCredentials(body, registering = false) {
  const errors = {}
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (registering && (name.length < 2 || name.length > 60)) errors.name = 'Name must be between 2 and 60 characters.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) errors.email = 'Enter a valid email address.'
  if (password.length < 8 || password.length > 128) errors.password = 'Password must be between 8 and 128 characters.'

  return { errors, value: { name, email, password } }
}

function validateTask(body, partial = false) {
  const errors = {}
  const value = {}
  const allowed = ['title', 'description', 'priority', 'status', 'dueDate']

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'A task object is required.' }, value }
  }
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    errors.body = 'Task contains unsupported fields.'
  }
  if (partial && !allowed.some((key) => Object.prototype.hasOwnProperty.call(body, key))) {
    errors.body = 'Provide at least one task field to update.'
  }

  if (!partial || Object.prototype.hasOwnProperty.call(body, 'title')) {
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title || title.length > 120) errors.title = 'Title is required and must be 120 characters or fewer.'
    else value.title = title
  }
  if (!partial || Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (body.description !== undefined && typeof body.description !== 'string') errors.description = 'Description must be text.'
    else {
      const description = typeof body.description === 'string' ? body.description.trim() : ''
      if (description.length > 2000) errors.description = 'Description must be 2,000 characters or fewer.'
      else value.description = description
    }
  }
  if (!partial || Object.prototype.hasOwnProperty.call(body, 'priority')) {
    const priority = body.priority === undefined ? 'Medium' : body.priority
    if (!priorities.includes(priority)) errors.priority = 'Choose Low, Medium, or High priority.'
    else value.priority = priority
  }
  if (!partial || Object.prototype.hasOwnProperty.call(body, 'status')) {
    const status = body.status === undefined ? 'Pending' : body.status
    if (!statuses.includes(status)) errors.status = 'Choose Pending, In Progress, or Completed status.'
    else value.status = status
  }
  if (!partial || Object.prototype.hasOwnProperty.call(body, 'dueDate')) {
    const dueDate = parseDueDate(body.dueDate)
    if (!dueDate) errors.dueDate = 'Enter a valid due date.'
    else value.dueDate = dueDate
  }

  return { errors, value }
}

module.exports = { validateCredentials, validateTask, priorities, statuses }
