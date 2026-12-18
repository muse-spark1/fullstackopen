# Part 4 — Bloglist backend (exercises 4.1–4.23)

Express + Mongoose bloglist backend with user administration and
token-based authentication, tested with Node's built-in test runner and
supertest.

## Run

```sh
npm install
cp .env.example .env   # MONGODB_URI, TEST_MONGODB_URI, SECRET
npm run dev            # nodemon, http://localhost:3003
# or: npm start
npm run test:unit      # list_helper unit tests, no database needed
npm test               # full suite (needs TEST_MONGODB_URI), run sequentially
npm run lint           # ESLint
```

`npm test` uses `--test-concurrency=1` because the API test files share
one test database (see exercise 4.16 note). If `bcrypt` fails to install
on your platform, swap it for `bcryptjs` (same API) as the course suggests.

## Exercise map

| Exercises | Where |
| --- | --- |
| 4.1 bloglist step 1 (`GET`/`POST /api/blogs`) | `controllers/blogs.js`, `models/blog.js` |
| 4.2 refactor into modules | `app.js` + `index.js`, `utils/config.js`, `utils/logger.js`, `utils/middleware.js`, `controllers/`, `models/` |
| 4.3 `dummy`, `totalLikes`; 4.4 `favouriteBlog`; 4.5 `mostBlogs`; 4.6 `mostLikes` | `utils/list_helper.js`, unit tests in `tests/list_helper.test.js` |
| 4.7 async/await backend tests setup | `tests/blog_api.test.js` (supertest + `node:test`) |
| 4.8 blogs returned as JSON, correct amount | `tests/blog_api.test.js` |
| 4.9 identifier named `id`, not `_id` | `toJSON` transform in `models/blog.js` + test |
| 4.10 adding a blog increases the count | test in `tests/blog_api.test.js` |
| 4.11 `likes` defaults to 0 | controller + schema default, test |
| 4.12 missing `title`/`url` → 400 | controller validation, tests |
| 4.13 delete a blog | `DELETE /api/blogs/:id`, test |
| 4.14 update a blog | `PUT /api/blogs/:id`, test |
| 4.15 create/list users, bcrypt password hashing | `controllers/users.js`, `models/user.js` |
| 4.16 username/password ≥ 3 chars, unique username, tests for invalid users | `controllers/users.js`, schema, `tests/user_api.test.js` |
| 4.17 blogs ↔ users association, populate both ways | `user` ref in `models/blog.js`, `blogs` ref in `models/user.js`, populate in both controllers |
| 4.18 token authentication (login) | `controllers/login.js` (jsonwebtoken, 1 h expiry, `SECRET` from env) |
| 4.19 only logged-in users can add blogs; creator from token | `middleware.userExtractor` on `POST /api/blogs` |
| 4.20 `tokenExtractor` middleware | `utils/middleware.js`, registered in `app.js` |
| 4.21 only the creator can delete a blog | `DELETE /api/blogs/:id` compares `blog.user` with `request.user`, tests for creator/other/no token |
| 4.22 `userExtractor` middleware | `utils/middleware.js`, applied per-route to blog creation/deletion so `GET /api/blogs` stays public |
| 4.23 fix blog-creation tests after auth; 401 without token | `tests/blog_api.test.js` logs in in `beforeEach` and sends the token; dedicated 401 test |

Example requests: `requests/blogs.rest`.
