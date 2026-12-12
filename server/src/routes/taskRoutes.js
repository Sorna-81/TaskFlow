const express = require('express')
const controller = require('../controllers/taskController')
const { requireAuth, requireSameOrigin } = require('../middleware/auth')

const router = express.Router()
router.use(requireAuth)
router.get('/', controller.list)
router.post('/', requireSameOrigin, controller.create)
router.get('/:id', controller.getOne)
router.patch('/:id', requireSameOrigin, controller.update)
router.delete('/:id', requireSameOrigin, controller.remove)

module.exports = router
