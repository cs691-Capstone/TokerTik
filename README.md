# TokerTik

Privacy-conscious, community-ranked social feed. MERN stack (MongoDB, Express, React, Node.js).

> Note: the business case doc's Technology section lists PostgreSQL and Next.js — that was written before the team settled on MERN. Update that section to MongoDB/Express/React/Node.js so the docs and code stay consistent.

## Structure

- `client/` — React app (Vite)
- `server/` — Express API + MongoDB (Mongoose)

## Getting started

### Server

```
cd server
cp .env.example .env   # then fill in MONGODB_URI / JWT_SECRET
npm install
npm run dev
```

### Client

```
cd client
npm install
npm run dev
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/posts`, `POST /api/posts`, `GET /api/posts/:id`, `POST /api/posts/:id/vote`
- `GET /api/posts/:postId/comments`, `POST /api/posts/:postId/comments`
- `POST /api/reports`, `GET /api/reports` (moderator/admin), `POST /api/reports/:id/resolve` (moderator/admin)
