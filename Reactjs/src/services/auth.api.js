import { request, requestJson } from './api.client.js'

export async function refreshAuthSession() {
  return requestJson('/auth/refresh', { method: 'POST' })
}

export async function loginWithCredentials(credentials) {
  return requestJson('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function logoutSession() {
  await request('/auth/logout', { method: 'POST' })
}