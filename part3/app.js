const path = require('path')
const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const mongoose = require('mongoose')
const Person = require('./models/person')
const { validatePersonInput } = require('./utils/validation')

const app = express()

app.use(cors()) // 3.9: allow the separately served frontend to call the API
app.use(express.json())
app.use(express.static(path.join(__dirname, 'dist'))) // 3.11: production frontend build

// 3.7-3.8: request logging, including the POST body
morgan.token('body', (request) => JSON.stringify(request.body))
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

// Without a database connection the API cannot answer; fail fast with 503
// instead of letting Mongoose buffer requests until they time out.
const requireDatabase = (request, response, next) => {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({ error: 'database not connected' })
  }
  next()
}
app.use('/api', requireDatabase)
app.use('/info', requireDatabase)

// 3.1 / 3.13: all persons, from MongoDB
app.get('/api/persons', async (request, response, next) => {
  try {
    const persons = await Person.find({})
    response.json(persons)
  } catch (error) {
    next(error)
  }
})

// 3.2 / 3.18: info page, count from MongoDB
app.get('/info', async (request, response, next) => {
  try {
    const count = await Person.countDocuments({})
    response.send(
      `<p>Phonebook has info for ${count} people</p><p>${new Date()}</p>`
    )
  } catch (error) {
    next(error)
  }
})

// 3.3 / 3.18: single person
app.get('/api/persons/:id', async (request, response, next) => {
  try {
    const person = await Person.findById(request.params.id)
    if (person) {
      response.json(person)
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// 3.5-3.6 / 3.14 / 3.19-3.20: add a person, with validation
app.post('/api/persons', async (request, response, next) => {
  const validationError = validatePersonInput(request.body)
  if (validationError) {
    return response.status(400).json({ error: validationError })
  }
  try {
    const person = new Person({
      name: request.body.name.trim(),
      number: request.body.number,
    })
    const savedPerson = await person.save()
    response.status(201).json(savedPerson)
  } catch (error) {
    next(error)
  }
})

// 3.17: update a person's number (runs the schema validators too)
app.put('/api/persons/:id', async (request, response, next) => {
  const validationError = validatePersonInput(request.body)
  if (validationError) {
    return response.status(400).json({ error: validationError })
  }
  try {
    const updatedPerson = await Person.findByIdAndUpdate(
      request.params.id,
      { name: request.body.name.trim(), number: request.body.number },
      { new: true, runValidators: true, context: 'query' }
    )
    if (updatedPerson) {
      response.json(updatedPerson)
    } else {
      response.status(404).end()
    }
  } catch (error) {
    next(error)
  }
})

// 3.4 / 3.15: delete a person
app.delete('/api/persons/:id', async (request, response, next) => {
  try {
    await Person.findByIdAndDelete(request.params.id)
    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}
app.use(unknownEndpoint)

// 3.16 / 3.19: centralised error handling
const errorHandler = (error, request, response, next) => {
  console.error(error.message)
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  } else if (
    error.name === 'MongoServerError' &&
    error.message.includes('E11000 duplicate key error')
  ) {
    return response.status(400).json({ error: 'name must be unique' })
  } else if (error instanceof SyntaxError && error.status === 400) {
    return response.status(400).json({ error: 'malformatted JSON' })
  }
  next(error)
}
app.use(errorHandler)

module.exports = app
