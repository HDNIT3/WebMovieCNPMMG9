import { buildApiUrl } from '../util/api.js'

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
}

export async function request(path, options = {}) {
  return fetch(buildApiUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      ...DEFAULT_HEADERS,
      ...(options.headers || {}),
    },
  })
}

export async function requestJson(path, options = {}) {
  const response = await request(path, options)
  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
  }

  return payload.data
}

export async function requestWithRefresh(path, options = {}, refreshHandler) {
  const response = await request(path, options)

  if (response.status !== 401 || typeof refreshHandler !== 'function' || path.startsWith('/auth/')) {
    return response
  }

  try {
    await refreshHandler()
  } catch {
    return response
  }

  return request(path, options)
}