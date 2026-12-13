const { validateCredentials } = require('../validators')
const authService = require('../services/authService')

function invalid(res, errors) {
  return res.status(400).json({ message: 'Please check the submitted information.', errors })
}

async function register(req, res, next) {
  const { errors, value } = validateCredentials(req.body, true)
  if (Object.keys(errors).length) return invalid(res, errors)
  try {
    const session = await authService.register(value)
    res.cookie('taskflow_token', authService.createToken(session.user.id, session.tokenVersion), authService.cookieOptions())
    return res.status(201).json({ user: session.user })
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message })
    return next(error)
  }
}

async function login(req, res, next) {
  const { errors, value } = validateCredentials(req.body)
  if (Object.keys(errors).length) return invalid(res, errors)
  try {
    const session = await authService.authenticate(value)
    res.cookie('taskflow_token', authService.createToken(session.user.id, session.tokenVersion), authService.cookieOptions())
    return res.json({ user: session.user })
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message })
    return next(error)
  }
}

async function logout(req, res, next) {
  try {
    await authService.revokeTokens(req.user.id)
    res.clearCookie('taskflow_token', { ...authService.cookieOptions(), maxAge: undefined })
    return res.json({ message: 'Signed out successfully.' })
  } catch (error) {
    return next(error)
  }
}

function me(req, res) {
  return res.json({ user: authService.publicUser(req.user) })
}

module.exports = { register, login, logout, me }
