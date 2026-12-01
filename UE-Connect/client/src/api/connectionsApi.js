import { request } from './client.js'

export const connectionsApi = {
  getAll: () => request('/connections'),
  send: (userId) => request('/connections', { method: 'POST', body: { userId } }),
  accept: (userId) => request(`/connections/${userId}/accept`, { method: 'POST' }),
  remove: (userId) => request(`/connections/${userId}`, { method: 'DELETE' }),
}
