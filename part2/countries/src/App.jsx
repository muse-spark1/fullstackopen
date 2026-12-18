import { useState, useEffect } from 'react'
import countryService from './services/countries'
import Country from './components/Country'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    countryService.getAll().then((all) => setCountries(all))
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelected(null)
  }

  const matches = countries.filter((country) =>
    country.name.common.toLowerCase().includes(query.toLowerCase()),
  )

  const shown = selected || (matches.length === 1 ? matches[0] : null)

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {shown ? (
        <Country country={shown} />
      ) : query === '' ? null : matches.length > 10 ? (
        <p>Too many matches, specify another filter</p>
      ) : (
        <div>
          {matches.map((country) => (
            <p key={country.cca3}>
              {country.name.common}{' '}
              <button onClick={() => setSelected(country)}>show</button>
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
