const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
})

async function register({ name, email, password }) {
  const exists = await User.exists({ email })
  if (exists) {
    const error = new Error('An account with this email already exists.')
    error.status = 409
    throw error
  }
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name, email, passwordHash })
  return publicUser(user)
}

async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash')
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false
  if (!user || !passwordMatches) {
    const error = new Error('Email or password is incorrect.')
    error.status = 401
    throw error
  }
  return publicUser(user)
}

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: '7d',
    algorithm: 'HS256',
  })
}

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, createdAt: user.createdAt }
}

module.exports = { register, authenticate, createToken, cookieOptions, publicUser }
