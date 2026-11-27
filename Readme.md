<div align="center">

# SocketPoll

**Real-time polling for teams, classrooms and live audiences.**

Create a poll, share one link, and watch results update on every screen the moment a vote is cast.

[Live demo](https://socket-poll.vercel.app) &middot; [Report a bug](https://github.com/therajarshichakraborty/SocketPoll/issues) &middot; [Request a feature](https://github.com/therajarshichakraborty/SocketPoll/issues)

![React](https://img.shields.io/badge/React-18-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169e1?logo=postgresql&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-1.x-f9f1e1?logo=bun&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-blue)

<img src="docs/screenshots/landing-hero.webp" alt="SocketPoll landing page" width="100%" />

</div>

---

## Table of contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [API reference](#api-reference)
- [Realtime events](#realtime-events)
- [Deployment](#deployment)
- [Design decisions](#design-decisions)
- [Roadmap](#roadmap)
- [License](#license)

## Overview

SocketPoll is a full-stack polling platform. A creator writes one or more questions, publishes the poll and shares a link. Voters open the link on any device without installing anything or creating an account. Every vote is written once to PostgreSQL and then broadcast over Socket.IO to everyone viewing that poll, so bars move, counts change and the creator's analytics update without a refresh.

The project is a TypeScript monorepo with two apps:

| App      | Path      | Description                                                          |
| -------- | --------- | -------------------------------------------------------------------- |
| `Client` | `Client/` | React single-page app: marketing site, dashboard, builder and voting |
| `Server` | `Server/` | Express REST API and Socket.IO gateway backed by PostgreSQL          |

## Screenshots

### Landing page

| Interactive hero                                                  | Product menu                                                            |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Live poll demo in the hero](docs/screenshots/landing-demo.webp) | ![Navbar mega menu](docs/screenshots/navbar-product-menu.webp)          |
| ![Feature tiles](docs/screenshots/landing-features.webp)          | ![Under the hood section](docs/screenshots/landing-under-the-hood.webp) |

### Application

| Dashboard                                          | Poll analytics                                     |
| -------------------------------------------------- | -------------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.webp)      | ![Poll analytics](docs/screenshots/analytics.webp) |
| **Poll builder**                                   | **Public voting page**                             |
| ![Poll builder](docs/screenshots/create-poll.webp) | ![Voting page](docs/screenshots/vote.webp)         |
| **Pricing**                                        | **Sign in**                                        |
| ![Pricing page](docs/screenshots/pricing.webp)     | ![Sign in](docs/screenshots/sign-in.webp)          |

<p align="center">
  <img src="docs/screenshots/mobile-landing.webp" alt="Mobile landing page" width="300" />
</p>

## Features

**Polling**

- Multi-question polls with up to 20 questions and 10 options per question
- Draft, publish, close and reopen lifecycle
- Optional expiry time after which the poll stops accepting votes
- Anonymous polls, or polls that require sign-in for one response per account
- Shareable public link with native share sheet and clipboard fallback

**Realtime**

- Live results pushed to every viewer over Socket.IO
- Vote bursts coalesced into a single broadcast every 250ms per poll
- Live presence: see how many people are watching a poll right now
- Automatic reconnection with a fresh auth handshake after sign-in or sign-out

**Analytics**

- Account overview with 14-day response activity and top polls
- Per-poll hourly and daily response timelines
- Completion rate, last response time and leading option per question
- One-click CSV export

**Security and integrity**

- JWT authentication with bcrypt password hashing
- One response per voter enforced by partial unique indexes in PostgreSQL
- Request validation with Zod on every write endpoint
- Per-route rate limiting for credentials, writes and votes
- Helmet security headers, strict CORS allowlist and a 32 KB body limit

**Interface**

- Clean light interface with micro-interactions throughout the landing page
- Keyboard-first poll builder with a live preview
- Route-level code splitting so marketing visitors never download the charting bundle
- Respects `prefers-reduced-motion`

## Tech stack

| Layer      | Technologies                                                                    |
| ---------- | ------------------------------------------------------------------------------- |
| Frontend   | React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router 6, Zustand, Recharts |
| UI         | Radix UI primitives, class-variance-authority, Lucide icons, Geist typeface     |
| Realtime   | Socket.IO 4 (client and server)                                                 |
| Backend    | Bun, Express 5, Zod, JSON Web Tokens, bcryptjs, Helmet, Winston                 |
| Database   | PostgreSQL 16, Drizzle ORM, Drizzle Kit migrations                              |
| Tooling    | TypeScript strict mode, ESLint, Prettier, Docker Compose                        |
| Deployment | Vercel (client), any Node or Bun host such as Render or Railway (server), Neon  |

## Architecture

```text
 Browser (voter)                 Browser (creator / viewers)
      |                                   ^
      | POST /api/polls/:id/vote          | "vote_update", "presence", "poll_status"
      v                                   |
 +-------------------------------------------------+
 |                 Express 5 API                   |
 |  helmet -> cors -> rate limit -> zod -> handler |
 |                       |                         |
 |                       v                         |
 |        Drizzle ORM  ---->  PostgreSQL           |
 |                       |                         |
 |                       v                         |
 |   emitVoteUpdate (coalesced every 250ms)        |
 |                       |                         |
 |                       v                         |
 |          Socket.IO room  "poll:<id>"            |
 +-------------------------------------------------+
```

1. A voter submits answers. The API validates the payload, checks the poll is open and writes the response and its answers in a single transaction.
2. A partial unique index on `(poll_id, user_id)` or `(poll_id, anonymous_id)` rejects duplicate ballots with `409 Conflict`, even under concurrent requests.
3. The vote schedules a broadcast for that poll. Further votes inside the 250ms window join the same broadcast instead of triggering new queries.
4. The server recomputes aggregate results once and emits `vote_update` to the poll room. Every connected client re-renders.

## Project structure

```text
.
├── Client/
│   ├── public/
│   ├── src/
│   │   ├── components/        Shared UI, layout, motion primitives and poll widgets
│   │   ├── lib/               API client, socket singleton, hooks, utilities, types
│   │   ├── pages/
│   │   │   ├── auth/          Sign in and registration
│   │   │   ├── dashboard/     Account overview
│   │   │   ├── home/          Landing page and its sections
│   │   │   ├── polls/         Builder, analytics and public voting page
│   │   │   └── public/        Pricing and 404
│   │   └── store/             Zustand stores for auth and polls
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.ts
├── Server/
│   ├── src/
│   │   ├── common/            Config, middleware, error handling, response helpers
│   │   ├── database/          Drizzle schema and generated SQL migrations
│   │   ├── module/            Feature modules: auth, poll, vote, analytics
│   │   ├── websockets/        Socket.IO setup, rooms and presence
│   │   ├── app.ts             Express application
│   │   └── server.ts          HTTP server bootstrap
│   ├── docker-compose.yml
│   └── drizzle.config.ts
├── docs/screenshots/
├── .prettierrc
└── package.json               Workspace scripts and shared Prettier
```

Each server module follows the same layering: `route -> controller -> service -> repository`, with a `validator` (Zod) and `dto` file alongside.

## Getting started

### Prerequisites

- [Bun](https://bun.sh) 1.1 or newer
- [Docker](https://www.docker.com) for the local PostgreSQL database, or any PostgreSQL 14+ instance
- Git

### 1. Clone and install

```bash
git clone https://github.com/therajarshichakraborty/SocketPoll.git
cd SocketPoll

bun install
bun install --cwd Server
bun install --cwd Client
```

### 2. Start PostgreSQL

```bash
cd Server
docker compose up -d
```

This starts PostgreSQL 16 on port `5433` with a database named `socketpoll`.

### 3. Configure environment

```bash
cp Server/.env.example Server/.env
cp Client/.env.example Client/.env
```

Replace both JWT secrets in `Server/.env` with long random strings, for example:

```bash
openssl rand -base64 48
```

### 4. Run migrations

```bash
cd Server
bun run db:migrate
```

### 5. Start the apps

In two terminals from the repository root:

```bash
bun run dev:server
```

```bash
bun run dev:client
```

The client runs on `http://localhost:3000` and the API on `http://localhost:4000`. Check the API with:

```bash
curl http://localhost:4000/health
```

## Environment variables

### Server (`Server/.env`)

| Variable                 | Required | Example                                                    | Description                               |
| ------------------------ | -------- | ---------------------------------------------------------- | ----------------------------------------- |
| `NODE_ENV`               | No       | `development`                                              | `development`, `production` or `test`     |
| `PORT`                   | No       | `4000`                                                     | HTTP and WebSocket port                   |
| `POSTGRES_DATABASE_URL`  | Yes      | `postgresql://postgres:postgres@localhost:5433/socketpoll` | PostgreSQL connection string              |
| `JWT_ACCESS_SECRET`      | Yes      | 32+ random characters                                      | Secret used to sign access tokens         |
| `JWT_ACCESS_EXPIRES_IN`  | Yes      | `7d`                                                       | Access token lifetime                     |
| `JWT_REFRESH_SECRET`     | Yes      | 32+ random characters                                      | Secret reserved for refresh tokens        |
| `JWT_REFRESH_EXPIRES_IN` | Yes      | `30d`                                                      | Refresh token lifetime                    |
| `CLIENT_URL`             | Yes      | `http://localhost:3000`                                    | Allowed origin, or a comma-separated list |

Outside production, `http://localhost:3000` and `http://localhost:5173` are always allowed by CORS.

### Client (`Client/.env`)

| Variable          | Required | Example                 | Description                               |
| ----------------- | -------- | ----------------------- | ----------------------------------------- |
| `VITE_API_URL`    | Yes      | `http://localhost:4000` | Base URL of the API                       |
| `VITE_SOCKET_URL` | No       | `http://localhost:4000` | Socket.IO URL, defaults to `VITE_API_URL` |

## Scripts

### Root

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `bun run dev:client`   | Start the Vite dev server           |
| `bun run dev:server`   | Start the API in watch mode         |
| `bun run build:client` | Type-check and build the client     |
| `bun run build:server` | Compile the server to `Server/dist` |
| `bun run format`       | Format the whole repository         |
| `bun run format:check` | Verify formatting, suitable for CI  |

### Server

| Command               | Description                              |
| --------------------- | ---------------------------------------- |
| `bun run dev`         | Run `src/server.ts` with file watching   |
| `bun run build`       | Compile TypeScript to `dist/`            |
| `bun run start`       | Run the compiled server                  |
| `bun run db:generate` | Generate a migration from schema changes |
| `bun run db:migrate`  | Apply pending migrations                 |
| `bun run db:studio`   | Open Drizzle Studio                      |
| `bun run lint`        | Lint with ESLint                         |
| `bun run type-check`  | Type-check without emitting              |

### Client

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `bun run dev`     | Start Vite on port 3000            |
| `bun run build`   | Type-check and produce `dist/`     |
| `bun run preview` | Serve the production build locally |

## API reference

All endpoints are prefixed with `/api`. Responses use a consistent envelope:

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "code": "VALIDATION_ERROR", "message": "Title must be at least 5 characters" }
```

Authenticated routes expect `Authorization: Bearer <token>`.

### Auth

| Method | Path             | Auth | Description                        |
| ------ | ---------------- | ---- | ---------------------------------- |
| POST   | `/auth/register` | No   | Create an account, returns a token |
| POST   | `/auth/login`    | No   | Sign in, returns a token           |
| GET    | `/auth/me`       | Yes  | Current user                       |

### Polls

| Method | Path                     | Auth     | Description                                   |
| ------ | ------------------------ | -------- | --------------------------------------------- |
| GET    | `/polls/me`              | Yes      | List your polls with search and status filter |
| POST   | `/polls`                 | Yes      | Create a poll, optionally publishing it       |
| GET    | `/polls/:pollId`         | Optional | Poll with questions and options               |
| PATCH  | `/polls/:pollId`         | Yes      | Update title, description or settings         |
| DELETE | `/polls/:pollId`         | Yes      | Delete a poll                                 |
| PATCH  | `/polls/:pollId/publish` | Yes      | Publish a draft                               |
| PATCH  | `/polls/:pollId/close`   | Yes      | Stop accepting votes                          |
| PATCH  | `/polls/:pollId/reopen`  | Yes      | Accept votes again                            |
| POST   | `/polls/:pollId/vote`    | Optional | Cast a vote                                   |

Vote payload:

```json
{
  "answers": { "<questionId>": "<optionId>" },
  "anonymousId": "browser-generated-id"
}
```

### Analytics

| Method | Path                      | Auth     | Description                                      |
| ------ | ------------------------- | -------- | ------------------------------------------------ |
| GET    | `/polls/:pollId/results`  | Optional | Aggregated results per question                  |
| GET    | `/polls/:pollId/summary`  | Yes      | Creator stats: completion, last response, totals |
| GET    | `/polls/:pollId/timeline` | Yes      | Response counts by `hour` or `day`               |
| GET    | `/analytics/overview`     | Yes      | Account-wide numbers for the dashboard           |
| GET    | `/analytics/trending`     | No       | Open polls ranked by responses in the last 24h   |

### Rate limits

| Scope                | Window     | Limit |
| -------------------- | ---------- | ----- |
| Register and login   | 15 minutes | 20    |
| Poll create and edit | 1 minute   | 60    |
| Votes                | 1 minute   | 30    |

## Realtime events

The Socket.IO connection sends the JWT in the handshake `auth` payload when the user is signed in.

| Direction        | Event          | Payload                               |
| ---------------- | -------------- | ------------------------------------- |
| Client to server | `join_poll`    | `pollId`                              |
| Client to server | `leave_poll`   | `pollId`                              |
| Server to client | `joined_poll`  | `{ pollId }`                          |
| Server to client | `vote_update`  | `{ pollId, totalVotes, results, at }` |
| Server to client | `presence`     | `{ pollId, viewers }`                 |
| Server to client | `poll_status`  | `{ pollId, status }`                  |
| Server to client | `poll_deleted` | `{ pollId }`                          |

Example client usage:

```ts
const socket = io(API_URL, { auth: { token } });

socket.emit("join_poll", pollId);

socket.on("vote_update", ({ results, totalVotes }) => {
  render(results, totalVotes);
});
```

## Deployment

### Client on Vercel

1. Import the repository and set the root directory to `Client`.
2. Build command `bun run build`, output directory `dist`.
3. Set `VITE_API_URL` and `VITE_SOCKET_URL` to the public API URL.

`Client/vercel.json` rewrites every route to `index.html` so client-side routing works on refresh.

### Server on Render, Railway or a VPS

1. Set the root directory to `Server`.
2. Build with `bun install && bun run build`, start with `bun run start`.
3. Provide the variables from [Environment variables](#environment-variables) with `NODE_ENV=production` and `CLIENT_URL` set to the deployed client origin.
4. Run `bun run db:migrate` against the production database once per release.

The API sets `trust proxy` so rate limiting uses the real client IP behind a load balancer. The host must support WebSocket upgrades.

### Database

Any managed PostgreSQL works. [Neon](https://neon.tech) is a good fit for the free tier; use the pooled connection string with `sslmode=require`.

## Design decisions

**Coalesced broadcasts.** Recomputing aggregates on every vote would make a popular poll expensive. Instead, the first vote in a 250ms window schedules one recomputation and one broadcast for the poll, and later votes in that window are absorbed. Load on the database grows with the number of active polls, not the number of votes.

**Integrity in the database.** The service checks for an existing response, but the guarantee comes from partial unique indexes on `responses`. Two simultaneous submissions from the same voter cannot both succeed; the loser receives a `409`.

**Presence from rooms.** Viewer counts are derived from the size of each Socket.IO room and re-emitted on join, leave and disconnect, so there is no extra state to keep in sync.

**Typed end to end.** Zod schemas validate requests at the edge, Drizzle infers row types from the schema, and the client shares the same response shapes through `lib/types.ts`.

## Roadmap

- Refresh token rotation with HTTP-only cookies
- Redis adapter for Socket.IO to run multiple API instances
- Ranked-choice and free-text question types
- Team workspaces with shared polls
- Embeddable results widget

## Contributing

1. Fork the repository and create a branch from `main`.
2. Run `bun run format` and make sure both apps type-check before opening a pull request.
3. Describe the change and include screenshots for UI work.

## License

Released under the [MIT License](LICENSE).

## Author

Built by [Rajarshi Chakraborty](https://github.com/therajarshichakraborty).
