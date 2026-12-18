const testingRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

// Only mounted when NODE_ENV=test (see app.js); handy for resetting the
// test database between end-to-end runs.
testingRouter.post('/reset', async (request, response) => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  response.status(204).end()
})

module.exports = testingRouter
