import { request } from './client.js'

// One function per API endpoint used by the app.
export const activitiesApi = {
  getAll: () => request('/activities'),
  getById: (id) => request(`/activities/${id}`),
  create: (values) => request('/activities', { method: 'POST', body: values }),
  update: (id, values) => request(`/activities/${id}`, { method: 'PATCH', body: values }),
  cancel: (id) => request(`/activities/${id}`, { method: 'DELETE' }),
  join: (id) => request(`/activities/${id}/join`, { method: 'POST' }),
  leave: (id) => request(`/activities/${id}/join`, { method: 'DELETE' }),
}
