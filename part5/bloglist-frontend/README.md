# Bloglist frontend — Full Stack Open Part 5 (5.1–5.23)

Vite + React frontend for the Part 4 bloglist backend (expected on
`http://localhost:3003`; Vite proxies `/api` there).

## Exercises covered

- 5.1 Login (token saved to `user` state), blogs shown when logged in
- 5.2 Permanent login via `localStorage` (`loggedBlogappUser`), logout
- 5.3 Logged-in user can create blogs (authenticated POST)
- 5.4 Success/error notifications (5 s)
- 5.5 `Togglable` create-blog form, hidden after creation (ref)
- 5.6 `BlogForm` and `LoginForm` extracted as components
- 5.7 Per-blog view/hide details (url, likes, user)
- 5.8 Like button (PUT with incremented likes)
- 5.9 Delete button only for the creator, with `window.confirm`
- 5.10 Blogs sorted by likes, descending
- 5.11 ESLint flat config (`npm run lint`)
- 5.12 PropTypes for `Togglable` (and the other components)
- 5.13–5.15 `Blog` component tests (Vitest + React Testing Library)
- 5.16 `BlogForm` test: handler called with entered title/author/url
- 5.17–5.23 Playwright E2E (`tests/blog_app.spec.js`): login form shown,
  login success/failure, create, like, delete by creator, delete button
  only for creator, ordering by likes

## Run

Backend (Part 4) must be running on port 3003, in test mode for E2E
(`/api/testing/reset` enabled).

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest component tests
npm run lint
npm run build
npx playwright install chromium   # once, for E2E
npm run test:e2e   # needs backend on 3003
```

`node_modules/` and `dist/` are gitignored and not committed.
