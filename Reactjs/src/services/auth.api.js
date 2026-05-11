import { request, requestJson, requestWithRefresh } from './api.client.js' // import request hoặc requestJson ra sài chung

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

export async function fetchWithAuthRetry(path, options = {}) {
  return requestWithRefresh(path, options, refreshAuthSession)
}