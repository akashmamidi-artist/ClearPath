import { createApi } from './axiosConfig'

const api = createApi('/api/auth')

export const authApi = {
  register:        (data) => api.post('/register', data),
  login:           (data) => api.post('/login', data),
  getProfile:      ()     => api.get('/profile'),
  updateLocation:  (data) => api.put('/location', data),
}
