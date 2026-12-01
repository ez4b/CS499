// Mock data for the UE Connect prototype.
//
// Activities: when the Express API is running they come from SQLite instead.
// This copy is only used in demo mode (e.g. GitHub Pages, where no server runs).
// Ids match the database seed (server/src/db/seed.js), so both modes line up.
//
// Everything else here (interests, connections, messages, notifications,
// campus events, settings) is prototype-only data kept in React state.

import { daysFromToday } from '../utils/helpers.js'

// Time n minutes ago as an ISO string (keeps sample messages recent).
const minutesAgo = (n) => new Date(Date.now() - n * 60000).toISOString()

export const activityCategories = ['Sports', 'Study', 'Social', 'Food', 'Fitness', 'Gaming']

export const interestOptions = [
  'Basketball',
  'Soccer',
  'Ping pong',
  'Coding',
  'Study groups',
  'Fitness',
  'Running',
  'Food',
  'Gaming',
  'Movies',
]

export const classYears = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Graduate']

export const users = [
  { id: 1, email: 'bn000@evansville.edu', name: 'Bakhrom N.', classYear: 'Senior', major: 'Computer Science', bio: 'New to pickup basketball. Down for a game after class.', interests: ['Basketball', 'Coding', 'Soccer'] },
  { id: 2, email: 'rs001@evansville.edu', name: 'Roman Sanders', classYear: 'Senior', major: 'Exercise Science', bio: 'Runs pickup basketball most Fridays. All levels welcome.', interests: ['Basketball', 'Fitness', 'Running'] },
  { id: 3, email: 'ka002@evansville.edu', name: 'Kofi Asante', classYear: 'Sophomore', major: 'Mechanical Engineering', bio: 'Engineering student who always brings an extra ball.', interests: ['Basketball', 'Gaming', 'Soccer'] },
  { id: 4, email: 'el003@evansville.edu', name: 'Emma Lewis', classYear: 'Junior', major: 'Mathematics', bio: 'Study groups, coffee, and the occasional ping pong match.', interests: ['Study groups', 'Ping pong', 'Food'] },
  { id: 5, email: 'as004@evansville.edu', name: 'Adilet Seitkali', classYear: 'Senior', major: 'Computer Science', bio: 'Basketball, ping pong, and soccer on weekends.', interests: ['Basketball', 'Ping pong', 'Soccer'] },
  { id: 6, email: 'tk005@evansville.edu', name: 'Tyler King', classYear: 'Junior', major: 'Business Administration', bio: 'Gamer and intramural soccer player.', interests: ['Gaming', 'Soccer'] },
  { id: 7, email: 'mp006@evansville.edu', name: 'Maya Patel', classYear: 'First-year', major: 'Biology', bio: 'New to Evansville and trying to meet people!', interests: ['Food', 'Study groups', 'Movies'] },
  { id: 8, email: 'jl007@evansville.edu', name: 'Jordan Lee', classYear: 'Senior', major: 'Nursing', bio: 'Gym most mornings, movies most weekends.', interests: ['Fitness', 'Movies'] },
  { id: 9, email: 'ob008@evansville.edu', name: 'Olivia Brooks', classYear: 'Sophomore', major: 'Psychology', bio: 'Early-morning runner and movie night regular.', interests: ['Running', 'Movies'] },
]

// Campus spots for the location dropdown on the New activity form.
export const locationOptions = [
  'Carson Center',
  'Fitness Center',
  'Hale Hall',
  'Hale Hall Lounge',
  'E3 Dining',
  'Eykamp Hall',
  'Ridgway University Center',
  'The Oval',
  'University Library',
  'University Library, 2nd floor',
]

// Pins on the simplified campus map. x and y are percentages (not to scale).
// An activity shows on a pin when its location contains the pin's name.
export const campusLocations = [
  { id: 'library', name: 'University Library', x: 22, y: 18 },
  { id: 'carson', name: 'Carson Center', x: 74, y: 30 },
  { id: 'hale', name: 'Hale Hall', x: 42, y: 40 },
  { id: 'e3', name: 'E3 Dining', x: 40, y: 70 },
  { id: 'eykamp', name: 'Eykamp Hall', x: 18, y: 58 },
  { id: 'fitness', name: 'Fitness Center', x: 64, y: 55 },
  { id: 'ridgway', name: 'Ridgway University Center', x: 58, y: 14 },
  { id: 'oval', name: 'The Oval', x: 80, y: 82 },
]

