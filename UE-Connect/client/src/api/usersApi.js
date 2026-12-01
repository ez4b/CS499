import { request } from './client.js'

export const usersApi = {
  getDirectory: () => request('/users'),
  getMe: () => request('/users/me'),
  getProfile: (id) => request(`/users/${id}`),
  updateMe: (changes) => request('/users/me', { method: 'PATCH', body: changes }),
  updateSettings: (changes) => request('/users/me/settings', { method: 'PATCH', body: changes }),
}
