// Exercise 3.12: command-line access to the phonebook database.
//
// List all persons:
//   node mongo.js <mongodb-uri>
//   MONGODB_URI=<uri> node mongo.js
// Add a person:
//   node mongo.js <mongodb-uri> "Arto Hellas" 040-123456
//
// The course version passes only the Atlas password; that also works here if
// MONGODB_URI_TEMPLATE is set to a URI containing the literal <password>,
// e.g. MONGODB_URI_TEMPLATE='mongodb+srv://user:<password>@cluster/phonebook'
// and you run: node mongo.js <password> ["Name" number]
const mongoose = require('mongoose')
const Person = require('./models/person')

const resolveUri = () => {
  const arg = process.argv[2]
  if (arg && arg.startsWith('mongodb')) {
    return { uri: arg, rest: process.argv.slice(3) }
  }
  if (arg && process.env.MONGODB_URI_TEMPLATE) {
    return {
      uri: process.env.MONGODB_URI_TEMPLATE.replace('<password>', arg),
      rest: process.argv.slice(3),
    }
  }
  if (process.env.MONGODB_URI) {
    return { uri: process.env.MONGODB_URI, rest: process.argv.slice(2) }
  }
  return { uri: null, rest: [] }
}

const main = async () => {
  const { uri, rest } = resolveUri()
  if (!uri) {
    console.log('Usage: node mongo.js <mongodb-uri> [name number]')
    console.log('   or: MONGODB_URI=<uri> node mongo.js [name number]')
    process.exit(1)
  }

  mongoose.set('strictQuery', false)
  await mongoose.connect(uri)

  if (rest.length >= 2) {
    const [name, number] = rest
    const person = new Person({ name, number })
    await person.save()
    console.log(`added ${name} number ${number} to phonebook`)
  } else {
    const persons = await Person.find({})
    console.log('phonebook:')
    persons.forEach((person) => console.log(person.name, person.number))
  }

  await mongoose.connection.close()
}

main().catch(async (error) => {
  console.error(error.message)
  await mongoose.connection.close()
  process.exit(1)
})
