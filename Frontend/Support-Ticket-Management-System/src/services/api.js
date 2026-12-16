const API_BASE_URL = import.meta.env.VITE_API_URL || ''
const TOKEN_KEY = 'support-desk-token'

async function request(path, options = {}) {
  const headers = { ...options.headers }
  const token = localStorage.getItem(TOKEN_KEY)

  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const error = new Error(payload?.message || 'Something went wrong. Please try again.')
    error.status = response.status
    throw error
  }

  return payload
}

export const authApi = {
  login: (credentials) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
}

export const ticketApi = {
  list: () => request('/api/tickets'),
  get: (id) => request(`/api/tickets/${id}`),
  create: (ticket) =>
    request('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(ticket),
    }),
  updateStatus: (id, status) =>
    request(`/api/tickets/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  remove: (id) =>
    request(`/api/tickets/${id}`, {
      method: 'DELETE',
    }),
}
