// Privacy and notification preferences with their default values.
// The user_settings table only stores the ones a student changed.
export const SETTING_DEFAULTS = {
  // Privacy
  showInDiscovery: true, // appear in People search and suggestions
  showInterests: true, // other students can see your interests
  showJoinedActivities: false, // other students can see what you joined on your profile
  allowDirectMessages: true, // other students can send you direct messages
  allowGroupMessages: true, // get notified about group chat messages
  // Notifications
  activityReminders: true,
  activityUpdates: true, // host changed or canceled an activity you joined
  newAttendees: true, // someone joined or left your activity
  newMessages: true,
  connectRequests: true, // requests and accepted requests
  campusEvents: true,
};

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS);
