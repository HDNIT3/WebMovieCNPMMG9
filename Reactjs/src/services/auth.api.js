import { buildApiUrl } from '../util/api.js'

async function parseJsonResponse(response) {
  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'Đã xảy ra lỗi. Vui lòng thử lại.')
  }

  return payload.data
}

export async function refreshAuthSession() {
  const response = await fetch(buildApiUrl('/auth/refresh'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return parseJsonResponse(response)
}

export async function loginWithCredentials(credentials) {
  const response = await fetch(buildApiUrl('/auth/login'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  })

  return parseJsonResponse(response)
}

export async function logoutSession() {
  await fetch(buildApiUrl('/auth/logout'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

export async function fetchWithAuthRetry(path, options = {}) {
  const response = await fetch(buildApiUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  if (response.status !== 401 || path.startsWith('/auth/')) {
    return response
  }

  try {
    await refreshAuthSession()
  } catch {
    return response
  }

  return fetch(buildApiUrl(path), {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
}