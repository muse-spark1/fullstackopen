# Part 3 — Phonebook backend (exercises 3.1–3.22)

Express + Mongoose backend for the Part 2 phonebook frontend. The final
state of the exercises is implemented in one app (the in-memory versions of
3.1–3.8 were superseded by the MongoDB versions of 3.13–3.18, as in the
course).

## Run

```sh
npm install
cp .env.example .env   # fill in MONGODB_URI (MongoDB Atlas or local)
npm run dev            # nodemon, http://localhost:3001
# or: npm start
npm test               # unit tests for validation (no database needed)
npm run lint           # ESLint (3.22)
```

Without `MONGODB_URI` the server still starts and serves the frontend
placeholder from `dist/`, but `/api/*` and `/info` answer `503`.

## Exercise map

| Exercises | Where |
| --- | --- |
| 3.1 `GET /api/persons`, 3.2 `GET /info`, 3.3 `GET /api/persons/:id`, 3.4 `DELETE`, 3.5 `POST` | `app.js` routes |
| 3.6 missing name/number → 400, unique name | `utils/validation.js`, `unique: true` in `models/person.js`, duplicate-key handling in the error middleware |
| 3.7–3.8 morgan logging incl. POST body | `app.js` (`morgan` + custom `body` token) |
| 3.9 frontend ↔ backend | `cors` middleware; frontend can also be served from `dist/` |
| 3.10 deploy backend, 3.21 deploy to production | Not performed here (no host/credentials). Deploy this directory to e.g. Fly.io/Render with `MONGODB_URI` and `PORT` set in the host's environment; `npm start` is the start command. |
| 3.11 full-stack deploy | `express.static('dist')`; `dist/index.html` is a placeholder — replace it with the frontend production build (`npm run build:ui`, adjust the source path in `package.json` if needed) |
| 3.12 command-line database | `mongo.js` (see usage in the file header) |
| 3.13–3.15 persons from/to MongoDB, delete | `models/person.js` + routes in `app.js`, URI from `MONGODB_URI` env (`utils/config.js`) |
| 3.16 error handling middleware | `errorHandler` in `app.js` (CastError → 400 `malformatted id`, etc.) |
| 3.17 `PUT` update number | `app.js`, with `runValidators: true` |
| 3.18 single person + info from DB | `app.js` |
| 3.19 validation: name ≥ 3 chars, number required, errors returned | Mongoose schema in `models/person.js` + `utils/validation.js`; the frontend displays the returned `error` message |
| 3.20 phone number format (≥ 8 chars, `2–3 digits-digits`) | `isValidPhoneNumber` in `utils/validation.js`, used as the schema validator; covered by `tests/validation.test.js` |
| 3.22 ESLint | `eslint.config.mjs`, `npm run lint` |

Example requests: `requests/persons.rest`.
