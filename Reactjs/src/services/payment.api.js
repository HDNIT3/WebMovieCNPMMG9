import { requestJson } from './api.client.js'

export const paymentApi = {
  createPayment: (bookingId, method) => requestJson('/api/payment', {
    method: 'POST',
    body: JSON.stringify({ bookingId, method }),
  }),
}
