const express = require('express')
const { rateLimit } = require('express-rate-limit')
const controller = require('../controllers/authController')
const { requireAuth, requireSameOrigin } = require('../middleware/auth')

const router = express.Router()
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' },
})

router.post('/register', requireSameOrigin, authLimiter, controller.register)
router.post('/login', requireSameOrigin, authLimiter, controller.login)
router.post('/logout', requireAuth, requireSameOrigin, controller.logout)
router.get('/me', requireAuth, controller.me)

module.exports = router
