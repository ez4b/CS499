# UE Connect

## 1. Project Title

UE Connect

## 2. Project Description

UE Connect is a campus app for University of Evansville students that helps them find other students to do things with. A lot of times a student wants to study, get food, work out, play a sport, or go to a campus event, but nobody they know is free or interested at that time. It can also be hard to meet people outside of your own friend group, especially if you are new to campus or your schedule does not line up with your friends' schedules.

With UE Connect, a student can post an activity, like a pickup basketball game at Carson Center or a study group at the library, and other students can find it and join. Users will be able to set up a profile with their interests, browse and search activities posted by other students, create their own activities, join or leave activities, see who is hosting and who else is going, and message other students about an activity. The goal is to make it easier to find someone to do something with and to meet new people at UE.

## 3. Target Users

The main users are University of Evansville students, especially undergraduates who live on or near campus. These are students who:

- Want a study partner or study group for a class or before an exam.
- Want someone to eat with instead of going to the dining hall alone.
- Want a workout partner or enough people for a pickup game.
- Want to go to a campus event but do not want to go alone.
- Want to meet people outside their current friend group, such as first-year students, transfer students, or students whose friends have different schedules.

What these students need is a simple way to see what other students are doing right now or soon, decide if they want to join, and talk to the people involved before showing up. Since the app is only for UE students, everyone using it goes to the same school and the activities are all on or around campus.

## 4. Core Features

1. **User profiles and interests:** Users can create a basic profile with their name, class year, and a short bio, and pick interests such as study, sports, food, fitness, and events. Users can edit their profile later.

2. **Browse and search activities:** Users can view a list of upcoming activities posted by other students. They can search by keyword and filter by category, and open an activity to see its details.

3. **Create and manage activities:** Users can create an activity by entering a title, category, date and time, location, description, and the number of people needed. The host can edit the activity or cancel it.

4. **Join and leave activities:** Users can join an activity if there are open spots and leave it if their plans change. The activity page shows the host, the students who are attending, and how many spots are left. Users can see the activities they are hosting and the ones they have joined.

5. **Messaging:** Users can message the host of an activity and send messages in a group chat for an activity they joined. This lets students ask questions or coordinate details before meeting up.

## 5. Project Scope

I think this project can be finished in about eight weeks because the main idea is simple: students post activities and other students join them. Most of the work is standard create, read, update, and delete operations on users, activities, and participants. Messaging adds some extra work, but I plan to keep it basic (sending and viewing messages, without live typing indicators or read receipts). I am not trying to build a full social network.

**Essential functionality:**

- User accounts (sign up and log in)
- Creating and editing a profile with interests
- Viewing, searching, and filtering activities
- Creating, editing, and canceling activities
- Joining and leaving activities, with a participant limit
- Viewing the host and the list of attending students
- A "My Activities" view for activities the user is hosting or has joined
- Basic messaging with the host and with other participants

**Optional / stretch features:**

- Campus events tab with UE events listed alongside student activities
- Interactive campus map showing where activities are happening
- Notification settings and alerts for reminders, activity changes, and new messages
- More detailed privacy settings (hiding interests or joined activities, turning off direct messages)
- Profile photos
- Signing in with the actual UE university account instead of a regular account
- Live (real-time) chat updates
- Showing past activities

I will only work on these after the essential features are working.

**Expected challenges:**

- **User accounts and authentication:** Making sure users log in securely and that each request is tied to the right user.
- **Authorization:** Only the host should be able to edit or cancel an activity, and only participants should be able to see an activity's group chat.
- **Participation state:** Keeping the participant count correct, making sure an activity cannot go over its limit, and handling cases like a user leaving or an activity being canceled.
- **Messaging:** Deciding how to organize direct messages versus activity group chats, and how often to check for new messages.
- **Database relationships:** Users, activities, participants, and messages are all connected, so the relationships need to be set up carefully.
- **Validation:** Checking inputs like dates in the past, empty fields, and invalid participant limits on both the frontend and backend.

## 6. Initial UI Sketch

