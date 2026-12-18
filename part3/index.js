const mongoose = require('mongoose')
const app = require('./app')
const config = require('./utils/config')

if (config.MONGODB_URI) {
  mongoose.set('strictQuery', false)
  mongoose
    .connect(config.MONGODB_URI)
    .then(() => console.log('connected to MongoDB'))
    .catch((error) => console.error('error connecting to MongoDB:', error.message))
} else {
  console.warn('MONGODB_URI is not set: copy .env.example to .env and fill it in.')
  console.warn('The frontend placeholder is served, but /api and /info return 503.')
}

app.listen(config.PORT, () => {
  console.log(`Server running on port ${config.PORT}`)
})
