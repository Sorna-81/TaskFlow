const { validateCredentials } = require('../validators')
const authService = require('../services/authService')

function invalid(res, errors) {
  return res.status(400).json({ message: 'Please check the submitted information.', errors })
}

async function register(req, res, next) {
  const { errors, value } = validateCredentials(req.body, true)
  if (Object.keys(errors).length) return invalid(res, errors)
  try {
    const user = await authService.register(value)
    res.cookie('taskflow_token', authService.createToken(user.id), authService.cookieOptions())
    return res.status(201).json({ user })
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message })
    return next(error)
  }
}

async function login(req, res, next) {
  const { errors, value } = validateCredentials(req.body)
  if (Object.keys(errors).length) return invalid(res, errors)
  try {
    const user = await authService.authenticate(value)
    res.cookie('taskflow_token', authService.createToken(user.id), authService.cookieOptions())
    return res.json({ user })
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message })
    return next(error)
  }
}

function logout(req, res) {
  res.clearCookie('taskflow_token', { ...authService.cookieOptions(), maxAge: undefined })
  return res.json({ message: 'Signed out successfully.' })
}

function me(req, res) {
  return res.json({ user: authService.publicUser(req.user) })
}

module.exports = { register, login, logout, me }
