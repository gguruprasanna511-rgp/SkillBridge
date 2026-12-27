import axios from 'axios'

const defaultApiUrl = `${window.location.protocol}//${window.location.hostname}:4000/api/v1`

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || defaultApiUrl).replace(/\/+$/, ''),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('skillbridge-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    if (error.response?.status === 401 && !/\/auth\/(login|register)$/.test(url)) {
      window.dispatchEvent(new Event('skillbridge:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getApiErrorMessage(error) {
  if (!error.response) return 'The SkillBridge API could not be reached. Check the backend and API URL, then try again.'
  const data = error.response.data
  return data?.error?.message || data?.message || `Request failed (${error.response.status}).`
}

export async function submitContact(payload) {
  return api.post('/contact', payload)
}