// Same shape the app uses for API data. maxParticipants includes the host.
export const activities = [
  { id: 1, title: 'Basketball Night', category: 'Sports', date: daysFromToday(3), time: '19:00', location: 'Carson Center', description: 'Pickup basketball on the full court. All skill levels welcome.', hostId: 2, participantIds: [5, 3], maxParticipants: 6, status: 'active' },
  { id: 2, title: 'Study Night', category: 'Study', date: daysFromToday(4), time: '14:00', location: 'University Library, 2nd floor', description: 'Group study session for finals. Bring whatever you are working on.', hostId: 4, participantIds: [7], maxParticipants: 6, status: 'active' },
  { id: 3, title: 'Movie Night', category: 'Social', date: daysFromToday(5), time: '18:00', location: 'Hale Hall Lounge', description: 'Watching a comedy on the big screen. Snacks provided.', hostId: 9, participantIds: [8], maxParticipants: 12, status: 'active' },
  { id: 4, title: 'Lunch at E3', category: 'Food', date: daysFromToday(1), time: '12:00', location: 'E3 Dining', description: 'Grabbing lunch between classes. Come say hi!', hostId: 7, participantIds: [6, 2], maxParticipants: 3, status: 'active' },
  { id: 5, title: 'Gym Workout', category: 'Fitness', date: daysFromToday(1), time: '17:30', location: 'Fitness Center', description: 'Upper body day. Happy to spot or show beginners around.', hostId: 8, participantIds: [3, 6], maxParticipants: 4, status: 'active' },
  { id: 6, title: 'Morning Run', category: 'Fitness', date: daysFromToday(2), time: '07:00', location: 'The Oval', description: 'Easy 2-3 mile loop around campus at a conversational pace.', hostId: 9, participantIds: [2], maxParticipants: 6, status: 'active' },
  { id: 7, title: 'Smash Bros Night', category: 'Gaming', date: daysFromToday(3), time: '19:30', location: 'Hale Hall', description: 'Bringing a Switch and extra controllers to the lounge.', hostId: 6, participantIds: [3, 5], maxParticipants: 8, status: 'active' },
  { id: 8, title: 'Frisbee on the Oval', category: 'Sports', date: daysFromToday(6), time: '16:00', location: 'The Oval', description: 'Throwing a frisbee around, maybe a short game if enough people come.', hostId: 7, participantIds: [], maxParticipants: 10, status: 'active' },
  { id: 9, title: 'Pickup Soccer', category: 'Sports', date: daysFromToday(-3), time: '16:30', location: 'The Oval', description: 'Small-sided game, 5v5.', hostId: 1, participantIds: [2, 3, 5], maxParticipants: 10, status: 'active' },
  { id: 10, title: 'Dinner at E3', category: 'Food', date: daysFromToday(-2), time: '18:00', location: 'E3 Dining', description: 'Dinner after the late lab.', hostId: 4, participantIds: [1, 7], maxParticipants: 6, status: 'active' },
]

// Sample campus events. Placeholders, not an official UE event calendar.
export const campusEvents = [
  { id: 'e1', title: 'Late Night Pancakes', date: daysFromToday(2), time: '21:30', location: 'E3 Dining', organizer: 'Dining services (sample)', description: 'A finals-week study break with free pancakes.' },
  { id: 'e2', title: 'Ping Pong Tournament', date: daysFromToday(4), time: '18:00', location: 'Hale Hall', organizer: 'Hall council (sample)', description: 'Single-elimination bracket. Sign up at the door, paddles provided.' },
  { id: 'e3', title: 'Winter Fest', date: daysFromToday(8), time: '17:00', location: 'The Oval', organizer: 'Student activities (sample)', description: 'Hot chocolate, music, and lawn games before winter break.' },
]

