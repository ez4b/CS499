import bcrypt from 'bcryptjs';
import db, { transaction } from './connection.js';
import { daysFromToday } from '../utils/dates.js';

// Sample UE Connect data. Dates are relative to the day the database is seeded,
// so a fresh database always has upcoming activities plus a couple of past ones.
// Every sample account uses this password (documented in the README).
// Only its bcrypt hash is stored in the database.
export const DEMO_PASSWORD = 'ueconnect123';

const users = [
  { name: 'Bakhrom N.', email: 'bn000@evansville.edu', classYear: 'Senior', major: 'Computer Science', bio: 'New to pickup basketball. Down for a game after class.' },
  { name: 'Roman Sanders', email: 'rs001@evansville.edu', classYear: 'Senior', major: 'Exercise Science', bio: 'Runs pickup basketball most Fridays. All levels welcome.' },
  { name: 'Kofi Asante', email: 'ka002@evansville.edu', classYear: 'Sophomore', major: 'Mechanical Engineering', bio: 'Engineering student who always brings an extra ball.' },
  { name: 'Emma Lewis', email: 'el003@evansville.edu', classYear: 'Junior', major: 'Mathematics', bio: 'Study groups, coffee, and the occasional ping pong match.' },
  { name: 'Adilet Seitkali', email: 'as004@evansville.edu', classYear: 'Senior', major: 'Computer Science', bio: 'Basketball, ping pong, and soccer on weekends.' },
  { name: 'Tyler King', email: 'tk005@evansville.edu', classYear: 'Junior', major: 'Business Administration', bio: 'Gamer and intramural soccer player.' },
  { name: 'Maya Patel', email: 'mp006@evansville.edu', classYear: 'First-year', major: 'Biology', bio: 'New to Evansville and trying to meet people!' },
  { name: 'Jordan Lee', email: 'jl007@evansville.edu', classYear: 'Senior', major: 'Nursing', bio: 'Gym most mornings, movies most weekends.' },
  { name: 'Olivia Brooks', email: 'ob008@evansville.edu', classYear: 'Sophomore', major: 'Psychology', bio: 'Early-morning runner and movie night regular.' },
];

// hostId and participants refer to the users above by their position (1 = first user).
// User 1 (the demo user) starts with no upcoming plans, like the Figma prototype.
const activities = [
  { title: 'Basketball Night', category: 'Sports', day: 3, time: '19:00', location: 'Carson Center', description: 'Pickup basketball on the full court. All skill levels welcome.', hostId: 2, max: 6, participants: [5, 3] },
  { title: 'Study Night', category: 'Study', day: 4, time: '14:00', location: 'University Library, 2nd floor', description: 'Group study session for finals. Bring whatever you are working on.', hostId: 4, max: 6, participants: [7] },
  { title: 'Movie Night', category: 'Social', day: 5, time: '18:00', location: 'Hale Hall Lounge', description: 'Watching a comedy on the big screen. Snacks provided.', hostId: 9, max: 12, participants: [8] },
  { title: 'Lunch at E3', category: 'Food', day: 1, time: '12:00', location: 'E3 Dining', description: 'Grabbing lunch between classes. Come say hi!', hostId: 7, max: 3, participants: [6, 2] },
  { title: 'Gym Workout', category: 'Fitness', day: 1, time: '17:30', location: 'Fitness Center', description: 'Upper body day. Happy to spot or show beginners around.', hostId: 8, max: 4, participants: [3, 6] },
  { title: 'Morning Run', category: 'Fitness', day: 2, time: '07:00', location: 'The Oval', description: 'Easy 2-3 mile loop around campus at a conversational pace.', hostId: 9, max: 6, participants: [2] },
  { title: 'Smash Bros Night', category: 'Gaming', day: 3, time: '19:30', location: 'Hale Hall', description: 'Bringing a Switch and extra controllers to the lounge.', hostId: 6, max: 8, participants: [3, 5] },
  { title: 'Frisbee on the Oval', category: 'Sports', day: 6, time: '16:00', location: 'The Oval', description: 'Throwing a frisbee around, maybe a short game if enough people come.', hostId: 7, max: 10, participants: [] },
  // Past activities (show up under My Activities > Past)
  { title: 'Pickup Soccer', category: 'Sports', day: -3, time: '16:30', location: 'The Oval', description: 'Small-sided game, 5v5.', hostId: 1, max: 10, participants: [2, 3, 5] },
  { title: 'Dinner at E3', category: 'Food', day: -2, time: '18:00', location: 'E3 Dining', description: 'Dinner after the late lab.', hostId: 4, max: 6, participants: [1, 7] },
];

