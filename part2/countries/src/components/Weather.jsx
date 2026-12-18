import { useState, useEffect } from 'react'
import axios from 'axios'

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY

  useEffect(() => {
    if (!apiKey || !capital) return
    axios
      .get('https://api.openweathermap.org/data/2.5/weather', {
        params: { q: capital, units: 'metric', appid: apiKey },
      })
      .then((response) => setWeather(response.data))
      .catch(() => setWeather(null))
  }, [capital, apiKey])

  if (!apiKey) {
    return (
      <div>
        <h3>Weather in {capital}</h3>
        <p>Set VITE_OPENWEATHER_API_KEY in .env to show the weather.</p>
      </div>
    )
  }

  if (!weather) {
    return (
      <div>
        <h3>Weather in {capital}</h3>
        <p>Loading weather...</p>
      </div>
    )
  }

  const icon = weather.weather[0].icon
  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celcius</p>
      <img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={weather.weather[0].description}
      />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

export default Weather
