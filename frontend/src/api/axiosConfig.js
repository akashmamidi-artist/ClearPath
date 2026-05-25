import axios from 'axios'

const GATEWAY = 'http://localhost:8990'

export function createApi(basePath) {
  const instance = axios.create({ baseURL: GATEWAY + basePath })

  instance.interceptors.request.use(config => {
    const token = localStorage.getItem('clearpath_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  instance.interceptors.response.use(
    res => res,
    err => {
      if (err.response?.status === 401) {
        localStorage.removeItem('clearpath_token')
        localStorage.removeItem('clearpath_user')
        window.location.href = '/login'
      }
      return Promise.reject(err)
    }
  )
  return instance
}
