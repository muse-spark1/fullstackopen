# The Phonebook (exercises 2.6–2.17)

Final step (2.17): persons fetched from a json-server backend (2.11),
added (2.12) / deleted with confirmation (2.14) / number replaced after
confirmation when the name already exists (2.15, superseding the 2.7 alert),
all server communication in `src/services/persons.js` (2.13),
case-insensitive name filter (2.9), extracted `Filter` / `PersonForm` /
`Persons` / `Notification` components (2.10), styled success notification
that disappears after a few seconds (2.16) and an error notification when
updating a person already removed from the server (2.17).

Run (two terminals):
`npm install`, then `npm run server` (json-server on port 3001) and `npm run dev`.
