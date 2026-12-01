import { request } from './client.js'

// Demo sign-in (no passwords - see server/src/routes/auth.js).
export const authApi = {
  login: (email) => request('/auth/login', { method: 'POST', body: { email } }),
  register: (values) => request('/auth/register', { method: 'POST', body: values }),
  logout: () => request('/auth/logout', { method: 'POST' }),
}
