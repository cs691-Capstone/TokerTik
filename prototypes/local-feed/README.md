# Tokertik

A standalone local-feed prototype for review, based on the supplied front-page design. This does not replace or integrate with the repository's React client or Express server.

## Run locally

Install Node.js 22 or newer and MongoDB Community Server. MongoDB Compass is optional; Compass alone does not provide the database server.

1. Clone this branch and open a terminal in prototypes/local-feed.
2. Run `npm install` (or `pnpm install --frozen-lockfile` for the pinned dependencies).
3. Start MongoDB on `127.0.0.1:27017`.
4. Run `npm start`.
5. Open http://127.0.0.1:3000.

On Windows, after installing dependencies, **Open Tokertik.cmd** can start the website and detect an installed MongoDB Community Server. If a local MongoDB server is already running, it is reused. Otherwise the launcher can start an installation in Program Files or PATH with data stored in `.local/mongo-data`.

## Features

- Search, Trending, Latest, Top this week, and pagination.
- Local signup and login, posting links or discussions, voting and undoing votes, comments, and reports.
- Responsive layout and keyboard-accessible forms.
- MongoDB persistence, salted scrypt password hashes, HttpOnly session cookies, and same-origin checks on writes.

The first run seeds eight sample posts. Initial vote and comment counts reproduce the reference design and are illustrative; historical sample comments are not fabricated. Each computer has its own database. No private user data is included in the source.

## Database and configuration

Defaults: `MONGODB_URI=mongodb://127.0.0.1:27017`, `MONGODB_DB=tokertik_local_feed`, `PORT=3000`. Set environment variables in your shell to override them. The launcher also supports `MONGOD_PATH` for a custom Windows server executable. Environment variables are read directly; `.env` files are not automatically loaded.

In Compass, refresh the connection and open `tokertik_local_feed`. Collections: `posts`, `users`, `votes`, `comments`, `reports`, and `sessions`.

## Code overview

- `server.mjs`: HTTP server, MongoDB API, authentication, and sample content.
- `public/index.html`: page structure.
- `public/styles.css`: visual styling and responsive layout.
- `public/app.js`: browser interactions.
- `launcher.mjs`: optional Windows startup helper.

Trending score is `votes * 2 ** (-ageHours / 24)`. Latest sorts by creation time; Top this week sorts the last seven days by votes.

This is a local classroom project. Public hosting, account recovery, email verification, and a moderator dashboard are not included. Reports are stored for manual review.
