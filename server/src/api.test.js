const test = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcryptjs')
const { createHash } = require('node:crypto')
const app = require('./app')
const User = require('./models/User')
const Task = require('./models/Task')

const userId = '64b000000000000000000001'
const otherUserId = '64b000000000000000000002'
const foreignTaskId = '64b000000000000000000099'

function matches(task, filter) {
  return Object.entries(filter).every(([key, condition]) => {
    if (key === '$and') return condition.every((part) => matches(task, part))
    const actual = task[key]
    if (condition && typeof condition === 'object' && !(condition instanceof Date) && !(condition instanceof RegExp)) {
      if (condition.$ne !== undefined && actual === condition.$ne) return false
      if (condition.$lt && !(actual < condition.$lt)) return false
      if (condition.$gte && !(actual >= condition.$gte)) return false
      if (condition.$regex) return new RegExp(condition.$regex, condition.$options).test(actual)
      return true
    }
    return String(actual) === String(condition)
  })
}

function taskQuery(records, filter) {
  let sortBy = null
  let limit = Infinity
  return {
    sort(value) { sortBy = value; return this },
    limit(value) { limit = value; return this },
    lean() {
      let found = records.filter((task) => matches(task, filter)).map((task) => ({ ...task }))
      if (sortBy) {
        const [key, direction] = Object.entries(sortBy)[0]
        found.sort((a, b) => (a[key] - b[key]) * direction)
      }
      return Promise.resolve(found.slice(0, limit))
    },
  }
}

