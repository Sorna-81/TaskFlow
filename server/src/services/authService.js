const bcrypt = require('bcryptjs')
const { createHash } = require('node:crypto')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
})

function hashPassword(password) {
  return createHash('sha256').update(password, 'utf8').digest('hex')
}

async function register({ name, email, password }) {
  const exists = await User.exists({ email })
  if (exists) {
    const error = new Error('An account with this email already exists.')
    error.status = 409
    throw error
  }
  const passwordHash = await bcrypt.hash(hashPassword(password), 12)
  const user = await User.create({ name, email, passwordHash, passwordHashVersion: 1 })
  return sessionUser(user)
}

async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash')
  const passwordHashVersion = user?.passwordHashVersion || 0
  const passwordToCompare = passwordHashVersion === 1 ? hashPassword(password) : password
  const passwordMatches = user ? await bcrypt.compare(passwordToCompare, user.passwordHash) : false
  if (!user || !passwordMatches) {
    const error = new Error('Email or password is incorrect.')
    error.status = 401
    throw error
  }
  if (passwordHashVersion === 0) {
    const upgradedHash = await bcrypt.hash(hashPassword(password), 12)
    await User.updateOne(
      {
        _id: user._id,
        $or: [
          { passwordHashVersion: 0 },
          { passwordHashVersion: { $exists: false } },
        ],
      },
      { $set: { passwordHash: upgradedHash, passwordHashVersion: 1 } },
    )
  }
  return sessionUser(user)
}

async function revokeTokens(userId) {
  await User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } })
}

function createToken(userId, tokenVersion = 0) {
  return jwt.sign({ tokenVersion }, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: '7d',
    algorithm: 'HS256',
  })
}

function sessionUser(user) {
  return { user: publicUser(user), tokenVersion: user.tokenVersion || 0 }
}

function publicUser(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, createdAt: user.createdAt }
}

module.exports = { register, authenticate, revokeTokens, createToken, cookieOptions, publicUser }
