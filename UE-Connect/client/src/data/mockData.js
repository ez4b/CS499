// Mock data for the UE Connect prototype.
// There is no backend yet, so everything the app shows starts here and is
// then copied into React state (see App.jsx and the hooks folder).
//
// The structure follows the data requirements from Milestone 1:
// users, interests, activity categories, activities (with participants),
// messages, campus events, and user settings.

import { daysFromToday } from '../utils/helpers.js'

// The student who is "logged in" to the prototype.
export const CURRENT_USER_ID = 'u1'

export const interestOptions = ['Study', 'Sports', 'Food', 'Gaming', 'Fitness', 'Events']

export const activityCategories = ['Study', 'Sports', 'Food', 'Fitness', 'Gaming', 'Social']

export const classYears = ['First-year', 'Sophomore', 'Junior', 'Senior', 'Graduate']

export const users = [
  {
    id: 'u1',
    name: 'Bakhrom N.',
    email: 'bn000@evansville.edu',
    classYear: 'Senior',
    bio: 'CS student • Hale Hall',
    interests: ['Study', 'Sports', 'Fitness'],
  },
  {
    id: 'u2',
    name: 'Alex Johnson',
    email: 'aj001@evansville.edu',
    classYear: 'Junior',
    bio: 'Exercise science major. Always down for a pickup game.',
    interests: ['Sports', 'Fitness'],
  },
  {
    id: 'u3',
    name: 'Emma Rodriguez',
    email: 'er002@evansville.edu',
    classYear: 'Sophomore',
    bio: 'Math major who loves a good study group and coffee.',
    interests: ['Study', 'Food'],
  },
  {
    id: 'u4',
    name: 'Tyler Morgan',
    email: 'tm003@evansville.edu',
    classYear: 'Junior',
    bio: 'Mechanical engineering. Basketball and video games.',
    interests: ['Sports', 'Gaming'],
  },
  {
    id: 'u5',
    name: 'Maya Patel',
    email: 'mp004@evansville.edu',
    classYear: 'First-year',
    bio: 'New to Evansville and trying to meet people!',
    interests: ['Food', 'Events', 'Study'],
  },
  {
    id: 'u6',
    name: 'Jordan Lee',
    email: 'jl005@evansville.edu',
    classYear: 'Senior',
    bio: 'Nursing student. Gym most mornings.',
    interests: ['Fitness', 'Study'],
  },
  {
    id: 'u7',
    name: 'Sophia Chen',
    email: 'sc006@evansville.edu',
    classYear: 'Sophomore',
    bio: 'Ultimate frisbee and trying every food spot near campus.',
    interests: ['Sports', 'Food'],
  },
  {
    id: 'u8',
    name: 'Marcus Williams',
    email: 'mw007@evansville.edu',
    classYear: 'Junior',
    bio: 'Gaming club member. Soccer on weekends.',
    interests: ['Gaming', 'Sports'],
  },
  {
    id: 'u9',
    name: 'Olivia Brooks',
    email: 'ob008@evansville.edu',
    classYear: 'First-year',
    bio: 'Biology major and early-morning runner.',
    interests: ['Fitness', 'Events'],
  },
]

// Campus locations used by the Create form suggestions and the Explore map.
// x and y are percentages on the simplified campus map (not to scale).
export const campusLocations = [
  { id: 'library', name: 'Library', x: 22, y: 18 },
  { id: 'carson', name: 'Carson Center', x: 74, y: 30 },
  { id: 'hale', name: 'Hale Hall', x: 42, y: 40 },
  { id: 'e3', name: 'E3 Dining', x: 40, y: 70 },
  { id: 'eykamp', name: 'Eykamp Hall', x: 18, y: 58 },
  { id: 'fitness', name: 'Fitness Center', x: 64, y: 55 },
  { id: 'oval', name: 'The Oval', x: 80, y: 82 },
]

