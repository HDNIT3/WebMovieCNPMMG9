import { requestJson } from './api.client.js'

export function getProfile() {
  return requestJson('/user/getProfile', { method: 'GET' })
}

export function updateProfile(payload) {
  return requestJson('/user/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}