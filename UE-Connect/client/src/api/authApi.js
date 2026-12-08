import { request } from './client.js'

// Sign-in with a UE email and password (see server/src/routes/auth.js).
export const authApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (values) => request('/auth/register', { method: 'POST', body: values }),
  logout: () => request('/auth/logout', { method: 'POST' }),
}
