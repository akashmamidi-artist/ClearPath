import { createApi } from './axiosConfig'

const api = createApi('/api/notifications')

export const notificationApi = {
  getAll:       () => api.get('/'),
  getUnread:    () => api.get('/unread'),
  getUnreadCount: () => api.get('/unread/count'),
  markRead:     (id) => api.put(`/${id}/read`),
  markAllRead:  () => api.put('/read-all'),
}
