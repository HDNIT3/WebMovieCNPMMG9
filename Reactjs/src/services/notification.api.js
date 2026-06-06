import { requestJson } from './api.client.js'

export async function getNotifications(params = {}) {
  const { page = 1, limit = 10 } = params;
  return requestJson(`/notifications?page=${page}&limit=${limit}`, {
    method: 'GET'
  });
}

export async function readNotification(id) {
  return requestJson(`/notifications/${id}/read`, {
    method: 'PUT'
  });
}

export async function readAllNotifications() {
  return requestJson('/notifications/read-all', {
    method: 'PUT'
  });
}