// Each activity has a host plus a list of participant ids (not including the host).
// status is "active" or "canceled", matching the Milestone 1 data requirements.
export const activities = [
  {
    id: 'a1',
    title: 'Basketball at Carson',
    category: 'Sports',
    date: daysFromToday(0),
    time: '19:00',
    location: 'Carson Center',
    description: 'Casual basketball game. All skill levels are welcome.',
    hostId: 'u2',
    participantIds: ['u3', 'u4'],
    maxParticipants: 8,
    status: 'active',
  },
  {
    id: 'a2',
    title: 'Study Group',
    category: 'Study',
    date: daysFromToday(0),
    time: '20:00',
    location: 'Library',
    description: 'Reviewing for the Calculus II exam on the second floor. Bring your practice problems.',
    hostId: 'u3',
    participantIds: ['u5', 'u6'],
    maxParticipants: 6,
    status: 'active',
  },
  {
    id: 'a3',
    title: 'Lunch at E3',
    category: 'Food',
    date: daysFromToday(1),
    time: '12:00',
    location: 'E3 Dining',
    description: 'Grabbing lunch between classes. Come say hi!',
    hostId: 'u5',
    participantIds: ['u7', 'u2'],
    maxParticipants: 3,
    status: 'active',
  },
  {
    id: 'a4',
    title: 'Gym Workout',
    category: 'Fitness',
    date: daysFromToday(1),
    time: '17:30',
    location: 'Fitness Center',
    description: 'Upper body day. Happy to spot or show beginners around the equipment.',
    hostId: 'u6',
    participantIds: ['u1', 'u8'],
    maxParticipants: 4,
    status: 'active',
  },
  {
    id: 'a5',
    title: 'Morning Run Around Campus',
    category: 'Fitness',
    date: daysFromToday(2),
    time: '07:00',
    location: 'The Oval',
    description: 'Easy 2-3 mile loop around campus. Conversational pace.',
    hostId: 'u1',
    participantIds: ['u2', 'u9'],
    maxParticipants: 6,
    status: 'active',
  },
  {
    id: 'a6',
    title: 'Coffee & Homework',
    category: 'Study',
    date: daysFromToday(2),
    time: '10:00',
    location: 'Library',
    description: 'Quiet homework session. Any class, any major.',
    hostId: 'u9',
    participantIds: ['u3'],
    maxParticipants: 4,
    status: 'active',
  },
  {
    id: 'a7',
    title: 'Smash Bros Night',
    category: 'Gaming',
    date: daysFromToday(3),
    time: '19:30',
    location: 'Hale Hall',
    description: 'Bringing a Switch and extra controllers to the lounge.',
    hostId: 'u8',
    participantIds: ['u4', 'u7', 'u9'],
    maxParticipants: 8,
    status: 'active',
  },
  {
    id: 'a8',
    title: 'Frisbee on the Oval',
    category: 'Sports',
    date: daysFromToday(4),
    time: '16:00',
    location: 'The Oval',
    description: 'Throwing a frisbee around, maybe a short game if enough people come.',
    hostId: 'u7',
    participantIds: [],
    maxParticipants: 10,
    status: 'active',
  },
  // Past activities (show up under My Activities > Past)
  {
    id: 'a9',
    title: 'Pickup Soccer',
    category: 'Sports',
    date: daysFromToday(-3),
    time: '16:30',
    location: 'The Oval',
    description: 'Small-sided game, 5v5.',
    hostId: 'u1',
    participantIds: ['u2', 'u4', 'u8'],
    maxParticipants: 10,
    status: 'active',
  },
  {
    id: 'a10',
    title: 'Dinner at E3',
    category: 'Food',
    date: daysFromToday(-2),
    time: '18:00',
    location: 'E3 Dining',
    description: 'Dinner after the late lab.',
    hostId: 'u3',
    participantIds: ['u1', 'u5'],
    maxParticipants: 6,
    status: 'active',
  },
]

