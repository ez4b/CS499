# UE Connect

UE Connect is a campus social app for University of Evansville students. It helps students find other students to do things with: study groups, pickup games, meals, workouts, and campus events. A student can post an activity, browse and join activities posted by others, see who is going, message the host or the group, and connect with students they meet.

It is a full-stack application: a **React** frontend, a RESTful **Node.js/Express** API, and a **SQLite** database.

- **Live frontend (demo mode):** https://ez4b.github.io/CS499/
  GitHub Pages can only host static files, so the live site runs with sample data in the browser (a yellow banner says so). The full version with the database runs locally; see [Setup](#setup-and-run-instructions).
- **Earlier milestones:** the original Milestone 1 proposal and the Milestone 2–3 notes are in [docs/PROJECT_HISTORY.md](docs/PROJECT_HISTORY.md).

## Screenshots

| Sign in | Home | Explore | Activity details |
| --- | --- | --- | --- |
| ![Sign-in screen with email and password fields and sample accounts](docs/screenshots/sign-in.png) | ![Home screen with quick-access counts, Up next, and suggestions](docs/screenshots/home.png) | ![Explore screen with search, category chips, and activity cards](docs/screenshots/explore.png) | ![Basketball Night details with capacity bar, group chat, and who's going](docs/screenshots/activity-details.png) |

| New activity (validation) | Group chat | Profile |
| --- | --- | --- |
| ![New activity form showing inline error messages](docs/screenshots/new-activity-validation.png) | ![Basketball Night group chat with messages from several students](docs/screenshots/group-chat.png) | ![Profile with interests, connect requests, and connections](docs/screenshots/profile.png) |

![Manage activity on desktop: capacity, who joined and when, group chat, Edit and Cancel buttons](docs/screenshots/manage-activity-desktop.png)

## Technologies Used

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, plain CSS (mobile-first, based on our CS 350 Figma prototype) |
| Backend | Node.js 22, Express 5, cors, dotenv |
| Database | SQLite through Node's built-in `node:sqlite` module (no separate database server to install) |
| Security | bcryptjs (password hashing), random session tokens stored as SHA-256 hashes |
| Testing | Node's built-in test runner (`node:test`), oxlint for the frontend |
| Deployment | GitHub Pages (frontend) with the `gh-pages` package |

**About the database:** the course examples use PostgreSQL. Milestone 3 allowed another DBMS, and I chose SQLite because it needs no server or password setup, so anyone can run the project by cloning it. All queries use parameterized `?` placeholders, foreign keys are enforced, and the schema and seed data are in code (`server/src/db/`).

## Features

| Area | What a student can do |
| --- | --- |
| **Account** | Create an account with a UE email (`@evansville.edu`) and password, sign in, and sign out. Passwords are hashed with bcrypt. |
| **Home** | See counts of what they're hosting and joined, their connections, and unread notifications. Also **Up next**, suggestions that match their interests ("Because you like Basketball") with one-tap Join, what's happening this week, campus events, and people they may know. |
| **Explore** | Search and filter activities by category, see campus events, use a simple campus map, and search for students by name, major, or interest. |
| **Activities (full CRUD)** | **Create** an activity (title, category, date and time, location, available spots, description). **Read** the list and details (host, participants, spots left). **Update** it with Edit. **Delete** it with Cancel, which marks it canceled so people who joined can still see what happened. Join and leave, with a participant limit and an Undo. My activities has Hosting, Joined, and Past tabs. |
| **Messages** | Direct messages and a group chat for each activity (only the host and participants can see it). |
| **Connections** | Send a connect request, cancel it, accept or decline incoming requests, and remove a connection. |
| **Notifications** | Someone joined or left your activity, the host changed or canceled an activity you joined, new messages, and connect requests. Unread items are highlighted, with **Mark all as read** and **Clear all**. |
| **Profile and settings** | Edit name, class year, major, bio, and interests. Privacy settings: show in search, show interests, show joined activities, allow direct messages. Notification preferences. The server enforces these settings. |
| **Campus events** | Browse upcoming sample events and mark yourself **Interested**. |

Every screen handles loading, errors (with **Try Again**), empty lists, and success messages. Forms are validated in the browser **and** on the server.

## Project Structure

```
UE-Connect/
├── client/                 React app (Vite)
│   └── src/
│       ├── App.jsx         Shows the sign-in screen or the app
│       ├── MainApp.jsx     Navigation and shared state for the signed-in app
│       ├── api/            fetch wrapper (client.js) and one file per API area
│       ├── hooks/          Custom hooks that load and save data (useActivities, useAuth, ...)
│       ├── components/     Reusable pieces (ActivityCard, ActivityForm, PersonRow, ...)
│       ├── views/          One file per screen (Home, Explore, ActivityDetails, ...)
│       ├── data/           Sample data for demo mode, and fixed lists (categories, locations)
│       └── utils/          Date formatting and other helpers
├── server/                 Express API
│   ├── src/
│   │   ├── index.js        Starts the server and prepares the database
│   │   ├── app.js          Express setup: CORS, JSON body parsing, routes, error handlers
│   │   ├── routes/         HTTP handlers (activities, auth, users, connections, conversations, notifications, events)
│   │   ├── models/         All SQL queries (parameterized)
│   │   ├── validation/     Server-side input checks
│   │   ├── middleware/     requireAuth (sign-in check) and error handlers
│   │   └── db/             Connection, schema (tables), seed data, settings defaults
│   ├── scripts/init-db.js  npm run db:init / db:reset
│   └── tests/              Automated API tests
└── docs/                   Screenshots, UI sketches, project history
```

## Setup and Run Instructions

### Prerequisites

- **Node.js 22.13 or newer** (needed for the built-in `node:sqlite` module). Check with `node -v`.
- **npm** (comes with Node.js) and **Git**.
- Nothing else: SQLite is built into Node, so there is no database server to install.

### 1. Get the code and install dependencies

```bash
git clone https://github.com/ez4b/CS499.git
cd CS499/UE-Connect

cd server
npm install
cd ../client
npm install
```

### 2. Set the environment variables

```bash
cd ../server
cp .env.example .env        # Windows Command Prompt: copy .env.example .env
```

| Variable (`server/.env`) | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port the API listens on |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Website allowed to call the API (CORS). Local Vite ports are always allowed in development. |
| `DB_FILE` | `data/ue-connect.db` | Where the SQLite file is created |

The frontend reads `VITE_API_URL` from `client/.env.development`, which is already set to `http://localhost:5000/api`. There are no secret keys: `.env` is in `.gitignore` and only `.env.example` is committed.

### 3. Create and seed the database

```bash
npm run db:init       # in server/: creates the tables and loads the sample data
```

This creates `server/data/ue-connect.db` with 9 sample students, 10 activities, messages, connections, notifications, and 3 campus events. The server also does this automatically the first time it starts.

`npm run db:reset` deletes everything and reloads fresh sample data. Sample dates are relative to the day you seed, so run it again if the sample activities have moved into the past.

### 4. Start the backend and the frontend (two terminals)

```bash
# Terminal 1 – API + database
cd UE-Connect/server
npm run dev           # http://localhost:5000/api
```

```bash
# Terminal 2 – React app
cd UE-Connect/client
npm run dev           # open http://localhost:5173/CS499/
```

### 5. Sign in

Tap one of the sample students on the sign-in screen, or type their email with the password **`ueconnect123`** (for example `bn000@evansville.edu` for Bakhrom N. or `rs001@evansville.edu` for Roman S.). You can also create your own account. To try features between two students, sign in as a different student in a private window.

**Check it's using the database:** there is no yellow "Demo mode" banner, and http://localhost:5000/api/health shows `{"api":"ok","database":"ok", ...}`.

**Troubleshooting:** "Could not reach the UE Connect API" means the server in Terminal 1 isn't running. "Port 5000 already in use" means an old server is still running; close it first.

## API Documentation

Base URL: `http://localhost:5000/api`. Requests and responses are JSON. Except `/health`, `/auth/login`, and `/auth/register`, every route needs the header `Authorization: Bearer <token>`, using the token returned by sign-in.

Errors always look like this, and never include stack traces or internal details:

```json
{ "error": "Please fix the highlighted fields.", "details": { "title": "Title is required." } }
```

`details` is only included for validation errors. Status codes: **200** OK, **201** created, **204** no content, **400** invalid input, **401** not signed in or wrong password, **403** not allowed (for example, editing someone else's activity), **404** not found, **409** conflict (for example, the activity is full or you already joined), **500** unexpected server error.

### Auth

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Create an account (password hashed with bcrypt) and sign in |
| POST | `/auth/login` | Sign in with UE email and password |
| POST | `/auth/logout` | End this session |

```http
POST /api/auth/login
{ "email": "bn000@evansville.edu", "password": "ueconnect123" }

200 OK
{ "token": "9f2c…(64 hex characters)",
  "user": { "id": 1, "name": "Bakhrom N.", "email": "bn000@evansville.edu", "classYear": "Senior",
            "major": "Computer Science", "bio": "…", "interests": ["Basketball", "Coding", "Soccer"] },
  "settings": { "showInDiscovery": true, "showInterests": true, "...": "..." } }

401 Unauthorized   { "error": "Incorrect email or password." }
```

### Activities (main data type, full CRUD)

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| GET | `/activities` | List activities with host and participants. Optional `?status=active`, `?category=Sports`, `?search=gym` | 200 |
| GET | `/activities/:id` | One activity | 200 |
| POST | `/activities` | Create (you become the host) | 201 |
| PATCH | `/activities/:id` | Edit some or all fields (host only) | 200 |
| DELETE | `/activities/:id` | Cancel (host only). Sets `status = 'canceled'` and notifies participants | 200 |
| POST | `/activities/:id/join` | Join | 201 |
| DELETE | `/activities/:id/join` | Leave | 200 |

```http
POST /api/activities
Authorization: Bearer <token>
{ "title": "Ping Pong at Hale Hall", "category": "Sports", "date": "2026-12-10", "time": "19:00",
  "location": "Hale Hall", "description": "Casual games, paddles provided.", "maxParticipants": 4 }

201 Created   (Location: /api/activities/11)
{ "id": 11, "title": "Ping Pong at Hale Hall", "category": "Sports", "date": "2026-12-10", "time": "19:00",
  "location": "Hale Hall", "description": "Casual games, paddles provided.", "maxParticipants": 4,
  "status": "active", "host": { "id": 1, "name": "Bakhrom N.", "classYear": "Senior", "major": "Computer Science" },
  "participants": [], "going": 1, "spotsLeft": 3 }

400 Bad Request
{ "error": "Please fix the highlighted fields.", "details": { "date": "Date cannot be in the past." } }
```

```http
PATCH /api/activities/11    { "time": "19:30", "maxParticipants": 6 }     -> 200 with the updated activity
DELETE /api/activities/11                                                 -> 200 with "status": "canceled"
POST /api/activities/1/join                                               -> 201, or 409 { "error": "This activity is full." }
```

Server-side rules: the title is 1–60 characters, the category comes from a fixed list, the date is real and not in the past, and the time is in HH:MM format. The group size is 2–50, including the host, and can't be lowered below the number already going. The host can't join their own activity, a student can't join twice, and nobody can join a canceled or past activity. Joining runs in a transaction, so the limit can never be exceeded.

### Other endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | API and database status |
| GET | `/users` | Student directory (follows each student's privacy settings) |
| GET / PATCH | `/users/me` | Your account; update name, class year, major, bio, interests |
| GET / PATCH | `/users/me/settings` | Privacy and notification settings, e.g. `{ "showInterests": false }` |
| GET | `/users/:id` | Another student's public profile and your connection status with them |
| GET | `/connections` | Your connections and requests (`connected`, `pending`, `incoming`) |
| POST | `/connections` | Send a request `{ "userId": 2 }` → 201 |
| POST | `/connections/:userId/accept` | Accept an incoming request |
| DELETE | `/connections/:userId` | Cancel, decline, or remove |
| GET | `/conversations` | Your group chats and direct conversations, with the last message |
| GET / POST | `/conversations/direct/:userId` | Direct message history, or send `{ "text": "Hi!" }` → 201 (403 if they turned off direct messages) |
| GET / POST | `/conversations/activity/:activityId` | Group chat history, or send (403 unless you're the host or a participant) |
| GET | `/notifications` | `{ "notifications": [...], "unreadCount": 2 }` |
| PATCH | `/notifications/:id` | Mark read or unread `{ "read": true }` |
| POST | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications` | Clear all |
| GET | `/events` | Upcoming campus events, with `interestedCount` and whether you're interested |
| POST / DELETE | `/events/:id/interest` | Mark or unmark yourself as interested |

## Database Overview

The schema is in `server/src/db/schema.js` and the sample data is in `server/src/db/seed.js`. `npm run db:reset` recreates the whole database from them. Foreign keys are enforced with `PRAGMA foreign_keys = ON`.

```mermaid
erDiagram
    users ||--o{ activities : hosts
    users ||--o{ activity_participants : joins
    activities ||--o{ activity_participants : has
    users ||--o{ user_interests : picks
    users ||--o{ user_settings : sets
    users ||--o{ sessions : "signs in"
    users ||--o{ connections : "requests / receives"
    users ||--o{ messages : sends
    activities ||--o{ messages : "group chat"
    users ||--o{ notifications : receives
    activities ||--o{ notifications : about
    campus_events ||--o{ event_interests : has
    users ||--o{ event_interests : marks
```

| Table | Key columns | Relationships and rules |
| --- | --- | --- |
| **users** | `id` (PK), `name`, `email` (UNIQUE), `class_year`, `major`, `bio`, `password_hash` | `class_year` must be one of 5 values. Only the bcrypt hash of the password is stored. |
| **activities** | `id` (PK), `title`, `category`, `date`, `time`, `location`, `description`, `max_participants`, `status`, `host_id` | `host_id` → users. CHECK constraints on lengths, category, size (2–50), and status (`active` / `canceled`). |
| **activity_participants** | PK (`activity_id`, `user_id`), `joined_at` | Join table between users and activities. The composite key stops anyone joining twice. |
| **user_interests** | PK (`user_id`, `interest`) | → users. The interest must come from a fixed list. |
| **user_settings** | PK (`user_id`, `setting_key`), `enabled` | → users. Only settings that differ from the defaults are stored. |
| **sessions** | `token_hash` (PK), `user_id`, `expires_at` | → users. Only a SHA-256 hash of each token is stored. Sessions last 7 days. |
| **connections** | `id` (PK), `requester_id`, `addressee_id`, `status` (`pending` / `accepted`) | Both → users. UNIQUE (requester, addressee), and a student can't request themselves. |
| **messages** | `id` (PK), `sender_id`, `recipient_id` **or** `activity_id`, `body`, `created_at` | A CHECK makes a message either a direct message or a group-chat message, never both. |
| **notifications** | `id` (PK), `user_id`, `type`, `message`, `actor_id`, `activity_id`, `is_read` | → users and activities. The server creates them, unless the student turned that type off. |
| **campus_events** | `id` (PK), `title`, `date`, `time`, `location`, `organizer`, `description` | Sample events. |
| **event_interests** | PK (`event_id`, `user_id`) | Join table between users and events for "Interested". |

## Security

- **SQL injection:** every query uses `?` placeholders (`server/src/models/`). User input is never pasted into SQL.
- **Server-side validation** for every route that accepts input (`server/src/validation/`), on top of the checks in the React forms.
- **Passwords** are hashed with bcrypt (cost 10) and never stored, logged, or returned. A wrong password and an unknown email get the same error message.
- **Sessions:** a random 32-byte token per sign-in. Only its SHA-256 hash is stored, and it expires after 7 days. Logging out deletes the session.
- **Authorization:** only the host can edit or cancel an activity, only members can read a group chat, and privacy settings decide what other students can see.
- **Secrets:** `.env` is ignored by Git, and only `.env.example` is committed. There are no API keys.
- **CORS:** only `CLIENT_ORIGIN` and local development ports may call the API.
- **Errors:** unexpected errors are logged on the server, and the client only gets a generic message.

## Accessibility

- Semantic HTML: `header`, `nav`, `main`, `section`, `article`, headings in order, and real `button`s for actions.
- Every form input has a `<label>` (or `aria-label` for the search and message boxes). Error messages appear next to the field.
- Visible keyboard focus (`:focus-visible`), toggles are real checkboxes, dialogs close with Escape, and decorative icons are hidden from screen readers.
- There are no content images; avatars use initials. README screenshots have alt text.
- I checked the main screens on phone and desktop sizes with **axe-core**. It found 0 violations after I added a `main` landmark to the sign-in page and a heading to Explore.

## Testing

### Automated tests

```bash
cd UE-Connect/server
npm test
```

There are **37 API tests** in `server/tests/`, using Node's built-in test runner. Each test file starts the real Express app on a temporary SQLite database (see `tests/testServer.js`), signs in as sample students with the real login route, and sends real HTTP requests. Your own `data/ue-connect.db` is never touched, and the temporary database is deleted afterwards.

- `activities.test.js` (19): listing and filters, getting one activity (400 and 404 cases), create with validation errors and malformed JSON, edit (host only), join and leave, duplicate joins, the participant limit, cancel as a soft delete, and foreign keys.
- `social.test.js` (18): login and wrong passwords, routes that need a token, bcrypt hashing on register, logout, campus events, profiles and privacy, connections between two students, direct and group messages with permissions, and notifications (including preferences and read/unread).

The frontend is checked with `cd client && npm run lint && npm run build`.

### Manual test plan

Run locally with `npm run db:reset` first. Last run: December 7, 2026, with both servers running.

| # | Workflow | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| 1 | Sign in | Enter `bn000@evansville.edu` with a wrong password, then `ueconnect123` | Wrong password shows "Incorrect email or password."; the right one opens Home | Pass |
| 2 | Create account | Create an account, leave fields empty, then fill them in with a password of 8+ characters | Inline errors, then signed in to the new account | Pass |
| 3 | Read from DB | Open Home and Explore | Activities, events, and people load; no demo banner | Pass |
| 4 | Create activity | Create → fill the form → Post activity | "Activity posted" screen; the activity appears on Home and Explore | Pass |
| 5 | Persistence | After step 4, refresh the page and restart the server | The activity is still there | Pass |
| 6 | Validation | Create → press Post with an empty form | Red messages under title, category, location, and description; nothing saved | Pass |
| 7 | Update activity | Manage activity → Edit → change the time → Save changes | "Activity updated"; new details shown after a refresh | Pass |
| 8 | Delete (cancel) | Manage activity → Cancel activity → confirm | Marked canceled and moved to My activities → Past; participants are notified | Pass |
| 9 | Join / leave | Open Basketball Night → Join, then Leave → Undo | Count goes 3 → 4 → 3 → 4 of 6; "You're going" banner | Pass |
| 10 | Group chat | Join an activity → Group chat → send a message | The message appears and is still there after a refresh | Pass |
| 11 | Connections (2 students) | As Bakhrom, connect with Roman. In a private window as Roman, accept | Roman sees the request; Bakhrom gets "accepted" within about 10 seconds and Roman shows as Connected | Pass |
| 12 | Notifications | As Roman, edit Basketball Night. As Bakhrom, open the bell | "Roman S. updated Basketball Night"; tapping it marks it read and opens the activity | Pass |
| 13 | Privacy | Turn off "Show my interests", then view that profile as another student | Interests are hidden ("keeps their interests private") | Pass |
| 14 | Errors | Stop the API server and reload | "Couldn't load activities" with a Try Again button | Pass |
| 15 | Sign out | Profile → Sign out → confirm | Back to sign-in; the old session token no longer works | Pass |
| 16 | Responsive | Use a phone width (390px) and a desktop width | Bottom navigation on phones and header navigation on desktop; no sideways scrolling | Pass |

## Known Issues and Future Improvements

- **No hosted backend.** The GitHub Pages site runs in demo mode with sample data. Hosting the API (for example on Render with a managed PostgreSQL database) would make the public link fully functional.
- **SQLite instead of PostgreSQL.** This works well for one server. Moving to PostgreSQL would mean replacing the model functions with `pg` queries; the routes and the frontend wouldn't need to change.
- **Session token in localStorage.** This is simple, but readable by scripts on the page. An httpOnly cookie would be safer.
- **No real UE single sign-on and no password reset.** Accounts use a UE email address and a password, and the email isn't verified.
- **Updates use polling.** New messages and notifications appear within about 5–15 seconds; WebSockets would make them instant.
- **Sample data dates age.** Run `npm run db:reset` to bring the sample activities back to upcoming dates.
- **Future ideas:** activity reminders, profile photos, editing or deleting messages, reporting or blocking students, and an admin view for adding campus events.

## AI Use Statement

I used **Claude** (Anthropic's AI assistant, through Claude Code in VS Code) throughout this project. It wrote a large share of the code, tests, and documentation from my requirements and feedback, and helped me debug. I reviewed the changes, ran the app and the tests myself, and asked it to explain any part I didn't understand.

- **What I used it for:** turning our Figma prototype into React components, setting up the Express routes and SQLite schema, writing the API tests, adding bcrypt password hashing and session tokens, running accessibility checks, and writing this README.
- **What I learned from it:**
  - How the React app reaches the backend: `fetch` in `client/src/api/client.js`, the `VITE_API_URL` setting, and CORS.
  - Why the tests use a temporary database (they set `DB_FILE` before the app loads).
  - Why parameterized queries prevent SQL injection.
  - How to diagnose problems like the "Could not reach the API" error, which turned out to be a CORS port mismatch when Vite moved to port 5174.
- **What I did myself:** chose the project idea and features (Milestone 1 proposal), designed the Figma prototype with my CS 350 team, and decided on the scope and the database. I also ran and used the app throughout development, and reported problems I found, like the CORS error above.
- **Testing:** the manual test plan was run against the local app. Claude also wrote browser-automation scripts to repeat those workflows, and ran the axe-core accessibility scan.
