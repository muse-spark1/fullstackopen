# Data for countries (exercises 2.18–2.20)

Final step (2.20): search countries from the REST Countries service
(https://studies.cs.helsinki.fi/restcountries/), "Too many matches" for
over 10 hits, list with a `show` button for 2–10 hits (2.19), and for a
single country its capital, area, languages, flag and the current weather
in the capital (2.20, OpenWeatherMap).

Weather needs a free OpenWeatherMap API key: copy `.env.example` to `.env`
and set `VITE_OPENWEATHER_API_KEY`. Without a key the rest of the app works
and the weather section says the key is missing.

Run: `npm install && npm run dev`