// Sample campus events (not an official UE calendar).
const events = [
  { title: 'Late Night Pancakes', day: 2, time: '21:30', location: 'E3 Dining', organizer: 'Dining services', description: 'A finals-week study break with free pancakes.' },
  { title: 'Ping Pong Tournament', day: 4, time: '18:00', location: 'Hale Hall', organizer: 'Hall council', description: 'Single-elimination bracket. Sign up at the door, paddles provided.' },
  { title: 'Winter Fest', day: 8, time: '17:00', location: 'The Oval', organizer: 'Student activities', description: 'Hot chocolate, music, and lawn games before winter break.' },
];

// [eventIndex (1-based), userId]
const eventInterests = [
  [1, 4],
  [1, 7],
  [2, 5],
  [3, 9],
];

// Interests by user id.
const interests = {
  1: ['Basketball', 'Coding', 'Soccer'],
  2: ['Basketball', 'Fitness', 'Running'],
  3: ['Basketball', 'Gaming', 'Soccer'],
  4: ['Study groups', 'Ping pong', 'Food'],
  5: ['Basketball', 'Ping pong', 'Soccer'],
  6: ['Gaming', 'Soccer'],
  7: ['Food', 'Study groups', 'Movies'],
  8: ['Fitness', 'Movies'],
  9: ['Running', 'Movies'],
};

// [requester, addressee, status]
const connections = [
  [1, 6, 'accepted'], // Bakhrom and Tyler are connected
  [7, 1, 'pending'], // Maya sent Bakhrom a request
  [2, 3, 'accepted'],
  [4, 7, 'accepted'],
];

// Group chat for Basketball Night (activity 1) and two direct conversations.
// minutesAgo keeps the sample times recent.
const messages = [
  { sender: 2, activity: 1, body: 'We have the full court from 7. Bring water!', minutesAgo: 240 },
  { sender: 3, activity: 1, body: 'I can bring an extra ball.', minutesAgo: 230 },
  { sender: 5, activity: 1, body: 'First time playing here, see you all there', minutesAgo: 225 },
  { sender: 2, activity: 1, body: 'Welcome! All levels, no pressure.', minutesAgo: 220 },
  { sender: 4, recipient: 1, body: 'Are you coming to Study Night this weekend?', minutesAgo: 180 },
  { sender: 1, recipient: 4, body: 'Probably! I have a final on Monday.', minutesAgo: 170 },
  { sender: 4, recipient: 1, body: 'Nice, I saved you a spot at the table.', minutesAgo: 160 },
  { sender: 1, recipient: 6, body: 'Up for Smash Bros later this week?', minutesAgo: 1500 },
  { sender: 6, recipient: 1, body: 'Sounds good!', minutesAgo: 1490 },
];

// [user, type, message, actor, activity, read, minutesAgo]
const notifications = [
  [1, 'connection_request', 'Maya P. sent you a connect request.', 7, null, 0, 60],
  [1, 'message', 'Emma L. sent you a message.', 4, null, 0, 160],
  [1, 'connection_accepted', "Tyler K. accepted your request. You're now connected.", 6, null, 1, 2000],
];

