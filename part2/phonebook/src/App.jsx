import { useState, useEffect } from 'react'
import personService from './services/persons'
import Filter from './components/Filter'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import Notification from './components/Notification'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState({ message: null, type: 'success' })

  useEffect(() => {
    personService.getAll().then((initialPersons) => setPersons(initialPersons))
  }, [])

  const notify = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification({ message: null, type }), 5000)
  }

  const addPerson = (event) => {
    event.preventDefault()
    const existing = persons.find(
      (person) => person.name.toLowerCase() === newName.trim().toLowerCase(),
    )

    if (existing) {
      const confirmed = window.confirm(
        `${existing.name} is already added to phonebook, replace the old number with a new one?`,
      )
      if (!confirmed) return
      const changedPerson = { ...existing, number: newNumber }
      personService
        .update(existing.id, changedPerson)
        .then((returnedPerson) => {
          setPersons(persons.map((p) => (p.id !== existing.id ? p : returnedPerson)))
          notify(`Updated ${returnedPerson.name}`)
          setNewName('')
          setNewNumber('')
        })
        .catch(() => {
          notify(
            `Information of ${existing.name} has already been removed from server`,
            'error',
          )
          setPersons(persons.filter((p) => p.id !== existing.id))
        })
      return
    }

    personService
      .create({ name: newName.trim(), number: newNumber })
      .then((returnedPerson) => {
        setPersons(persons.concat(returnedPerson))
        notify(`Added ${returnedPerson.name}`)
        setNewName('')
        setNewNumber('')
      })
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name} ?`)) return
    personService.remove(person.id).then(() => {
      setPersons(persons.filter((p) => p.id !== person.id))
      notify(`Deleted ${person.name}`)
    })
  }

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase()),
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification.message} type={notification.type} />
      <Filter value={filter} onChange={(e) => setFilter(e.target.value)} />
      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={(e) => setNewName(e.target.value)}
        newNumber={newNumber}
        onNumberChange={(e) => setNewNumber(e.target.value)}
      />
      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