test('HTTP API covers auth, protected task CRUD, filters, ownership, and dashboard statistics', async (t) => {
  process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
  const password = `${'a'.repeat(72)}-correct-suffix`
  const passwordHash = await bcrypt.hash(password, 4)
  const account = { _id: userId, id: userId, name: 'Sam Lee', email: 'sam@example.com', passwordHash, passwordHashVersion: 0, tokenVersion: 0, createdAt: new Date('2026-01-01') }
  const records = [{
    _id: foreignTaskId,
    user: otherUserId,
    title: 'Private task from another account',
    description: '',
    priority: 'High',
    status: 'Pending',
    dueDate: new Date('2020-01-01'),
    createdAt: new Date('2026-01-01'),
  }]
  let nextId = 10

  t.mock.method(User, 'exists', async () => null)
  t.mock.method(User, 'create', async (values) => ({
    ...Object.assign(account, values),
    ...values,
    _id: userId,
    createdAt: new Date('2026-01-01'),
  }))
  t.mock.method(User, 'findOne', () => ({ select: async () => account }))
  t.mock.method(User, 'findById', () => ({ select: async () => account }))
  t.mock.method(User, 'updateOne', async (_filter, update) => {
    if (update.$set) Object.assign(account, update.$set)
    if (update.$inc) {
      for (const [field, amount] of Object.entries(update.$inc)) {
        account[field] = (account[field] || 0) + amount
      }
    }
    return { matchedCount: 1, modifiedCount: 1 }
  })
  t.mock.method(Task, 'find', (filter) => taskQuery(records, filter))
  t.mock.method(Task, 'countDocuments', async (filter) => records.filter((task) => matches(task, filter)).length)
  t.mock.method(Task, 'create', async (values) => {
    const task = { ...values, _id: `64b0000000000000000000${String(nextId++).padStart(2, '0')}`, createdAt: new Date() }
    records.push(task)
    return task
  })
  t.mock.method(Task, 'findOne', (filter) => ({
    lean: async () => records.find((task) => matches(task, filter)) || null,
  }))
  t.mock.method(Task, 'findOneAndUpdate', async (filter, update) => {
    const task = records.find((item) => matches(item, filter))
    if (!task) return null
    Object.assign(task, update.$set)
    return task
  })
  t.mock.method(Task, 'findOneAndDelete', async (filter) => {
    const index = records.findIndex((task) => matches(task, filter))
    return index < 0 ? null : records.splice(index, 1)[0]
  })

  const server = app.listen(0)
  t.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}`
  const request = (path, options = {}) => fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { ...(options.body ? { 'content-type': 'application/json' } : {}), ...options.headers },
  })

  const unauthenticated = await request('/api/tasks')
  assert.equal(unauthenticated.status, 401)
  const unauthenticatedLogout = await request('/api/auth/logout', { method: 'POST' })
  assert.equal(unauthenticatedLogout.status, 401)
  const health = await request('/api/health')
  assert.deepEqual(await health.json(), { status: 'ok' })

  const invalidRegistration = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'S', email: 'invalid', password: 'short' }),
  })
  assert.equal(invalidRegistration.status, 400)

  const registration = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Sam Lee', email: 'SAM@example.com', password }),
  })
  assert.equal(registration.status, 201)
  assert.match(registration.headers.get('set-cookie'), /HttpOnly/i)
  const registeredUser = User.create.mock.calls[0].arguments[0]
  assert.equal(registeredUser.passwordHashVersion, 1)
  assert.equal(await bcrypt.compare(
    createHash('sha256').update(password, 'utf8').digest('hex'),
    registeredUser.passwordHash,
  ), true)
  const cookie = registration.headers.get('set-cookie').split(';')[0]

  const profile = await request('/api/auth/me', { headers: { cookie } })
  assert.equal(profile.status, 200)
  assert.deepEqual(Object.keys((await profile.json()).user).sort(), ['createdAt', 'email', 'id', 'name'])

  const invalidLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'sam@example.com', password: `${'a'.repeat(72)}-different-suffix` }),
  })
  assert.equal(invalidLogin.status, 401)
  const login = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'sam@example.com', password }),
  })
  assert.equal(login.status, 200)

  account.passwordHash = await bcrypt.hash(password, 4)
  account.passwordHashVersion = 0
  const legacyLogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'sam@example.com', password }),
  })
  assert.equal(legacyLogin.status, 200)
  assert.equal(account.passwordHashVersion, 1)
  assert.equal(await bcrypt.compare(
    createHash('sha256').update(password, 'utf8').digest('hex'),
    account.passwordHash,
  ), true)

  const createTask = async (title, dueDate) => request('/api/tasks', {
    method: 'POST',
    headers: { cookie },
    body: JSON.stringify({ title, dueDate, priority: 'High', status: 'Pending' }),
  })
  const firstResponse = await createTask('Plan Q1 deliverable', '2027-01-15T00:00:00.000Z')
  assert.equal(firstResponse.status, 201)
  const firstTask = (await firstResponse.json()).task
  assert.equal(firstTask.user, userId)

  const oldResponse = await createTask('Old follow-up', '2020-02-01T00:00:00.000Z')
  assert.equal(oldResponse.status, 201)
  const oldTask = (await oldResponse.json()).task

  const updated = await request(`/api/tasks/${firstTask._id}`, {
    method: 'PATCH',
    headers: { cookie },
    body: JSON.stringify({ status: 'In Progress' }),
  })
  assert.equal(updated.status, 200)
  assert.equal((await updated.json()).task.status, 'In Progress')

  const filtered = await request('/api/tasks?search=Plan&priority=High&status=In%20Progress', { headers: { cookie } })
  assert.equal(filtered.status, 200)
  assert.deepEqual((await filtered.json()).tasks.map((task) => task._id), [firstTask._id])
  const overdue = await request('/api/tasks?overdue=true', { headers: { cookie } })
  assert.deepEqual((await overdue.json()).tasks.map((task) => task._id), [oldTask._id])
  const overdueByStatus = await request('/api/tasks?overdue=true&status=In%20Progress', { headers: { cookie } })
  assert.deepEqual((await overdueByStatus.json()).tasks, [])

  const foreignTask = await request(`/api/tasks/${foreignTaskId}`, { headers: { cookie } })
  assert.equal(foreignTask.status, 404)
  const ownedTasks = await request('/api/tasks', { headers: { cookie } })
  assert.equal((await ownedTasks.json()).tasks.length, 2)

  const dashboard = await request('/api/dashboard/stats', { headers: { cookie } })
  assert.equal(dashboard.status, 200)
  const dashboardData = await dashboard.json()
  assert.deepEqual(dashboardData.stats, {
    total: 2, pending: 1, inProgress: 1, completed: 0, overdue: 1, completionRate: 0,
  })
  assert.equal(dashboardData.recentTasks.length, 2)
  assert.equal(dashboardData.upcomingTasks.length, 1)

  const deleted = await request(`/api/tasks/${oldTask._id}`, { method: 'DELETE', headers: { cookie } })
  assert.equal(deleted.status, 200)
  const missing = await request(`/api/tasks/${oldTask._id}`, { headers: { cookie } })
  assert.equal(missing.status, 404)

  const logout = await request('/api/auth/logout', { method: 'POST', headers: { cookie } })
  assert.equal(logout.status, 200)
  assert.equal(account.tokenVersion, 1)
  const revokedSession = await request('/api/tasks', { headers: { cookie } })
  assert.equal(revokedSession.status, 401)

  const relogin = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'sam@example.com', password }),
  })
  assert.equal(relogin.status, 200)
  const renewedCookie = relogin.headers.get('set-cookie').split(';')[0]
  const renewedSession = await request('/api/auth/me', { headers: { cookie: renewedCookie } })
  assert.equal(renewedSession.status, 200)
})