The sketches below show the overall layout and main screens of the app. They are not a final design, and some details will probably change once I start building the interface. The sketches also cover some ideas that I am treating as stretch goals (the campus events tab, campus map, privacy settings, and notification settings), so not everything shown is part of the essential features listed above.

The app uses a bottom navigation bar with five tabs: **Home**, **Explore**, **+** (create activity), **Messages**, and **Profile**.

### Page 1: Core activity flow

![UE Connect UI sketch, page 1: Welcome, Set Up Profile, Home, Activity Details, Create Activity](docs/ui-sketch-page1-core-flow.png)

- **Welcome:** Sign-in screen. The app is limited to UE students.
- **Set Up Profile:** First-time setup where the user enters their name and class year and picks interests.
- **Home:** Search bar, filter buttons, and a list of activity cards. Tapping a card opens the activity details.
- **Activity Details:** Shows the title, time, location, open spots, host, attending students, and description, with buttons to join the activity or message the host.
- **Create Activity:** Form with title, category, date and time, location, number of people needed, and description.

### Page 2: Explore, messages, and profile

![UE Connect UI sketch, page 2: Explore (Activities, Events, Map), Messages, Profile](docs/ui-sketch-page2-explore-messages-profile.png)

- **Explore (Activities tab):** Search and browse all activities.
- **Explore (Events and Map tabs):** Campus events list and campus map. *(Stretch goals)*
- **Messages:** List of activity group chats and direct messages, plus a button to start a new message.
- **Profile:** Shows the user's name, class year, and interests, with links to My Activities (hosting, joined, past), Edit Profile, Privacy & Settings, and Notifications.

### Page 3: Profile and settings

![UE Connect UI sketch, page 3: Edit Profile, Privacy Settings, Notification Settings](docs/ui-sketch-page3-profile-settings.png)

- **Edit Profile:** Change display name, class year, bio, and interests.
- **Privacy Settings:** Toggles for profile visibility and messaging. *(Mostly stretch goal; the basic version may only include showing or hiding the profile in search.)*
- **Notification Settings:** Toggles for activity and message alerts. *(Stretch goal)*

## 7. Initial Data Requirements

The application will need to store the following information:

- **Users:** name, UE email, login information, class year, and a short bio.
- **Interests:** the list of interests users can choose from (study, sports, food, fitness, events, etc.).
- **User interests:** which interests each user has selected.
- **Activity categories:** categories used to group and filter activities, such as study, sports, food, and fitness.
- **Activities:** title, category, date and time, location, description, participant limit, host, status (active or canceled), and when it was created.
- **Activity participants:** which users have joined which activities and when they joined.
- **Messages:** sender, message text, and time sent, along with either the recipient (for direct messages) or the activity (for group chats).

Optional features may later need:

- **Campus events:** event name, date and time, location, and description.
- **Notifications:** the user, notification type, message, and whether it has been read.
- **User settings:** privacy and notification preferences.

## Milestone 2: React UI Prototype

An interactive front-end prototype of UE Connect built with React and Vite. It follows the wireframes above and uses mock data and React state. There is no backend, database, or real login yet, so changes reset when the page is reloaded.

### Live Prototype URL

**https://ez4b.github.io/CS499/**

### Setup & Run Instructions

Requirements: Node.js 20.19+ or 22.12+ (required by Vite 8) and npm.

```bash
git clone https://github.com/ez4b/CS499.git
cd CS499/UE-Connect/client
npm install
npm run dev
```

