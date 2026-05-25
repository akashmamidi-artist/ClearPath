import { createApi } from './axiosConfig'

const api = createApi('')

export const corridorApi = {
  // Ambulance driver
  create:        (data) => api.post('/api/corridors', data),
  getStatus:     (id)   => api.get(`/api/corridors/${id}/status`),
  getMy:         ()     => api.get('/api/corridors/my'),
  complete:      (id)   => api.put(`/api/corridors/${id}/complete`),
  cancel:        (id)   => api.put(`/api/corridors/${id}/cancel`),

  // Traffic police officer
  getMyCheckpoints:    ()            => api.get('/api/officers/checkpoints'),
  updateCheckpoint:    (corridorId, data) => api.put(`/api/corridors/${corridorId}/checkpoints`, data),

  // Dispatcher / admin
  getActive: () => api.get('/api/corridors/active'),
  getAll:    () => api.get('/api/corridors/all'),
  getById:   (id) => api.get(`/api/corridors/${id}`),
}
