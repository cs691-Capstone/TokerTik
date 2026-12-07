# TokerTik

Privacy-conscious, community-ranked social feed. MERN stack (MongoDB, Express, React, Node.js).

> Note: the business case doc's Technology section lists PostgreSQL and Next.js — that was written before the team settled on MERN. Update that section to MongoDB/Express/React/Node.js so the docs and code stay consistent.

## Structure

- `client/` — React app (Vite)
- `server/` — Express API + MongoDB (Mongoose)

## Getting started (Docker)

The fastest way to run the whole stack (MongoDB + server + client) locally:

```
cp .env.example .env   # optional, sets JWT_SECRET; a dev default is used otherwise
docker compose up --build
```

- Client: http://localhost:5173
- Server: http://localhost:5000/api/health
- MongoDB: localhost:27017 (data persisted in the `mongo-data` volume)
- Jenkins: http://localhost:8080 (published on loopback only, with data persisted in the `jenkins-data` volume)

### First-time Jenkins setup

1. Get the initial admin password: `docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`
2. Open http://localhost:8080, paste the password, install the suggested plugins, and create your admin user.

Source is bind-mounted into both containers, so edits on the host are picked up by Vite/nodemon without rebuilding. Run `docker compose down` to stop, or `docker compose down -v` to also wipe the Mongo volume.

## Getting started (without Docker)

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
