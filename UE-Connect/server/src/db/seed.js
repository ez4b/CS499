import db, { transaction } from './connection.js';
import { daysFromToday } from '../utils/dates.js';

// Sample UE Connect data. Dates are relative to the day the database is seeded,
// so a fresh database always has upcoming activities plus a couple of past ones.
const users = [
  { name: 'Bakhrom N.', email: 'bn000@evansville.edu', classYear: 'Senior', bio: 'CS student • Hale Hall' },
  { name: 'Alex Johnson', email: 'aj001@evansville.edu', classYear: 'Junior', bio: 'Exercise science major. Always down for a pickup game.' },
  { name: 'Emma Rodriguez', email: 'er002@evansville.edu', classYear: 'Sophomore', bio: 'Math major who loves a good study group and coffee.' },
  { name: 'Tyler Morgan', email: 'tm003@evansville.edu', classYear: 'Junior', bio: 'Mechanical engineering. Basketball and video games.' },
  { name: 'Maya Patel', email: 'mp004@evansville.edu', classYear: 'First-year', bio: 'New to Evansville and trying to meet people!' },
  { name: 'Jordan Lee', email: 'jl005@evansville.edu', classYear: 'Senior', bio: 'Nursing student. Gym most mornings.' },
  { name: 'Sophia Chen', email: 'sc006@evansville.edu', classYear: 'Sophomore', bio: 'Ultimate frisbee and trying every food spot near campus.' },
  { name: 'Marcus Williams', email: 'mw007@evansville.edu', classYear: 'Junior', bio: 'Gaming club member. Soccer on weekends.' },
  { name: 'Olivia Brooks', email: 'ob008@evansville.edu', classYear: 'First-year', bio: 'Biology major and early-morning runner.' },
];

// hostId and participants refer to the users above by their position (1 = first user).
const activities = [
  { title: 'Basketball at Carson', category: 'Sports', day: 0, time: '19:00', location: 'Carson Center', description: 'Casual basketball game. All skill levels are welcome.', hostId: 2, max: 8, participants: [3, 4] },
  { title: 'Study Group', category: 'Study', day: 0, time: '20:00', location: 'Library', description: 'Reviewing for the Calculus II exam on the second floor. Bring your practice problems.', hostId: 3, max: 6, participants: [5, 6] },
  { title: 'Lunch at E3', category: 'Food', day: 1, time: '12:00', location: 'E3 Dining', description: 'Grabbing lunch between classes. Come say hi!', hostId: 5, max: 3, participants: [7, 2] },
  { title: 'Gym Workout', category: 'Fitness', day: 1, time: '17:30', location: 'Fitness Center', description: 'Upper body day. Happy to spot or show beginners around the equipment.', hostId: 6, max: 4, participants: [1, 8] },
  { title: 'Morning Run Around Campus', category: 'Fitness', day: 2, time: '07:00', location: 'The Oval', description: 'Easy 2-3 mile loop around campus. Conversational pace.', hostId: 1, max: 6, participants: [2, 9] },
  { title: 'Coffee & Homework', category: 'Study', day: 2, time: '10:00', location: 'Library', description: 'Quiet homework session. Any class, any major.', hostId: 9, max: 4, participants: [3] },
  { title: 'Smash Bros Night', category: 'Gaming', day: 3, time: '19:30', location: 'Hale Hall', description: 'Bringing a Switch and extra controllers to the lounge.', hostId: 8, max: 8, participants: [4, 7, 9] },
  { title: 'Frisbee on the Oval', category: 'Sports', day: 4, time: '16:00', location: 'The Oval', description: 'Throwing a frisbee around, maybe a short game if enough people come.', hostId: 7, max: 10, participants: [] },
  { title: 'Pickup Soccer', category: 'Sports', day: -3, time: '16:30', location: 'The Oval', description: 'Small-sided game, 5v5.', hostId: 1, max: 10, participants: [2, 4, 8] },
  { title: 'Dinner at E3', category: 'Food', day: -2, time: '18:00', location: 'E3 Dining', description: 'Dinner after the late lab.', hostId: 3, max: 6, participants: [1, 5] },
];

// Inserts the sample data. Only call this on an empty database.
export function seedDatabase() {
  transaction(() => {
    const insertUser = db.prepare(
      'INSERT INTO users (id, name, email, class_year, bio) VALUES (?, ?, ?, ?, ?)',
    );
    users.forEach((user, index) => {
      insertUser.run(index + 1, user.name, user.email, user.classYear, user.bio);
    });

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
  });
}

export function isDatabaseEmpty() {
  return db.prepare('SELECT COUNT(*) AS count FROM users').get().count === 0;
}
