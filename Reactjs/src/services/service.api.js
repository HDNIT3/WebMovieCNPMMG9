import { requestJson } from './api.client.js'

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === null || typeof value === 'undefined' || value === '') {
      return
    }

    searchParams.set(key, `${value}`)
  })

  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

export function getServices(params = {}) {
  return requestJson(`/services${buildQuery(params)}`, { method: 'GET' })
}