// Inserts the sample data. Only call this on an empty database.
export function seedDatabase() {
  transaction(() => {
    const insertUser = db.prepare(
      'INSERT INTO users (id, name, email, class_year, major, bio, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
    users.forEach((user, index) => {
      insertUser.run(index + 1, user.name, user.email, user.classYear, user.major, user.bio, passwordHash);
    });

    const insertEvent = db.prepare(
      'INSERT INTO campus_events (title, date, time, location, organizer, description) VALUES (?, ?, ?, ?, ?, ?)',
    );
    for (const event of events) {
      insertEvent.run(event.title, daysFromToday(event.day), event.time, event.location, event.organizer, event.description);
    }
    const insertInterest = db.prepare('INSERT INTO event_interests (event_id, user_id) VALUES (?, ?)');
    for (const [eventId, userId] of eventInterests) insertInterest.run(eventId, userId);

    const insertActivity = db.prepare(`
      INSERT INTO activities
        (title, category, date, time, location, description, max_participants, host_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertParticipant = db.prepare(
      'INSERT INTO activity_participants (activity_id, user_id) VALUES (?, ?)',
    );

    for (const activity of activities) {
      const { lastInsertRowid } = insertActivity.run(
        activity.title,
        activity.category,
        daysFromToday(activity.day),
        activity.time,
        activity.location,
        activity.description,
        activity.max,
        activity.hostId,
      );
      for (const userId of activity.participants) {
        insertParticipant.run(lastInsertRowid, userId);
      }
    }

    const insertUserInterest = db.prepare('INSERT INTO user_interests (user_id, interest) VALUES (?, ?)');
    for (const [userId, list] of Object.entries(interests)) {
      for (const interest of list) insertUserInterest.run(Number(userId), interest);
    }

    const insertConnection = db.prepare(
      `INSERT INTO connections (requester_id, addressee_id, status, responded_at)
       VALUES (?, ?, ?, CASE WHEN ? = 'accepted' THEN datetime('now') END)`,
    );
    for (const [requester, addressee, status] of connections) {
      insertConnection.run(requester, addressee, status, status);
    }

    const insertMessage = db.prepare(
      `INSERT INTO messages (sender_id, recipient_id, activity_id, body, created_at)
       VALUES (?, ?, ?, ?, datetime('now', ?))`,
    );
    for (const message of messages) {
      insertMessage.run(
        message.sender,
        message.recipient ?? null,
        message.activity ?? null,
        message.body,
        `-${message.minutesAgo} minutes`,
      );
    }

    const insertNotification = db.prepare(
      `INSERT INTO notifications (user_id, type, message, actor_id, activity_id, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now', ?))`,
    );
    for (const [userId, type, text, actor, activity, read, minutesAgo] of notifications) {
      insertNotification.run(userId, type, text, actor, activity, read, `-${minutesAgo} minutes`);
    }
  });
}

// For databases created before passwords and events existed:
// accounts without a password get the sample password, and an empty events table gets the sample events.
export function upgradeOldData() {
  const missing = db.prepare('SELECT COUNT(*) AS count FROM users WHERE password_hash IS NULL').get().count;
  if (missing > 0) {
    db.prepare('UPDATE users SET password_hash = ? WHERE password_hash IS NULL').run(bcrypt.hashSync(DEMO_PASSWORD, 10));
  }
  if (db.prepare('SELECT COUNT(*) AS count FROM campus_events').get().count === 0) {
    const insertEvent = db.prepare(
      'INSERT INTO campus_events (title, date, time, location, organizer, description) VALUES (?, ?, ?, ?, ?, ?)',
    );
    for (const event of events) {
      insertEvent.run(event.title, daysFromToday(event.day), event.time, event.location, event.organizer, event.description);
    }
  }
}

export function isDatabaseEmpty() {
  return db.prepare('SELECT COUNT(*) AS count FROM users').get().count === 0;
}
