const test = require('node:test')
const assert = require('node:assert/strict')
const { validateCredentials, validateTask } = require('./index')
const { buildTaskFilter, escapeRegex } = require('../services/taskService')

test('credentials are normalized and weak passwords rejected', () => {
  const valid = validateCredentials({ name: '  Sam Lee ', email: 'SAM@EXAMPLE.COM', password: 'strongpass1' }, true)
  assert.deepEqual(valid.errors, {})
  assert.equal(valid.value.email, 'sam@example.com')
  assert.equal(valid.value.name, 'Sam Lee')

  const invalid = validateCredentials({ email: 'bad', password: 'short' })
  assert.ok(invalid.errors.email)
  assert.ok(invalid.errors.password)
})

test('task validation rejects invalid fields and accepts partial updates', () => {
  const created = validateTask({ title: '  Ship feature ', dueDate: '2027-01-05', priority: 'High' })
  assert.deepEqual(created.errors, {})
  assert.equal(created.value.title, 'Ship feature')
  assert.equal(created.value.status, 'Pending')

  assert.ok(validateTask({ title: '' }).errors.title)
  assert.ok(validateTask({ status: 'Doing' }, true).errors.status)
  assert.deepEqual(validateTask({ status: 'Completed' }, true).value, { status: 'Completed' })
})

test('due dates accept strict calendar dates and frontend UTC timestamps only', () => {
  const dateOnly = validateTask({ title: 'Leap day', dueDate: '2024-02-29' })
  assert.deepEqual(dateOnly.errors, {})
  assert.equal(dateOnly.value.dueDate.toISOString(), '2024-02-29T00:00:00.000Z')

  const dateTime = validateTask({ title: 'Deadline', dueDate: '2027-01-05T12:30:45.123Z' })
  assert.deepEqual(dateTime.errors, {})
  assert.equal(dateTime.value.dueDate.toISOString(), '2027-01-05T12:30:45.123Z')

  for (const dueDate of [
    '2027-02-30',
    '2027-13-01',
    '2027-1-05',
    '2027-01-05T25:00:00.000Z',
    '2027-01-05T12:30:45Z',
    'January 5, 2027',
  ]) {
    assert.ok(validateTask({ title: 'Invalid date', dueDate }).errors.dueDate, dueDate)
  }
})

test('task filters are user scoped, search is literal, and overdue excludes completion', () => {
  const filter = buildTaskFilter({ userId: 'owner-1', search: 'plan (Q1)', priority: 'High', overdue: 'true' })
  assert.equal(filter.user, 'owner-1')
  assert.equal(filter.priority, 'High')
  assert.deepEqual(filter.status, { $ne: 'Completed' })
  assert.equal(filter.title.$regex, escapeRegex('plan (Q1)'))
  assert.ok(filter.dueDate.$lt instanceof Date)
})
