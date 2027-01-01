# Chat App

Real-time chat application built with Node.js, Express, Socket.IO, PostgreSQL and React.

> **Status:** work in progress. Backend foundation, database schema, authentication, the rooms REST API, the React UI, the Socket.IO server, the Socket.IO client, Day 8 security (Zod on sockets, Helmet, rate limiting), cursor-based pagination of message history, typing indicator, online users, unread counters, reconnect handling and optimistic UI are done. Users can log in, browse rooms, scroll back through the full history, send or receive live messages, see who is online and who is typing, and get unread counters for other rooms. The chat shows its connection status, catches up after a reconnect and displays sent messages immediately. Spam is limited and invalid socket payloads are rejected without crashing the server.

## Roadmap

- [x] Project setup, database schema, initial migration, health check
- [x] Authentication (register, login, logout, JWT in httpOnly cookie)
- [x] Rooms REST API (create, list, join, message history) and global error handling
- [x] Frontend auth (React + Vite): session context, route guards, login/register/logout
- [x] Frontend rooms UI (list, create, join, message history over REST)
- [x] Socket.IO server (cookie auth, join room, save and broadcast messages)
- [x] Socket.IO client (live messages in the React UI)
- [x] Security and validation (Zod, rate limiting, Helmet)
- [x] Cursor-based pagination of message history
- [x] Typing indicator, online users, unread counters
- [x] Reconnect handling and optimistic UI
- [ ] Tests, linting, seed data
- [ ] Deployment

## Tech stack

| Layer          | Technology                                                |
| -------------- | --------------------------------------------------------- |
| Backend        | Node.js, Express 5, Socket.IO, Helmet, express-rate-limit |
| Database       | PostgreSQL, Prisma 7 (with `@prisma/adapter-pg`)          |
| Authentication | JWT (`jsonwebtoken`), `bcrypt`, `cookie-parser`           |
| Validation     | Zod                                                       |
| Frontend       | React (Vite), React Router, socket.io-client              |
| Planned        | Vitest                                                    |

## Project structure

```
server/
  prisma/
    schema.prisma          # database schema
    migrations/            # migration history (SQL)
  prisma.config.ts         # Prisma config (schema path, database URL)
  src/
    index.js               # app entry point, HTTP server, middleware and router order
    lib/
      prisma.js            # single shared Prisma Client instance
      jwt.js               # signing/verifying tokens, cookie name and options
      validation.js        # formatting of Zod errors
      prismaErrors.js      # helpers for Prisma error handling
      errors.js            # HttpError class (status, message, field errors)
    schemas/
      auth.js              # Zod schemas (register, login)
      rooms.js             # Zod schemas (create room, room id param, history query)
      socket.js            # Zod schemas (joinRoom, sendMessage, typing)
    routes/
      auth.js              # authentication routes
      rooms.js             # rooms routes
    services/
      rooms.js             # room membership lookup, reused by REST routes and sockets
      presence.js          # in-memory map of online users and their socket counts
    middleware/
      requireAuth.js       # protects routes, sets req.user
      notFound.js          # 404 for unknown routes
      errorHandler.js      # global error handler, consistent JSON errors
      rateLimit.js         # IP rate limit for login and register
    socket/
      index.js             # Socket.IO server, CORS, auth, connect and disconnect
      auth.js              # reads the JWT cookie, loads the username
      handlers.js          # joinRoom, sendMessage, typing, joining the user's rooms
      presenceHandlers.js  # getOnlineUsers
      messageRateLimit.js  # in-memory per-user limit for sendMessage
client/
  .env.example             # VITE_API_URL
  src/
    api/
      ApiError.js          # client error class (status, message, field errors)
      client.js            # shared fetch wrapper (credentials, JSON, ApiError)
      auth.js              # login, register, logout, getMe
      rooms.js             # list, create, join, message history
    socket/
      client.js            # single Socket.IO client, withCredentials, autoConnect off
    context/
      AuthContext.jsx      # session state, hydration via /auth/me, useAuth
      SocketContext.jsx    # connect after login, disconnect after logout, connection status
    components/
      ProtectedRoute.jsx   # redirects guests to /login
      GuestRoute.jsx       # redirects authenticated users to /
      headers/
        Header.jsx         # chat header and logout
        ConnectionStatus.jsx
      layout/
        ChatLayout.jsx     # header, sidebar and main panel slots
      rooms/
        CreateRoomForm.jsx
        MyRoomList.jsx
        PublicRoomList.jsx
      presence/
        OnlineUsers.jsx
        TypingIndicator.jsx
      messages/
        MessagePanel.jsx   # history, live list, composer, autoscroll, scroll position
        MessageItem.jsx    # renders message text as React children
        MessageComposer.jsx
    pages/
      LoginPage.jsx
      RegisterPage.jsx
      ChatPage.jsx         # rooms and messages state, socket events, presence, typing, unread
      AuthPages.module.css # shared login/register styles
    styles/
      tokens.css           # colors, type scale, spacing
      base.css             # reset and shared element defaults
    App.jsx                # route tree with layout guards
    main.jsx               # BrowserRouter + AuthProvider + SocketProvider
```