// Demo-mode conversations, in the same shape as GET /api/conversations.
// Ids: "activity-<id>" for a group chat, "dm-<userId>" for a direct conversation.
export const conversations = [
  {
    id: 'activity-1',
    type: 'group',
    name: 'Basketball Night chat',
    activityId: 1,
    messages: [
      { id: 'm1', senderId: 2, text: 'We have the full court from 7. Bring water!', createdAt: minutesAgo(240) },
      { id: 'm2', senderId: 3, text: 'I can bring an extra ball.', createdAt: minutesAgo(230) },
      { id: 'm3', senderId: 5, text: 'First time playing here, see you all there', createdAt: minutesAgo(225) },
      { id: 'm4', senderId: 2, text: 'Welcome! All levels, no pressure.', createdAt: minutesAgo(220) },
    ],
  },
  {
    id: 'dm-4',
    type: 'direct',
    name: 'Emma Lewis',
    otherUserId: 4,
    messages: [
      { id: 'm5', senderId: 4, text: 'Are you coming to Study Night this weekend?', createdAt: minutesAgo(180) },
      { id: 'm6', senderId: 1, text: 'Probably! I have a final on Monday.', createdAt: minutesAgo(170) },
      { id: 'm7', senderId: 4, text: 'Nice, I saved you a spot at the table.', createdAt: minutesAgo(160) },
    ],
  },
  {
    id: 'dm-6',
    type: 'direct',
    name: 'Tyler King',
    otherUserId: 6,
    messages: [
      { id: 'm8', senderId: 1, text: 'Up for Smash Bros later this week?', createdAt: minutesAgo(1500) },
      { id: 'm9', senderId: 6, text: 'Sounds good!', createdAt: minutesAgo(1490) },
    ],
  },
]

// Demo-mode connections for student 1 (same as the database seed).
// "connected" = already connected, "incoming" = they sent you a request.
export const initialConnections = {
  6: 'connected',
  7: 'incoming',
}

// Demo-mode notifications, in the same shape as GET /api/notifications.
export const initialNotifications = [
  { id: 'n1', type: 'connection_request', message: 'Maya P. sent you a connect request.', actorId: 7, activityId: null, read: false, createdAt: minutesAgo(60) },
  { id: 'n2', type: 'message', message: 'Emma L. sent you a message.', actorId: 4, activityId: null, read: false, createdAt: minutesAgo(160) },
  { id: 'n3', type: 'connection_accepted', message: "Tyler K. accepted your request. You're now connected.", actorId: 6, activityId: null, read: true, createdAt: minutesAgo(2000) },
]

// Which activity categories go with each interest (for "Suggested for you" on Home).
export const interestCategories = {
  Basketball: 'Sports',
  Soccer: 'Sports',
  'Ping pong': 'Sports',
  Coding: 'Study',
  'Study groups': 'Study',
  Fitness: 'Fitness',
  Running: 'Fitness',
  Food: 'Food',
  Gaming: 'Gaming',
  Movies: 'Social',
}

// Settings are described as data so the settings pages can render them with .map().
export const privacyOptions = [
  { key: 'showInDiscovery', section: 'Profile Visibility', label: 'Show profile in discovery', description: 'Other UE students can find you.', defaultOn: true },
  { key: 'showInterests', section: 'Profile Visibility', label: 'Show my interests', description: 'Display interests on your profile.', defaultOn: true },
  { key: 'showJoinedActivities', section: 'Profile Visibility', label: 'Show joined activities', description: 'Let others see activities you join.', defaultOn: false },
  { key: 'allowDirectMessages', section: 'Communication', label: 'Allow direct messages', description: 'Students can message you directly.', defaultOn: true },
  { key: 'allowGroupMessages', section: 'Communication', label: 'Activity group messages', description: 'Get notified about group chat messages.', defaultOn: true },
]

export const notificationOptions = [
  { key: 'activityReminders', section: 'Activity Notifications', label: 'Activity reminders', description: 'Before activities you joined.', defaultOn: true },
  { key: 'activityUpdates', section: 'Activity Notifications', label: 'Activity updates', description: 'Time, location, or host changes.', defaultOn: true },
  { key: 'newAttendees', section: 'Activity Notifications', label: 'New attendees', description: 'When someone joins or leaves your activity.', defaultOn: true },
  { key: 'newMessages', section: 'Messages & Campus', label: 'New messages', description: 'Direct and group messages.', defaultOn: true },
  { key: 'connectRequests', section: 'Messages & Campus', label: 'Connections', description: 'Connect requests and accepted requests.', defaultOn: true },
  { key: 'campusEvents', section: 'Messages & Campus', label: 'Campus events', description: 'Upcoming UE event alerts.', defaultOn: true },
]

// { showInDiscovery: true, showInterests: true, ... }
export function getDefaultSettings(options) {
  return Object.fromEntries(options.map((option) => [option.key, option.defaultOn]))
}
