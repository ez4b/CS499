import { request } from './client.js'

// Conversation ids look like "dm-4" (direct with student 4) or "activity-1" (group chat).
function path(conversationId) {
  const [kind, id] = conversationId.split('-')
  return kind === 'dm' ? `/conversations/direct/${id}` : `/conversations/activity/${id}`
}

export const conversationsApi = {
  getAll: () => request('/conversations'),
  getThread: (conversationId) => request(path(conversationId)),
  send: (conversationId, text) => request(path(conversationId), { method: 'POST', body: { text } }),
}
