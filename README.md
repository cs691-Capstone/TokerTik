# TokerTik

Privacy-conscious, community-ranked social feed. MERN stack (MongoDB, Express, React, Node.js).

> Note: the business case doc's Technology section lists PostgreSQL and Next.js — that was written before the team settled on MERN. Update that section to MongoDB/Express/React/Node.js so the docs and code stay consistent.

## Structure

- `client/` — React app (Vite)
- `server/` — Express API + MongoDB (Mongoose)
- `CS691_Git_Final_Archived/` — CS691 capstone final-submission deliverables (business case, UML diagrams, test documentation, etc.)

## Getting started (Docker)

The fastest way to run the whole stack (MongoDB + server + client) locally:

```
cp .env.example .env   # optional, sets JWT_SECRET; a dev default is used otherwise
docker compose up --build
```

- Client: http://localhost:5173
- Server: http://localhost:5000/api/health
- MongoDB: localhost:27017 (data persisted in the `mongo-data` volume)
- Jenkins: http://localhost:8080 (published on loopback only by default, with data persisted in the `jenkins-data` volume)

### First-time Jenkins setup

1. Get the initial admin password: `docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword`
2. Open http://localhost:8080, paste the password, install the suggested plugins, and create your admin user.

On a shared deployment where GitHub's webhook needs to reach Jenkins on 8080 (e.g. the `dev`/`qa` box), set `JENKINS_BIND=0.0.0.0` in that host's `.env` so the port is published on all interfaces instead of loopback-only; access should still be restricted at the Security Group level (GitHub's webhook IP ranges, plus your own IP for direct dashboard access or an SSH tunnel).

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

- **Auth** (`/api/auth`) — `POST /register`, `POST /login`, `GET /me`, `POST /forgot-password`, `POST /reset-password`
- **Profiles** (`/api/profiles`) — `GET /:username`, `GET /search`, `PUT /me`, `PUT /me/privacy`, `PUT /me/subscription`, `PUT /me/advertiser`, `PUT /me/notifications`, `PUT /me/preferences`, `PUT /me/communities/:slug`, `PUT /me/saved/:id`; admin: `GET /admin/users`, `PUT /admin/users/:username`
- **Posts** (`/api/posts`) — `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`, `POST /:id/vote`, `GET /hashtags`, `GET /community-counts`; comments: `GET /:postId/comments`, `POST /:postId/comments`, `POST /:postId/comments/:id/vote`; moderation: `GET /admin/all`, `PUT /admin/:id/remove`, `GET /admin/comments`, `PUT /admin/comments/:id/remove`
- **Reports** (`/api/reports`) — `POST /`, `GET /` (moderator/admin), `GET /:id/violations` (moderator/admin), `POST /:id/resolve` (moderator/admin)
- **Appeals** (`/api/appeals`) — `POST /`, `GET /admin` (moderator/admin), `PUT /admin/:id/resolve` (moderator/admin)
- **Notifications** (`/api/notifications`) — `GET /`, `PUT /read-all`, `PUT /:id/read`
- **Ads** (`/api/ads`) — `GET /`, `POST /:id/click`; advertiser: `GET /mine`, `POST /mine`, `PUT /mine/:id`, `PUT /mine/:id/pause`, `DELETE /mine/:id`; admin: `GET /admin`, `POST /admin`, `PUT /admin/:id`, `DELETE /admin/:id`
- **Support** (`/api/support`) — `POST /`, `GET /mine`, `PUT /mine/:id/reopen`; support staff: `GET /admin`, `PUT /admin/:id/respond`, `PUT /admin/:id/resolve`
- **Feedback** (`/api/feedback`) — `POST /`, `GET /admin` (admin)
- **Uploads** (`/api/uploads`) — `POST /` (image), `POST /video`
