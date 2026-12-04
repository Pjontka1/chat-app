# Chat App

Real-time chat application built with Node.js, Express, Socket.IO, PostgreSQL and React.

> **Status:** work in progress. Backend foundation and database schema are done; authentication, rooms and real-time messaging are next.

## Roadmap

- [x] Project setup, database schema, initial migration, health check
- [ ] Authentication (register, login, logout, JWT in httpOnly cookie)
- [ ] Rooms REST API (create, list, join, message history)
- [ ] Frontend: auth and rooms (React + Vite)
- [ ] Real-time messaging (Socket.IO server and client)
- [ ] Security and validation (Zod, rate limiting, Helmet)
- [ ] Cursor-based pagination of message history
- [ ] Typing indicator, online users, unread counters
- [ ] Reconnect handling and optimistic UI
- [ ] Tests, linting, seed data
- [ ] Deployment

## Tech stack

| Layer    | Technology                                          |
|----------|-----------------------------------------------------|
| Backend  | Node.js, Express 5                                  |
| Database | PostgreSQL, Prisma 7 (with `@prisma/adapter-pg`)    |
| Planned  | Socket.IO, React (Vite), Zod, JWT, bcrypt, Vitest   |

## Project structure

```
chat-app/
  server/
    prisma/
      schema.prisma        # database schema
      migrations/          # migration history (SQL)
    prisma.config.ts       # Prisma config (schema path, database URL)
    src/
      index.js             # app entry point
      lib/prisma.js        # single shared Prisma Client instance
      routes/              # REST routes
      middleware/          # Express middleware
      socket/              # Socket.IO handlers
  client/                  # React frontend (coming soon)
```

## Getting started

### Prerequisites

- Node.js 24+ (the generated Prisma Client is TypeScript and is run via Node's built-in type stripping)
- PostgreSQL running locally (default port `5432`)
- A database and a user with the `CREATEDB` privilege (needed by `prisma migrate dev` for the shadow database)

### Setup

```bash
git clone <https://github.com/Pjontka1/chat-app.git>
cd chat-app/server
npm install
```

Create a `.env` file based on `.env.example` and fill in your own database credentials:

```bash
cp .env.example .env
```

Run migrations and generate the Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the development server:

```bash
npm run dev
```

The server runs on `http://localhost:3000` by default.

### Environment variables

| Variable       | Description                              | Example                                                        |
|----------------|------------------------------------------|----------------------------------------------------------------|
| `PORT`         | Port of the API server                   | `3000`                                                         |
| `CLIENT_URL`   | Frontend URL (used for CORS)             | `http://localhost:5173`                                        |
| `DATABASE_URL` | PostgreSQL connection string             | `postgresql://USER:PASSWORD@localhost:5432/DB_NAME?schema=public` |

### Scripts

| Command         | Description                          |
|-----------------|--------------------------------------|
| `npm run dev`   | Start the server with nodemon        |
| `npm start`     | Start the server with Node           |

## API

| Method | Endpoint  | Description                                                                 |
|--------|-----------|-----------------------------------------------------------------------------|
| GET    | `/health` | Checks the server and the database connection. Returns `200` when the database is reachable, `503` otherwise. |

## Database schema

```mermaid
erDiagram
    User ||--o{ RoomMember : "has"
    Room ||--o{ RoomMember : "has"
    User |o--o{ Message : "writes"
    Room ||--o{ Message : "contains"

    User {
        Int id PK
        String username UK
        String email UK
        String passwordHash
        DateTime createdAt
    }
    Room {
        Int id PK
        String name
        Boolean isPrivate
        DateTime createdAt
    }
    RoomMember {
        Int userId PK, FK
        Int roomId PK, FK
        Role role "OWNER | MEMBER"
        DateTime joinedAt
    }
    Message {
        Int id PK
        Int roomId FK
        Int userId FK "nullable"
        String content
        DateTime createdAt
    }
```

## Technical decisions

**PostgreSQL + Prisma.** Chat data is relational (users, rooms, memberships, messages), so a relational database with foreign keys and constraints fits well. Prisma provides a single source of truth for the schema, versioned migrations and a query client.

**Integer IDs.** Auto-incremented integers are smaller and faster to index than string IDs and are naturally ordered. Guessable IDs are not a security issue because every endpoint checks permissions (e.g. room membership) instead of relying on hidden IDs.

**Explicit `RoomMember` table with a composite primary key.** The many-to-many relation between users and rooms needs extra data (`role`, `joinedAt`), so it is modelled explicitly. The composite primary key `(userId, roomId)` prevents duplicate memberships at the database level.

**Indexes chosen for actual queries.**
- `RoomMember (userId, roomId)` (primary key): "is user X a member of room Y?" and "which rooms does user X belong to?"
- `RoomMember (roomId)`: "who is in room Y?" (PostgreSQL does not index foreign keys automatically)
- `Message (roomId, createdAt)`: fetching the latest messages of a room, used later for pagination

**Referential actions (`onDelete`).**
- Deleting a room deletes its memberships and messages (`Cascade`).
- Deleting a user deletes their memberships (`Cascade`), but their messages stay in the chat history with no author (`SetNull`), so conversations remain readable for other users.

**Single Prisma Client instance.** Each client opens its own connection pool, so one shared instance is created in `src/lib/prisma.js` and imported everywhere.

**Health check returns `503`.** When the database is unreachable the service is temporarily unavailable rather than broken, which is what `503 Service Unavailable` expresses. Hosting platforms use this endpoint to monitor the app.

**Least-privilege database user.** The app connects with a dedicated user that owns only the project database instead of the `postgres` superuser.