Each chat component keeps its own `*.module.css` next to the JSX file.

## Getting started

### Prerequisites

- Node.js 24+ (the generated Prisma Client is TypeScript and is run via Node's built-in type stripping)
- PostgreSQL running locally (default port `5432`)
- A database and a user with the `CREATEDB` privilege (needed by `prisma migrate dev` for the shadow database)

### Setup (server)

```bash
git clone https://github.com/Pjontka1/chat-app.git
cd chat-app/server
npm install
```

Create a `.env` file based on `.env.example` and fill in your own database credentials:

```bash
cp .env.example .env
```

Generate a random `JWT_SECRET` and paste it into `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Make sure `CLIENT_URL` matches the Vite origin (default `http://localhost:5173`). Express CORS and Socket.IO CORS both use this exact value with `credentials: true`.

Run migrations and generate the Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the development server:

```bash
npm run dev
```

The server runs on `http://localhost:3000` by default. REST and Socket.IO share this port.

### Setup (client)

In a second terminal:

```bash
cd chat-app/client
npm install
cp .env.example .env
```

`.env` must set `VITE_API_URL` to the API origin (default `http://localhost:3000`). The client fails fast at startup if this variable is missing or empty. The Socket.IO client uses the same origin.

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`. Keep both processes running while developing.

To try live chat, typing and unread counters, use two separate sessions (a normal window and a private window, or two browsers). Two tabs of the same browser share the auth cookie, which is useful for checking that one account stays online after one tab is closed.

### Environment variables

#### Server (`server/.env`)

| Variable         | Description                                                  | Example                                                           |
| ---------------- | ------------------------------------------------------------ | ----------------------------------------------------------------- |
| `PORT`           | Port of the API server                                       | `3000`                                                            |
| `CLIENT_URL`     | Frontend origin allowed by Express and Socket.IO CORS        | `http://localhost:5173`                                           |
| `DATABASE_URL`   | PostgreSQL connection string                                 | `postgresql://USER:PASSWORD@localhost:5432/DB_NAME?schema=public` |
| `JWT_SECRET`     | Secret used to sign tokens. Long and random, never committed | (generated, see above)                                            |
| `JWT_EXPIRES_IN` | Token and cookie lifetime **in days**                        | `7`                                                               |
| `NODE_ENV`       | `production` enables the `secure` flag on the cookie         | `development`                                                     |
| `BCRYPT_ROUNDS`  | Optional. Cost factor for password hashing (default `12`)    | `12`                                                              |

#### Client (`client/.env`)

| Variable       | Description                                  | Example                 |
| -------------- | -------------------------------------------- | ----------------------- |
| `VITE_API_URL` | API and Socket.IO origin (no trailing slash) | `http://localhost:3000` |

Vite only exposes variables prefixed with `VITE_` to the browser bundle.

### Scripts

#### Server (`server/`)

| Command       | Description                   |
| ------------- | ----------------------------- |
| `npm run dev` | Start the server with nodemon |
| `npm start`   | Start the server with Node    |

#### Client (`client/`)

| Command           | Description                           |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start Vite on `http://localhost:5173` |
| `npm run build`   | Production build into `dist/`         |
| `npm run preview` | Serve the production build locally    |

## API

All `/rooms` endpoints require authentication (the auth cookie) and return `401` without it.

| Method | Endpoint              | Auth | Description                                                                                                                                                                                                                                                         |
| ------ | --------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/health`             | no   | Checks the server and the database connection. Returns `200` when the database is reachable, `503` otherwise.                                                                                                                                                       |
| POST   | `/auth/register`      | no   | Creates an account. Returns `201` with the user, `400` on invalid data, `409` if username or email is taken. Rate limited by IP.                                                                                                                                    |
| POST   | `/auth/login`         | no   | Logs in with username or email plus password. Sets the auth cookie. Returns `200` with the user, `400` on invalid data, `401` on wrong credentials. Rate limited by IP.                                                                                             |
| POST   | `/auth/logout`        | no   | Clears the auth cookie. Returns `204`.                                                                                                                                                                                                                              |
| GET    | `/auth/me`            | yes  | Returns the currently logged-in user. Returns `401` without a valid cookie.                                                                                                                                                                                         |
| POST   | `/rooms`              | yes  | Creates a room; the creator becomes its `OWNER`. Returns `201` with the room, `400` on invalid data.                                                                                                                                                                |
| GET    | `/rooms`              | yes  | Returns `200` with `myRooms` (rooms the user belongs to) and `publicRooms` (public rooms the user has not joined yet).                                                                                                                                              |
| POST   | `/rooms/:id/join`     | yes  | Joins a public room as `MEMBER`. Returns `201` with the room, `400` on an invalid id, `404` if the room does not exist, `403` if it is private, `409` if already a member.                                                                                          |
| GET    | `/rooms/:id/messages` | yes  | Returns `200` with a page of messages, oldest first, and `hasMore`. Optional `limit` (1–100, default 30) and either `before` or `after` (message id). `400` on an invalid id, query or cursor, `404` if the room does not exist, `403` if the user is not a member. |

Any unknown route returns `404`, malformed JSON in a request body returns `400`, and unexpected server errors return `500` with a generic message. Too many login or register attempts from the same IP return `429` with `{ "message": "Too many requests, try again in 15 minutes" }`.

### Request bodies

```jsonc
// POST /auth/register
{ "username": "ania", "email": "ania@example.com", "password": "..." }

// POST /auth/login (usernameOrEmail may contain either)
{ "usernameOrEmail": "ania", "password": "..." }

// POST /rooms (isPrivate is optional, defaults to false)
{ "name": "General", "isPrivate": false }
```

### Message history pagination and catch-up

```
GET /rooms/1/messages                      # newest 30 messages
GET /rooms/1/messages?limit=50             # newest 50 messages
GET /rooms/1/messages?before=120&limit=30  # 30 messages older than message 120
GET /rooms/1/messages?after=150&limit=30   # 30 messages newer than message 150
```

- `before` is the id of the oldest message the client already has. That message is not returned again.
- The cursor must belong to the requested room, otherwise the response is `400`.
- `after` returns messages newer than the given id, oldest first.
- Sending `before` and `after` together is a `400`.
- `hasMore` is `true` when more messages exist in the requested direction: newer with `after`, older otherwise.

### Response shapes

```jsonc
// user (never includes the password hash)
{ "user": { "id": 1, "username": "ania", "email": "ania@example.com", "createdAt": "..." } }

// room (same shape in every rooms endpoint)
{ "room": { "id": 1, "name": "General", "isPrivate": false, "createdAt": "..." } }

// GET /rooms
{ "myRooms": [ /* rooms */ ], "publicRooms": [ /* rooms */ ] }

// GET /rooms/:id/messages (user is null if the author's account was deleted)
{ "messages": [ { "id": 1, "content": "Hi!", "createdAt": "...", "user": { "id": 1, "username": "ania" } } ], "hasMore": true }

// error
{ "message": "Validation failed", "errors": { "name": ["Room name must be at least 3 characters long"] } }
```

Every error response has a `message`. Validation and conflict errors also include `errors`, an object mapping field names to lists of messages.

## Authentication

1. `register` validates input with Zod, hashes the password with bcrypt and stores the user.
2. `login` finds the user by email (if the identifier contains `@`) or by username, compares the password with the stored hash, then signs a JWT and sends it in an httpOnly cookie named `token`.
3. `requireAuth` middleware reads the cookie, verifies the token, converts the `sub` claim back to a numeric id and puts it in `req.user.id`. Any problem (missing, malformed, tampered or expired token) results in `401`.
4. `logout` clears the cookie using the same options it was set with (minus `maxAge`), otherwise browsers may not remove it.

### Frontend session flow

1. On load, `AuthProvider` calls `GET /auth/me` with `credentials: "include"`. While that request is in flight, `loading` is `true` and route guards show a loading state instead of redirecting.
2. `401` from `/auth/me` means a guest: `user` stays `null`. Other errors are logged; the app does not crash.
3. `login` / `register` / `logout` go through `api/auth.js` → `apiFetch`. Successful login sets `user` in context; register does not (the user is sent to `/login` with a success message in navigation `state`). Logout clears `user`; `ProtectedRoute` then sends the browser to `/login`.
4. `ProtectedRoute` wraps `/`. `GuestRoute` wraps `/login` and `/register`. Neither page calls `navigate` after login or logout; the guards react to `user` changing.
5. `SocketProvider` sits inside `AuthProvider`. After `/auth/me` finishes, a logged-in user connects the socket. Logout disconnects it.

## Rooms

1. `POST /rooms` creates the room and the creator's `OWNER` membership in a single nested write, so both rows are saved in one transaction.
2. `GET /rooms` runs two independent queries in parallel (`Promise.all`): rooms where the user has a membership, and public rooms where the user has none. Private rooms of other users never appear in either list.
3. `POST /rooms/:id/join` validates the id, then checks in order: the room exists (`404`), it is public (`403`), the user is not already a member (`409`). Only then is the membership created.
4. `GET /rooms/:id/messages` validates the params and query, checks that the room exists (`404`) and that the user is a member (`403`), checks the `before` or `after` cursor if there is one (`400`), then returns one page of messages.

### Chat UI

After login, `/` shows a sidebar and a message panel:

- **My rooms** lists rooms the user already belongs to. Selecting one loads the latest 30 messages from `GET /rooms/:id/messages` and joins the Socket.IO room.
- **Public rooms** lists public rooms the user has not joined. **Join** calls `POST /rooms/:id/join`, then reloads both lists and opens the room. A `409` (already a member) is treated as success: the lists refresh and the room opens.
- **Create room** posts `{ name, isPrivate }`. On success the form is cleared, the lists are reloaded and the new room is selected.
- The composer sends `{ roomId, content }` with `sendMessage`. The message appears at once as `Sending...`, the field clears and keeps focus. An empty message is not sent.
- A saved message is marked `Sent`. An error or no ack within 10 seconds marks it `Failed` and shows **Retry**.
- The header shows `Connecting...`, `Connected` or `Disconnected`.
- Loading older messages, and failures while loading, joining or syncing, are shown in the UI.
- Incoming `newMessage` events are merged into the open room's list without duplicate ids.
- **Online users** lists everyone who has at least one open connection.
- While someone else types in the open room, `... is typing...` appears above the composer.
- A badge next to a room in **My rooms** counts new messages from others while that room is not open. Opening the room clears it.
- The message list scrolls to the latest message after the first page loads and after a new message arrives.
- Scrolling near the top loads the next 30 older messages until `hasMore` is `false`. The view stays on the same message.
- If a message author was deleted, the UI shows `Unknown`.
- Message text is rendered as React children (`{message.content}`). The UI does not use `dangerouslySetInnerHTML`, so React escapes HTML in the content.

`ChatPage` owns the rooms state, REST calls and socket events. `ChatLayout` only places the header, sidebar and main panel. Message fetching ignores stale responses when the user switches rooms quickly.

## Socket.IO server

REST stays in place for login, room lists and history. Socket.IO is a second entry point for live messages. Express and Socket.IO share one HTTP server (`http.createServer(app)`), then that server listens on `PORT`.

### Connection auth

`requireSocketAuth` runs on the handshake, before `connection`:

1. Read the raw `Cookie` header (`cookie-parser` does not run on the Socket.IO handshake).
2. Parse it and take the JWT from the `token` cookie.
3. Verify the token and convert `sub` to a positive integer, the same checks as `requireAuth`.
4. Load the user's `username` from the database and reject the connection if the user does not exist.
5. Store both on `socket.data`.

A missing or invalid token rejects the connection. There is no JSON `401` on this path.

### Events

| Direction        | Event            | Payload                        | Result                                                                                |
| ---------------- | ---------------- | ------------------------------ | ------------------------------------------------------------------------------------- |
| client → server  | `joinRoom`       | `roomId`                       | Ack `{ ok: true }` after `socket.join("room:<id>")`, or `{ ok: false, message }`      |
| client → server  | `sendMessage`    | `{ roomId, content }`          | Saves the message, then ack `{ ok: true, savedMessage }`, or `{ ok: false, message }` |
| server → clients | `newMessage`     | saved message with author      | Sent to every socket in `room:<id>`                                                   |
| client → server  | `typing`         | `roomId`                       | Checks membership, then forwards `typing` to the room                                 |
| client → server  | `stopTyping`     | `roomId`                       | Checks membership, then forwards `stopTyping` to the room                             |
| server → clients | `typing`         | `{ roomId, userId, username }` | Sent to the room, except the sending socket                                           |
| server → clients | `stopTyping`     | `{ roomId, userId, username }` | Sent to the room, except the sending socket                                           |
| client → server  | `getOnlineUsers` | none                           | Ack `{ ok: true, onlineUsers: [{ id, username }] }`                                   |
| server → clients | `userOnline`     | `{ id, username }`             | Sent when a user opens their first connection                                         |
| server → clients | `userOffline`    | `{ id, username }`             | Sent when a user closes their last connection                                         |

On connection the server joins the socket to the rooms of all the user's memberships, so `newMessage` from every room reaches the client. `joinRoom` is still used for rooms created or joined during the session.

Socket.IO room names are strings. The server always uses `room:<roomId>` so `join` and `emit` hit the same room.

`joinRoom`, `sendMessage`, `typing` and `stopTyping` check membership with `findRoomMember`. A previous `joinRoom` is not treated as proof. `sendMessage` validates the payload with Zod, trims `content`, rejects an empty string or a string longer than 500 characters, writes the row first, and only then emits `newMessage`. The emitted object contains `id`, `roomId`, `content`, `createdAt` and `user: { id, username }`. REST history still omits `roomId`, because that request is already scoped to one room.

Invalid payloads, a missing membership, a rate-limit hit, or an unexpected handler error all return `{ ok: false, message }` through the ack. The handler catches the error, logs it on the server, and does not crash the process.

## Socket.IO client

`client/src/socket/client.js` creates one socket for `VITE_API_URL` with `withCredentials: true` and `autoConnect: false`. The browser then sends the httpOnly `token` cookie on the handshake. The socket does not connect on import, so `/login` does not start a handshake without a session.

`SocketProvider` waits until auth `loading` is `false`. If `user` is set, it calls `socket.connect()`. Otherwise it calls `socket.disconnect()`. Cleanup also disconnects, which matters in React Strict Mode.

When a room is selected, `ChatPage` emits `joinRoom`, and repeats it on every later `connect`. `SocketProvider` keeps the connection status (`connecting`, `connected`, `disconnected`) from `connect`, `disconnect` and `connect_error`.

### Reconnect and catch-up

1. Before rejoining, the client remembers the id of the last saved message of the open room. Temporary ids are skipped.
2. After a successful `joinRoom` ack it requests `?after=<id>` and repeats until `hasMore` is `false`.
3. The results are merged by `id` and sorted. The list is not cleared. Unsent messages stay at the bottom.

The open panel ignores `newMessage` from other rooms and duplicate `id`s. A separate listener counts messages from other rooms as unread.

The client sends `typing` at most once every 2 seconds and `stopTyping` after 2 seconds of inactivity, after sending, after clearing the input and when switching rooms. A receiver also removes a typing user after 4 seconds without a new event, in case `stopTyping` never arrives.

The online list is fetched with `getOnlineUsers` on every connect, so it is correct after a reload or reconnect. `userOnline` and `userOffline` update it afterwards.

### Optimistic messages

A message is added with a temporary id before the server answers. The ack returns `savedMessage`, which replaces the temporary entry. The sender also receives `newMessage`, and deduplication by real id works whichever arrives first.

### Known limitations

- If the server saves a message but the ack is lost, **Retry** creates a duplicate. A `clientId` stored with the message would prevent this.
- Failed messages are kept only until the user switches rooms or reloads the page.
- Only the open room catches up after a reconnect. Unread counters miss messages sent during the outage.

## Security and validation

Socket events do not pass through Express body parsers, so `joinRoom` and `sendMessage` validate their payloads with Zod in `server/src/schemas/socket.js`:

- `joinRoom`, `typing`, `stopTyping`: `roomId` is coerced to a positive integer.
- `sendMessage`: `roomId` is a positive integer; `content` is a trimmed string, 1 to 500 characters.

A failed parse returns the first field error through the ack. The handler then checks membership. Only after that does `sendMessage` apply the per-user message limit.

`server/src/socket/messageRateLimit.js` keeps an in-memory map of user id to recent send timestamps. A user may send at most 5 messages in 5 seconds, counting every tab of that account. The 6th message in the window is rejected with `{ ok: false, message: "Too many messages" }` and is not saved or broadcast. The map lives in process memory, so a restart clears it and a second server process would not share it.

`POST /auth/login` and `POST /auth/register` use `express-rate-limit`: at most 10 requests per IP in 15 minutes. The limiter returns JSON `{ message }` so the client can parse the error the same way as other API failures.

`helmet()` is mounted on Express and sets standard security headers on REST responses, including `X-Content-Type-Options: nosniff`.

On the client, message content is rendered as text. React escapes it. The app does not use `dangerouslySetInnerHTML`.

## Error handling

- Routes throw an `HttpError` (status, message and optional field errors) instead of building error responses by hand.
- `notFound` turns every unmatched route into an `HttpError` with status `404`.
- `errorHandler` is registered last and turns every error into JSON:
  - `HttpError`: its own status, message and `errors`,
  - malformed JSON body (`entity.parse.failed` from `express.json()`): `400 Invalid JSON`,
  - anything else: the full error is logged on the server, the client only gets `500 Internal server error`.
- Express 5 forwards errors thrown in async route handlers to the error handler automatically, so routes do not need their own `try/catch` unless they handle a specific error.
- Socket handlers wrap `joinRoom` and `sendMessage` in `try/catch`. Unexpected errors are logged with `console.error`. The client gets a generic ack message (`Error in joining room` or `Error in sending message`) instead of a stack trace.
- On the client, `apiFetch` turns non-OK responses into `ApiError` with the same `{ message, errors }` shape. `204 No Content` (logout) returns `null` without calling `response.json()`.
- A failed or timed out `sendMessage` marks that message as `Failed`, with the error text and a **Retry** button.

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
- `Message (roomId, createdAt)`: fetching the latest and older pages of a room's messages

**Referential actions (`onDelete`).**

- Deleting a room deletes its memberships and messages (`Cascade`).
- Deleting a user deletes their memberships (`Cascade`), but their messages stay in the chat history with no author (`SetNull`), so conversations remain readable for other users.

**Single Prisma Client instance.** Each client opens its own connection pool, so one shared instance is created in `src/lib/prisma.js` and imported everywhere.

**Health check returns `503`.** When the database is unreachable the service is temporarily unavailable rather than broken, which is what `503 Service Unavailable` expresses. Hosting platforms use this endpoint to monitor the app. It handles its own error instead of going through the global `500` handler.

**Least-privilege database user.** The app connects with a dedicated user that owns only the project database instead of the `postgres` superuser.

**JWT in an httpOnly cookie instead of `localStorage`.** JavaScript running in the browser cannot read an httpOnly cookie, so an XSS bug cannot steal the token directly. The cookie uses `sameSite: "lax"` and `secure` in production.

**Minimal token payload.** The token contains only the user id (`sub`), nothing sensitive, because a JWT payload is encoded, not encrypted. Everything else is loaded from the database when needed (`/auth/me`). Because `sub` is a string in the token, `requireAuth` converts it back to an integer and rejects anything that is not a valid id.

**One source of truth for the session lifetime.** `JWT_EXPIRES_IN` (days) is converted into both the token's `expiresIn` (seconds) and the cookie's `maxAge` (milliseconds) in a single module, so the cookie can never outlive the token or vice versa.

**Fail fast on configuration.** A missing or empty `JWT_SECRET`, or an invalid `JWT_EXPIRES_IN`, stops the server at startup instead of silently signing tokens with a weak or default secret.

**Identical error for unknown user and wrong password.** `/auth/login` answers `401 Invalid credentials!` in both cases, so the endpoint cannot be used to find out which usernames or emails exist.

**Password hashing with bcrypt.** Passwords are hashed with a configurable cost factor (default 12) and the hash is never selected or returned except for the single comparison during login.

**Room and membership created in one transaction.** A room without an owner would be inaccessible, so `POST /rooms` uses a Prisma nested write: if creating the membership fails, the room is not created either.

**Membership check in a service.** "Is user X a member of room Y?" lives in `src/services/rooms.js` and does not depend on Express (`req`/`res`), so REST routes and Socket.IO handlers share the same lookup. It uses the composite primary key, which is the fastest possible query.

**`404` before `403`.** A missing room is reported as `404` and an existing room the user cannot access as `403`. This reveals that a room with a given id exists, which is acceptable here because IDs are not secret and every access is checked. Some services return `404` for private resources instead to hide their existence.

**Privacy is checked before membership on join.** `join` is only meant for public rooms, so joining a private room is always `403`, even for its owner (who is already a member anyway).

**Joining twice returns `409`, including under a race.** Two parallel join requests can both pass the "already a member?" check. The composite primary key rejects the second insert with Prisma error `P2002`, which is translated into the same `409` instead of a `500`.

**Public rooms list excludes joined rooms.** `publicRooms` contains only rooms the user can still join, so every room appears in at most one of the two lists.

**Latest messages first, then reversed.** Messages are sorted newest first (by `createdAt`, then `id` to break ties), so `take` returns the page closest to the cursor. The page is reversed before sending, so the client gets it in reading order.

**Cursor pagination instead of offset.** New messages arrive while a user reads history. With an offset, each new message shifts the positions, so the next page would repeat rows. A cursor points at a specific message, so new messages do not move it, and the database does not have to skip over all newer pages.

**The cursor is checked against the room.** A `before` id from another room is rejected with `400`. The check runs after the membership check, so non-members learn nothing about a room's messages.

**One extra row for `hasMore`.** The server fetches `limit + 1` messages. If the extra one comes back, older history exists. It is removed before the response, so no separate count query or empty last request is needed.

**One history request at a time.** A scroll event fires many times, so the in-flight flag is a `ref`, which updates immediately. A response for a room that is no longer open is ignored.

**Scroll position is restored before paint.** When older messages are prepended, `useLayoutEffect` adds the growth of `scrollHeight` to `scrollTop`. Browser scroll anchoring is turned off on the list so the correction is not applied twice.

**Message authors are selected field by field.** The author relation is loaded with a nested `select` of `id` and `username` only, so the password hash and email are never sent with messages.

**Room names without a character whitelist.** A room name is a label for humans, not an identifier, so it is only trimmed and limited to 3–20 characters. Spaces and non-Latin letters are allowed; React escapes the text when rendering it.

**Strict boolean for `isPrivate`.** The field is validated as a real boolean, not coerced, because coercion would turn the string `"false"` into `true`.

**Route params and query are validated.** `:id`, `before` and `limit` arrive as strings, so they are coerced to numbers and checked. Ids above the 32-bit integer limit are rejected with `400`, because they do not fit the database column.

**Generic `500` responses.** Unexpected errors are logged in full on the server, but the client only receives `Internal server error`, so database details, file paths and library versions are never leaked.

**CORS with credentials and an explicit origin.** The API and Vite run on different origins (`localhost:3000` vs `localhost:5173`). Cookie-authenticated requests need `credentials: "include"` on the client and `cors({ origin: CLIENT_URL, credentials: true })` on the server. A wildcard origin is not allowed when credentials are enabled. `sameSite: "lax"` still works across ports on `localhost` because they share the same site.

**Separate client `ApiError`.** The frontend must not import server modules (`HttpError`, Zod helpers). The client is built and deployed on its own, so it defines a parallel error class with the same `{ status, message, errors }` shape and maps API error JSON into it inside `apiFetch`.

**Session hydration before route decisions.** After a refresh, `user` starts as `null` while `/auth/me` is in flight. Guards wait on `loading` so authenticated users are not bounced to `/login` for a moment and then bounced back.

**Layout route guards instead of wrapping every page.** `ProtectedRoute` and `GuestRoute` render an `<Outlet />` (or `<Navigate replace />`). Login and logout only update context; navigation follows from the guard reacting to `user`.

**Register redirects to login with navigation state.** Successful registration does not create a session. The client navigates to `/login` with `replace` and a success message in `location.state`, so the back button does not return to the filled form.

**Field-level errors from the API.** Forms keep `error` as `null` or `{ message, errors }` and render the first message under each input via optional chaining. Duplicate username/email (`409`) uses the same field-error shape as validation (`400`).

**Labels and autocomplete on auth forms.** Every input has a matching `<label htmlFor>` / `id` pair. Autocomplete uses `username` / `current-password` on login and `username` / `email` / `new-password` on register so password managers can fill the forms correctly.

**Rooms state stays on the chat page.** Session data lives in `AuthContext`. Room lists, the selected room and message history are local to `ChatPage` and passed down as props. Child components render UI and report events; they do not call the rooms API themselves.

**REST history plus live sockets.** Opening a room loads the latest page over HTTP, and older pages load on scroll. `newMessage` appends live traffic. History is merged with messages already in state by `id`, so a live message that arrives during loading is not lost or duplicated. After a reconnect, the open room is filled in with `after` requests.

**Ignore stale message responses.** Switching rooms quickly can finish the first request after the second. The messages effect sets a `cancelled` flag in its cleanup and writes state only if that request is still current.

**CSS tokens and modules.** Shared colors, type and spacing live in `styles/tokens.css`. Component look lives in colocated CSS modules so class names stay local to each piece of the chat UI.

**One HTTP server for Express and Socket.IO.** `app.listen` is replaced with `http.createServer(app)` so both protocols share `PORT`. Socket.IO needs its own CORS options (`origin: CLIENT_URL`, `credentials: true`); Express CORS does not cover the handshake.

**Socket auth reads the handshake cookie.** The browser sends the httpOnly `token` cookie, but `req.cookies` is not available on the handshake. The server parses `socket.handshake.headers.cookie` and reuses `verifyToken`. The user id lives on `socket.data.userId` for later events.

**Save first, then broadcast.** `sendMessage` writes the row, then emits `newMessage`. If the insert fails, nothing is broadcast. Offline clients still recover the message later from REST history.

**Membership is checked on every socket event.** Joining a Socket.IO room only controls who receives broadcasts. It is not authorization. `joinRoom` and `sendMessage` both call `findRoomMember` and refuse non-members.

**One client socket, connected only with a session.** The client socket is created once with `autoConnect: false`. `SocketProvider` connects after login and disconnects after logout, so a guest page does not open a handshake.

**Live messages are filtered by `roomId`.** The socket is in all of the user's rooms. The open panel ignores events from other rooms and duplicate ids, and those from other rooms feed the unread counters.

**Presence counts sockets per user.** One user can have several tabs, so the server stores a count for each `userId`. Only the first connection announces `userOnline` and only the last disconnect announces `userOffline`. The map lives in process memory, so it works with a single server instance.

**Typing events are throttled, not saved.** They are temporary, so they never touch the database. Throttling shows the indicator as soon as typing starts without emitting on every key.

**Unread counters live on the client.** They are not stored in the database, so messages sent while a user is logged out are not counted. Persisting them would need a last-read message per room member.

**Composer state stays on the chat page.** The draft and the message list live in `ChatPage`. The composer only renders the field and reports submit.

**Catch-up by message id, after rejoining.** The last known id is read before `joinRoom`, so a live message cannot move it past the gap. The request runs after the ack, so nothing falls between the query and joining the room.

**Socket payloads are validated with Zod.** Express middleware does not see Socket.IO events. `joinRoom` and `sendMessage` parse their own payloads and reject bad types, empty content and messages over 500 characters through the ack.

**Socket handlers catch their own errors.** An unexpected exception in `joinRoom` or `sendMessage` is logged on the server. The client receives a generic ack failure, and the process keeps running.

**Message rate limit is per user, in memory.** The limit keys on `userId`, not `socket.id`, so opening a second tab does not double the allowance. Five messages in five seconds is enough for normal chat and blocks a tight spam loop. The store is a process-local `Map`, which is enough for a single local server.

**Auth routes are rate limited by IP.** Login and register are the unauthenticated write endpoints, so they use `express-rate-limit` before the route handler. The JSON error body matches the rest of the API.

**Helmet on Express.** REST responses get standard security headers. Socket.IO handshakes are a separate path; membership checks and JWT auth still apply there.

**React renders message text.** Content is inserted as children, not as HTML. That keeps a message such as `<script>` visible as text instead of running in the page.
