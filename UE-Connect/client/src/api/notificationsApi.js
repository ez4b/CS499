import { request } from './client.js'

export const notificationsApi = {
  getAll: () => request('/notifications'),
  setRead: (id, read = true) => request(`/notifications/${id}`, { method: 'PATCH', body: { read } }),
  markAllRead: () => request('/notifications/read-all', { method: 'POST' }),
  clearAll: () => request('/notifications', { method: 'DELETE' }),
}
