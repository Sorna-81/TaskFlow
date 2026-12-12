function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  console.error(error)
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Please check the submitted information.', errors: error.errors })
  }
  if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
  return res.status(500).json({ message: 'Something went wrong. Please try again.' })
}

module.exports = { notFound, errorHandler }
