import { request } from './client.js'

export const eventsApi = {
  getUpcoming: () => request('/events'),
  markInterested: (id) => request(`/events/${id}/interest`, { method: 'POST' }),
  removeInterested: (id) => request(`/events/${id}/interest`, { method: 'DELETE' }),
}
