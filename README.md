# Task Manager

A personal to-do list app: task tracking with status, priority, due dates,
and free-form tags for grouping. Built as a React PWA so it installs on your
phone's home screen and works from anywhere, backed by a Node/Express API
and Postgres.

## Stack

- **Frontend:** React (Vite) + `vite-plugin-pwa`, served as a static build
- **Backend:** Node.js + Express, JWT auth (bcrypt password hashing)
- **Database:** PostgreSQL via Prisma ORM
- **Data model:** `users` → `tasks` (status/priority/dueDate) ↔ `tags`
  (many-to-many via `task_tags`). Tags are created inline — typing a new tag
  name on a task creates it automatically, no separate setup step.

## Local development

### 1. Start Postgres

```bash
docker compose up -d
```

This starts Postgres on `localhost:5432` with the credentials already
wired into `server/.env.example`.

### 2. Backend

```bash
cd server
cp .env.example .env   # edit JWT_SECRET for anything beyond local testing
npm install
npx prisma migrate dev --name init
npm run dev             # http://localhost:4000
```

### 3. Frontend

```bash
cd client
npm install
npm run dev              # http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:4000`, so open
`http://localhost:5173`, register an account, and start adding tasks.

## Production build

```bash
cd client && npm run build   # outputs client/dist
cd ../server && npm start    # serves the API and the built client together
```

In production the Express server serves the built frontend directly, so the
whole app is reachable from a single URL — convenient for one deployed
service.

## Deploying so it's reachable from your phone

Any host that runs Node and provisions Postgres works (Render, Railway, and
Fly.io all have free tiers sufficient for personal use):

1. Provision a Postgres database on the host and copy its connection string
   into `DATABASE_URL`.
2. Set `JWT_SECRET` to a long random value and `CLIENT_ORIGIN` to your
   deployed URL.
3. Run `npx prisma migrate deploy` (or configure it as a release/build step)
   to create the schema.
4. Build the client (`npm run build` in `client/`) as part of your deploy
   step, then start the server (`npm start` in `server/`) — it serves both
   the API and the built frontend.
5. Visit the deployed URL from your phone's browser and use "Add to Home
   Screen" to install it like a native app.

## Project structure

```
server/            Express API
  prisma/schema.prisma   Data model
  src/routes/             auth, tasks, tags
  src/middleware/auth.js  JWT verification
client/            React PWA
  src/pages/               Login, Register, TaskList
  src/components/          TaskForm, TaskItem, TagInput, TagFilter
  src/context/AuthContext  Token/session state
```