Then open the local URL Vite prints (http://localhost:5173/CS499/).

> **Update (Milestone 3):** `npm run dev` now loads activities from the Express API, so start the server first ([see Milestone 3](#milestone-3-express-api--sqlite-integration)). To run the frontend alone with mock data, use `npm run dev:demo`.

Other commands (run inside `UE-Connect/client`):

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with oxlint |
| `npm run deploy` | Builds the app and publishes `dist/` to the `gh-pages` branch |

### What the prototype can do

- **Home:** search the feed and filter by All / Activities / Events. Click a card to see its details.
- **Activity Details:** join or leave an activity. The count updates (for example 3/8 → 4/8) and you appear in the attendee list. Full activities can't be joined, and you can't join the same one twice. **Message Host** opens a direct chat.
- **Create:** a form with validation (required fields, no past dates, a group size from 2 to 50). New activities show up on Home, in Explore, and under My Activities → Hosting.
- **Explore:** Activities tab with search and category filters, Events tab with sample campus events, and a Map tab. Clicking a campus location on the map lists what is happening there.
- **My Activities:** Hosting, Joined, and Past tabs. Hosts can view participants, edit an activity, or cancel it. Canceled activities move to Past.
- **Messages:** open a conversation, send a message, or start a new direct message.
- **Profile:** Edit Profile (name, class year, bio, interests), Privacy Settings, and Notification Settings, all with working toggles.

### Component Overview

```
client/src/
├── App.jsx              Shared state, navigation, and which view to show
├── main.jsx             Entry point
├── styles.css           All styles (purple/white theme, responsive layout)
├── data/mockData.js     Structured mock data (see below)
├── hooks/
│   ├── useActivities.js     Activity state + join, leave, create, edit, cancel
│   └── useConversations.js  Conversation state + send message, start a direct message
├── utils/helpers.js     Date/time formatting, search matching, spot counts
├── components/          Reusable pieces
│   ├── Navbar.jsx           Top bar on desktop, bottom tab bar on phones
│   ├── ActivityCard.jsx     Activity summary card (used on Home, Explore, Map, My Activities)
│   ├── EventCard.jsx        Campus event card
│   ├── EventDetails.jsx     Event dialog contents with an "Interested" button
│   ├── ActivityForm.jsx     Create/Edit form with validation
│   ├── FormField.jsx        Label + input + error/hint wrapper
│   ├── SearchBar.jsx        Search input with a clear button
│   ├── FilterChips.jsx      Pill buttons (single select or multi-select)
│   ├── Tabs.jsx             Segmented tabs (Explore, My Activities)
│   ├── CampusMap.jsx        Simple CSS campus map with clickable pins
│   ├── ConversationList.jsx / ChatWindow.jsx   Messages UI
│   ├── Toggle.jsx / SettingsList.jsx           Switches and grouped settings
│   ├── Avatar.jsx, PageHeader.jsx, MenuLink.jsx, EmptyState.jsx
│   └── Modal.jsx, Toast.jsx                    Dialogs and confirmation messages
└── views/               One file per screen
    ├── Home.jsx, Explore.jsx, ActivityDetails.jsx
    ├── CreateActivity.jsx, EditActivity.jsx, MyActivities.jsx
    ├── Messages.jsx, Profile.jsx, EditProfile.jsx
    └── PrivacySettings.jsx, NotificationSettings.jsx
```

`App.jsx` keeps the state that several screens share (activities, conversations, profile, and settings) and passes data and handler functions down as props. Navigation uses React state: the five main tabs plus a small history list for the **Back** buttons. React Router isn't needed at this stage.

### Mock Data Structure

All mock data is in `src/data/mockData.js` and follows the data requirements from Milestone 1:

- **users:** `{ id, name, email, classYear, bio, interests[] }`. `CURRENT_USER_ID` marks the logged-in student.
- **interestOptions / activityCategories / classYears:** lists used by the forms and filters.
- **activities:** `{ id, title, category, date, time, location, description, hostId, participantIds[], maxParticipants, status }`. Participants are stored as user ids, and the host counts toward the limit. `status` is `active` or `canceled`.
- **campusEvents:** `{ id, title, date, time, location, organizer, description }`. These are sample events for the prototype, not real UE events.
- **campusLocations:** `{ id, name, x, y }`, where x and y are positions on the simplified map.
- **conversations:** `{ id, type: 'group' | 'direct', name, activityId?, memberIds[], messages: [{ id, senderId, text, time }] }`
- **privacyOptions / notificationOptions:** the settings shown on each settings page, with their default values.

Mock dates are set relative to today, so the sample activities always appear upcoming. Lists are rendered with `.map()` and `.filter()` using each item's `id` as the React `key`.

## Milestone 3: Express API & SQLite Integration

In Milestone 3 the activity features now use real stored data. The React app calls an Express REST API with `fetch`, and the API saves everything in a SQLite database. Browsing, creating, editing, canceling, joining, and leaving activities all read from and write to the database. Changes persist after a page reload and after a server restart.

The assignment allows a database other than PostgreSQL. I chose **SQLite** through Node's built-in `node:sqlite` module, so no database server, password, or extra native package needs to be installed.

### Architecture

```
React (Vite, client/)  --fetch-->  Express API (server/)  --SQL-->  SQLite file (server/data/ue-connect.db)
  useActivities hook                  routes/activities.js            users
  api/activitiesApi.js                models/activityModel.js         activities
                                      validation/                     activity_participants
```

- **client/src/api/client.js** wraps `fetch`. It adds the demo-user header, times out after 8 seconds, retries a failed GET once, and turns error responses into readable messages.
- **client/src/hooks/useActivities.js** loads activities when the app starts, then calls the API for each action and updates React state with the server's response.
- **server/src/routes** handles HTTP. **server/src/models** holds all SQL (parameterized `?` queries only). **server/src/validation** checks request bodies. **server/src/middleware** has the demo user and the JSON error handlers.

### Live Prototype URL

**https://ez4b.github.io/CS499/**

GitHub Pages can only host static files. It can't run Node, Express, or SQLite, and I don't have a hosted backend for this class. The live site therefore runs in **demo mode**: a yellow banner says so, activities come from mock data, and changes reset when the page reloads. The database-backed version runs locally using the steps below.

### Setup & Run Instructions

Requirements: **Node.js 22.13 or newer** (needed for the built-in `node:sqlite` module) and npm.

```bash
git clone https://github.com/ez4b/CS499.git
cd CS499/UE-Connect
```

**1. Backend (terminal 1)**

```bash
cd server
npm install
cp .env.example .env      # Windows (cmd): copy .env.example .env
npm run db:init           # creates the tables and loads sample data
npm run dev               # API at http://localhost:5000/api
```

`npm run db:init` is optional, because the server also creates and seeds the database the first time it starts. Existing data is never overwritten on startup.

**2. Frontend (terminal 2)**

```bash
cd client
npm install
npm run dev               # http://localhost:5173/CS499/
```

Sign in with a demo account (for example `bn000@evansville.edu`, or tap a name on the sign-in screen). `client/.env.development` already points the app to `http://localhost:5000/api`. If the server isn't running, the app shows an error with a **Try Again** button. To run the frontend alone with mock data, use `npm run dev:demo`.

### Database commands (run in `server/`)

| Command | What it does |
| --- | --- |
| `npm run db:init` | Creates any missing tables and adds sample data if the database is empty |
| `npm run db:reset` | Drops all tables and recreates them with fresh sample data |
| `npm test` | Runs the API tests against a temporary database (your data isn't touched) |

The database file (`server/data/ue-connect.db`) is created at runtime and is ignored by git. Only the scripts that build it are committed. Sample dates are relative to the day you seed, so run `npm run db:reset` to get upcoming activities again later.

### Environment variables

**server/.env** (copy from `server/.env.example`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port the API listens on |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin(s) allowed by CORS (comma-separated) |
| `DB_FILE` | `data/ue-connect.db` | SQLite file path, relative to `server/` |
| `DEMO_USER_ID` | `1` | Student the API acts as when no header is sent |

**client** (`client/.env.development`, or override in `client/.env.local`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` in dev; empty in production | API base URL. If it's empty, the app uses demo mode with mock data |
| `VITE_DEMO_USER_ID` | `1` | No longer used. The signed-in student's id is sent instead (see Final Application) |

**Demo user:** at Milestone 3 there was no login, and every request acted as student #1 (Bakhrom N.), identified by the `X-Demo-User-Id` header. The final version adds demo sign-in, which sets this header to the signed-in student. **This is not authentication.** Anyone could change the header, so it only stands in for a signed-in student until real UE sign-in is added.

### API Endpoints

Base URL: `http://localhost:5000/api`. All bodies are JSON. Errors look like `{ "error": "message", "details": { "field": "message" } }`, where `details` is only included for validation errors.

| Method | Endpoint | Purpose | Success | Common errors |
| --- | --- | --- | --- | --- |
| GET | `/health` | API and database status | 200 | 503 if the DB is unavailable |
| GET | `/activities` | List activities with host and participants. Optional `?status=active` or `canceled`, `?category=Sports`, `?search=gym` | 200 | 400 bad filter |
| GET | `/activities/:id` | One activity with its participants | 200 | 400 bad id, 404 |
| POST | `/activities` | Create an activity hosted by the demo user | 201 + `Location` header | 400 validation |
| PATCH | `/activities/:id` | Host edits any of the fields | 200 | 400, 403 not the host, 404, 409 canceled or limit below people going |
| DELETE | `/activities/:id` | Host cancels the activity (soft delete: `status = 'canceled'`) | 200 | 403, 404, 409 already canceled |
| POST | `/activities/:id/join` | Demo user joins | 201 | 404, 409 full, already joined, host, canceled, or past |
| DELETE | `/activities/:id/join` | Demo user leaves | 200 | 404 not joined |
| GET | `/users` | List students (public fields) | 200 | |
| GET | `/users/me` | The current demo user | 200 | 401 unknown demo user |

Example request body for POST (PATCH accepts any subset of these fields):

```json
{
  "title": "Study Group",
  "category": "Study",
  "date": "2026-12-05",
  "time": "19:00",
  "location": "Library",
  "description": "Reviewing for the Calculus II final.",
  "maxParticipants": 6
}
```

The validation rules match the React form:
- `title` is 1–60 characters, `location` is 1–100, and `description` is 1–300.
- `category` must be one of Study, Sports, Food, Fitness, Gaming, or Social.
- `date` must be a real date (YYYY-MM-DD) that isn't in the past, and `time` must be HH:MM.
- `maxParticipants` is a whole number from 2 to 50, including the host.

**Why DELETE cancels instead of removing the row:** students who joined should still see that the activity was canceled, under My Activities → Past. Deleting the row would make it disappear without explanation.

**Participant limit:** the join route checks for open spots and inserts the participant inside a single `BEGIN IMMEDIATE` transaction, so two requests can't both take the last spot.

### Database Tables

Defined in `server/src/db/schema.js`. Foreign keys are enforced with `PRAGMA foreign_keys = ON`.

**users**: students

| Column | Type | Notes |
| --- | --- | --- |
| id | INTEGER | Primary key |
| name | TEXT | Required |
| email | TEXT | Required, unique |
| class_year | TEXT | First-year, Sophomore, Junior, Senior, or Graduate (CHECK) |
| major | TEXT | e.g. "Computer Science" (shown as "Senior · Computer Science") |
| bio | TEXT | Defaults to `''` |
| created_at | TEXT | Defaults to the current time |

**activities**: activities posted by students

| Column | Type | Notes |
| --- | --- | --- |
| id | INTEGER | Primary key |
| title, category, location, description | TEXT | Required, with length/category CHECK constraints |
| date, time | TEXT | `YYYY-MM-DD` and `HH:MM` |
| max_participants | INTEGER | 2–50 (CHECK), includes the host |
| host_id | INTEGER | Foreign key → `users.id` |
| status | TEXT | `active` or `canceled` (CHECK) |
| created_at, updated_at | TEXT | Timestamps |

**activity_participants**: who joined what (join table for a many-to-many relationship)

| Column | Type | Notes |
| --- | --- | --- |
| activity_id | INTEGER | Foreign key → `activities.id` (ON DELETE CASCADE) |
| user_id | INTEGER | Foreign key → `users.id` (ON DELETE CASCADE) |
| joined_at | TEXT | When the student joined |

The primary key is `(activity_id, user_id)`, so the same student can't join an activity twice. The host isn't stored in this table; "people going" is the participant count plus 1. There are also indexes on `activities(date, time)`, `activities(host_id)`, and `activity_participants(user_id)`.

### How the tables support the features

| Feature in the app | API call | Tables used |
| --- | --- | --- |
| Home, Explore, and the Map show upcoming activities | `GET /activities` | activities + users (host) + activity_participants |
| Activity Details (refreshed each time it opens) | `GET /activities/:id` | same |
| Create Activity form | `POST /activities` | insert into activities |
| Edit Activity (My Activities → Edit) | `PATCH /activities/:id` | update activities |
| Cancel Activity | `DELETE /activities/:id` | update activities.status |
| Join / Leave buttons and the "4/8 going" count | `POST` / `DELETE /activities/:id/join` | insert into / delete from activity_participants |
| My Activities (Hosting, Joined, Past) | `GET /activities` | `host_id`, participant rows, `status`, and `date` |

### User feedback in the React app

- **Loading:** a spinner appears while activities load, and buttons say "Joining…", "Leaving…", "Canceling…", or "Saving…" and are disabled while a request runs, which prevents double submits.
- **Success:** a toast message after join, leave, create, edit, and cancel. The Create page also shows a confirmation box with a **View Activity** link.
- **Errors:**
  - If the API can't be reached, the app shows an error panel with **Try Again**.
  - Errors from the server, such as "This activity is full.", appear as red toasts.
  - Server validation errors show up under the matching form fields, and the form keeps what the user typed.
  - After a 409 conflict, the app reloads that activity so the screen matches the database.
- **Invalid forms** are blocked in the browser first, and the server checks the same rules again.

### Testing

**Automated API tests** (`server/tests/activities.test.js`, built-in `node:test`):

```bash
cd server
npm test
```

These 19 tests cover:
- health and listing, the filters, and getting one activity (404 and 400 cases)
- create, including validation errors and malformed JSON
- editing (PATCH), including the host-only rule
- join and leave, including duplicate joins, the host joining their own activity, and the participant limit
- lowering the limit below the number of people going
- cancel as a soft delete, and that canceled activities can't be joined or edited
- foreign-key enforcement

They run against a temporary database file that is deleted afterwards.

**Frontend checks:**

```bash
cd client
npm run lint      # oxlint
npm run build     # production build
```

**Manual end-to-end check:** start both servers, then:
1. Join "Basketball Night": the count goes from 3 of 6 to 4 of 6.
2. Create an activity, edit it, and cancel it from My Activities.
3. Reload the page and confirm the changes are still there.
4. Stop and restart the server and confirm again.
5. Stop the server and confirm the app shows the error panel with **Try Again**.

### Deployment

The frontend is deployed to GitHub Pages with the `gh-pages` package (`base: '/CS499/'` in `vite.config.js`):

```bash
cd client
npm run deploy    # builds, then publishes dist/ to the gh-pages branch
```

The production build has no `VITE_API_URL`, so the live site runs in demo mode. If the API is hosted later, set `VITE_API_URL` to its URL in `client/.env.production`, run `npm run deploy`, and add the Pages origin (`https://ez4b.github.io`) to the server's `CLIENT_ORIGIN`.

### Known limitations

- **The backend isn't hosted.** The database-backed version runs locally, and the GitHub Pages site uses demo mode.
- **No real login.** The app acts as a fixed demo student (`X-Demo-User-Id`), and nothing is secured.
- **Only activities used the database at the end of Milestone 3.** Accounts, profiles, settings, connections, messages, and notifications were added to the database afterwards (see [Final Application](#final-application-complete-ue-connect)).
- **Fixed sample dates.** Seed dates are set when the database is created, so they become "past" over time. `npm run db:reset` refreshes them.
- **Server time zone.** Dates are compared in the server's local time zone, which is fine for a single-campus app.

## Final Application: Complete UE Connect

After Milestone 3, I finished the rest of the features from the Milestone 1 proposal and redesigned the interface around our CS 350 Figma prototype. The Figma screens guided the look and interaction style. The **feature scope comes from the Milestone 1 proposal**, so features the Figma doesn't show (Home, campus events, the map, settings, messaging, and sign-in) are all still here and styled the same way.

When the Express API is running, **every module below is stored in SQLite**. The GitHub Pages site has no server, so it runs the same screens in demo mode with sample data (a yellow banner says so).

### Modules

| Module | What you can do |
| --- | --- |
| **Sign in / Sign up** | Sign in with a UE email, or tap one of the demo accounts. **Create an account** opens a "Set up your profile" form (name, UE email, class year, major, interests). Sign out is under Profile → Account. The session is remembered in the browser. |
| **Home** | Greeting and quick-access tiles (Hosting, Joined, Connections, Unread). **Up next for you**. **Suggested for you**, matched to your interests ("Because you like Basketball") with a one-tap Join. Happening this week, campus events, and **People you may know** (students going to your activities or sharing your interests). |
| **Explore** | Search, then tabs: **Activities** (category chips with icons, Up next, "N activities this week" rows that expand to show who's going and a Join button); **Events** (sample campus events with an Interested button); **Map** (tap a campus spot to see what's happening there); **People** (search by name, major, or interest; filter by Everyone, Connections, or Requests). |
| **Activities** | Details with host, participants, and an "N of M going" bar. Join and Leave (with **Undo**). New activity form with the spots stepper and inline errors. Activity posted screen. **Manage activity** shows who joined and when, plus Edit and Cancel (with a confirmation sheet). My activities has Hosting, Joined, and Past tabs. |
| **Messaging** | Conversation list (activity group chats plus direct messages), message history, and sending. "Message host" on activities, "Message" on profiles, and **New message**. Group chats are limited to the host and participants. |
| **Connections** | Student profiles, **+ Connect → Pending ✕ → Connected**, accept or decline incoming requests, cancel a pending request, and remove a connection (each with a confirmation sheet). Your connection list is on your profile. |
| **Notifications** | Bell with an unread count. Covers someone joining or leaving your activity, a host updating or canceling an activity you joined, new messages, connect requests, and accepted requests. Unread items are highlighted; tapping one marks it read and opens it. **Mark all as read** and **Clear all** are included. |
| **Profile** | Name, class year · major, About, Interests, connect requests, Connections, My activities (Hosting, Joined, Past), Settings, and Account (sign out). Edit profile changes name, year, major, about, and interests. |
| **Settings** | **Privacy:** show my profile in discovery, show my interests, show joined activities, allow direct messages, and activity group messages. **Notifications:** activity reminders, activity updates, new attendees, new messages, connections, and campus events. The **server enforces** them. For example, hidden students don't appear in People search, hidden interests aren't sent to other students, direct messages are blocked when turned off, and notifications you turned off aren't created. |

Navigation follows the Milestone 1 wireframe: a bottom bar with **Home, Explore, a raised + Create button, Messages, and Profile**, plus a header with the UE Connect title, the notification bell, and a messages icon. On desktop (900px and wider), the links move into the header and the content stays in a centered column.

### Additional API endpoints

These are on top of the activity endpoints from Milestone 3, and they use the same JSON error format. Every route except `/auth` acts as the student in the `X-Demo-User-Id` header.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Demo sign-in by UE email (404 if there's no account, 400 if it isn't an `@evansville.edu` address) |
| POST | `/api/auth/register` | Create a student account (409 if the email is taken) |
| POST | `/api/auth/logout` | Sign out (204) |
| GET | `/api/users` | People directory (respects "show in discovery" and "show interests") |
| GET / PATCH | `/api/users/me` | Your account; update name, class year, major, bio, and interests |
| GET / PATCH | `/api/users/me/settings` | Privacy and notification settings (`{ "showInterests": false }`) |
| GET | `/api/users/:id` | A student's public profile plus your connection status with them |
| GET | `/api/connections` | Your connections and requests (`connected`, `pending`, or `incoming`) |
| POST | `/api/connections` | Send a request `{ userId }` (accepts it instead if they already asked you) |
| POST | `/api/connections/:userId/accept` | Accept an incoming request |
| DELETE | `/api/connections/:userId` | Cancel your request, decline theirs, or remove a connection |
| GET | `/api/conversations` | Group chats for your activities, plus direct conversations, with the last message |
| GET / POST | `/api/conversations/direct/:userId` | Direct message history, or send `{ text }` (403 if they turned off direct messages) |
| GET / POST | `/api/conversations/activity/:activityId` | Group chat history, or send (403 unless you're the host or a participant) |
| GET | `/api/notifications` | Your notifications and the unread count |
| PATCH | `/api/notifications/:id` | Mark one read or unread `{ read: true }` |
| POST | `/api/notifications/read-all` | Mark all as read |
| DELETE | `/api/notifications` | Clear all |

The activity routes now also create notifications. Joining or leaving notifies the host, and editing or canceling notifies everyone who joined.

### Additional database tables

| Table | Columns (keys and constraints) | Used for |
| --- | --- | --- |
| **user_interests** | `user_id` → users, `interest` (CHECK: one of the 10 interests); PK (user_id, interest) | Profile interests, Home suggestions, People search |
| **user_settings** | `user_id` → users, `setting_key`, `enabled` (0 or 1); PK (user_id, setting_key) | Privacy and notification preferences. Only changed values are stored; defaults are in `db/settings.js` |
| **connections** | `id`, `requester_id` → users, `addressee_id` → users, `status` (`pending` or `accepted`), `created_at`, `responded_at`; UNIQUE (requester, addressee); CHECK requester ≠ addressee | Connect requests and connections |
| **messages** | `id`, `sender_id` → users, `recipient_id` → users **or** `activity_id` → activities (CHECK: exactly one), `body` (1–1000 characters), `created_at` | Direct messages and activity group chats |
| **notifications** | `id`, `user_id` → users, `type` (CHECK: 7 types), `message`, `actor_id` → users, `activity_id` → activities, `is_read` (0 or 1), `created_at` | Notification list with read/unread state |

These tables match the "Optional features may later need" list in the Milestone 1 data requirements: campus events, notifications, and user settings. Campus events are still sample data, as described below. The server creates the new tables automatically. Run `npm run db:reset` in `server/` to load the full sample data (connections, messages, and notifications for the demo accounts).

### Trying the multi-student features

Sign-in is **demo only**: there's no password, and the API trusts the `X-Demo-User-Id` header. It isn't secure, and real UE single sign-on would replace it. It does let you test features that involve two students for real:

1. Sign in as **Bakhrom N.**, send Roman S. a connect request, and join Basketball Night.
2. In a second browser (or after signing out), sign in as **Roman S.** (`rs001@evansville.edu`). His notifications show the request and the join. Accept the request and edit Basketball Night.
3. Back as Bakhrom, within about 10 seconds the bell shows "Roman S. accepted your request" and "Roman S. updated Basketball Night", and Roman appears as **Connected**.

The app checks for new notifications every 10 seconds, conversations every 15 seconds (an open chat every 5 seconds), connections every 15 seconds, and the directory and activities every 30 seconds. That keeps things current without WebSockets.

### Feature status

| Feature | Status |
| --- | --- |
| Activities: browse, search, filter, details, create, edit, cancel, join, leave, capacity, participant tracking, Hosting / Joined / Past | **Database-backed** |
| Accounts: sign up, sign in, sign out, student profile structure | **Database-backed** (demo sign-in, not secure) |
| Profile: name, class year, major, bio, interests, edit profile | **Database-backed** |
| Privacy and notification settings (enforced by the server) | **Database-backed** |
| Connections: request, accept, decline, cancel, remove, lists | **Database-backed** |
| Messaging: direct messages, group chats, history, sending | **Database-backed** (refreshes by polling; no WebSockets) |
| Notifications: activity, message, and connection events; read/unread; clear | **Database-backed** |
| Home suggestions and "People you may know" | Computed in React from database data |
| Campus events and the "Interested" button | Frontend sample data (not an official UE calendar) |
| Campus map | Frontend drawing; activity locations come from the database |
| Activity reminders (a scheduled reminder before an activity starts) | **Not implemented.** The setting is saved, but nothing sends reminders yet |
| Profile photos | **Not implemented** (avatars show initials) |
| GitHub Pages live site | Every screen works in **demo mode** with sample data in React state. In demo mode a sent connect request is accepted automatically after a few seconds, so the flow can be shown without a second student |

### Testing

- `cd server && npm test` runs **33 API tests**: 19 for activities (`tests/activities.test.js`) and 14 for accounts, profiles, settings, connections, messages, and notifications (`tests/social.test.js`). Each file uses its own temporary database.
- `cd client && npm run lint && npm run build` runs oxlint and the production build.