// Sample campus events for the prototype. These are placeholders,
// not an official University of Evansville event calendar.
export const campusEvents = [
  {
    id: 'e1',
    title: 'Fall Fest',
    date: daysFromToday(5),
    time: '18:00',
    location: 'The Oval',
    organizer: 'Student activities (sample)',
    description: 'Food trucks, music, and lawn games for all students.',
  },
  {
    id: 'e2',
    title: 'Movie Night',
    date: daysFromToday(6),
    time: '20:00',
    location: 'Eykamp Hall',
    organizer: 'Residence life (sample)',
    description: 'Free popcorn and a movie on the big screen.',
  },
  {
    id: 'e3',
    title: 'Ping Pong Tournament',
    date: daysFromToday(9),
    time: '18:00',
    location: 'Hale Hall',
    organizer: 'Hall council (sample)',
    description: 'Single-elimination bracket. Sign up at the door, paddles provided.',
  },
  {
    id: 'e4',
    title: 'Late Night Pancakes',
    date: daysFromToday(3),
    time: '21:30',
    location: 'E3 Dining',
    organizer: 'Dining services (sample)',
    description: 'A study break with pancakes before finals week.',
  },
]

// Group chats belong to an activity; direct messages are between two students.
export const conversations = [
  {
    id: 'c1',
    type: 'group',
    name: 'Basketball Group',
    activityId: 'a1',
    memberIds: ['u1', 'u2', 'u3', 'u4'],
    messages: [
      { id: 'm1', senderId: 'u2', text: "Who's in for tonight?", time: '3:58 PM' },
      { id: 'm2', senderId: 'u3', text: "I'll be there!", time: '4:05 PM' },
      { id: 'm3', senderId: 'u2', text: 'Still good for 7?', time: '4:20 PM' },
    ],
  },
  {
    id: 'c2',
    type: 'direct',
    name: 'Emma R.',
    memberIds: ['u1', 'u3'],
    messages: [
      { id: 'm4', senderId: 'u3', text: 'Hey! Are you coming to the study group tonight?', time: '1:50 PM' },
      { id: 'm5', senderId: 'u1', text: 'Maybe, I have a lab until 7.', time: '2:02 PM' },
      { id: 'm6', senderId: 'u3', text: 'I can join the study group.', time: '2:11 PM' },
    ],
  },
  {
    id: 'c3',
    type: 'direct',
    name: 'Tyler M.',
    memberIds: ['u1', 'u4'],
    messages: [
      { id: 'm7', senderId: 'u1', text: 'Want to play basketball later this week?', time: 'Yesterday' },
      { id: 'm8', senderId: 'u4', text: 'Sounds good!', time: 'Yesterday' },
    ],
  },
]

// Settings are described as data so the settings pages can render them with .map().
export const privacyOptions = [
  { key: 'showInDiscovery', section: 'Profile Visibility', label: 'Show profile in discovery', description: 'Other UE students can find you.', defaultOn: true },
  { key: 'showInterests', section: 'Profile Visibility', label: 'Show my interests', description: 'Display interests on your profile.', defaultOn: true },
  { key: 'showJoinedActivities', section: 'Profile Visibility', label: 'Show joined activities', description: 'Let others see activities you join.', defaultOn: false },
  { key: 'allowDirectMessages', section: 'Communication', label: 'Allow direct messages', description: 'Students can message you directly.', defaultOn: true },
  { key: 'allowGroupMessages', section: 'Communication', label: 'Activity group messages', description: 'Participants can use group chat.', defaultOn: true },
]

export const notificationOptions = [
  { key: 'activityReminders', section: 'Activity Notifications', label: 'Activity reminders', description: 'Before activities you joined.', defaultOn: true },
  { key: 'activityUpdates', section: 'Activity Notifications', label: 'Activity updates', description: 'Time, location, or host changes.', defaultOn: true },
  { key: 'newAttendees', section: 'Activity Notifications', label: 'New attendees', description: 'When someone joins your activity.', defaultOn: false },
  { key: 'newMessages', section: 'Messages & Campus', label: 'New messages', description: 'Direct and group messages.', defaultOn: true },
  { key: 'campusEvents', section: 'Messages & Campus', label: 'Campus events', description: 'Upcoming UE event alerts.', defaultOn: true },
  { key: 'eventSuggestions', section: 'Messages & Campus', label: 'Event suggestions', description: 'Based on selected interests.', defaultOn: false },
]

// { showInDiscovery: true, showInterests: true, ... }
export function getDefaultSettings(options) {
  return Object.fromEntries(options.map((option) => [option.key, option.defaultOn]))
}
