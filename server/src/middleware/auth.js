const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function requireAuth(req, res, next) {
  const token = req.cookies?.taskflow_token
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    const tokenVersion = payload.tokenVersion === undefined ? 0 : payload.tokenVersion
    if (!Number.isSafeInteger(tokenVersion) || tokenVersion < 0) {
      return res.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' })
    }
    const user = await User.findById(payload.sub).select('_id name email createdAt tokenVersion')
    if (!user) return res.status(401).json({ message: 'Your session is no longer valid. Please sign in again.' })
    if (tokenVersion !== (user.tokenVersion || 0)) {
      return res.status(401).json({ message: 'Your session has ended. Please sign in again.' })
    }
    req.user = user
    return next()
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
    }
    return next(error)
  }
}

function requireSameOrigin(req, res, next) {
  const origin = req.get('origin')
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({ message: 'Request origin is not allowed.' })
  }
  return next()
}

module.exports = { requireAuth, requireSameOrigin }
