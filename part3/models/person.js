const mongoose = require('mongoose')
const { isValidPhoneNumber } = require('../utils/validation')

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3,
    unique: true,
    trim: true,
  },
  number: {
    type: String,
    required: true,
    validate: {
      validator: isValidPhoneNumber,
      message: (props) => `${props.value} is not a valid phone number!`,
    },
  },
})

personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  },
})

module.exports = mongoose.model('Person', personSchema)
