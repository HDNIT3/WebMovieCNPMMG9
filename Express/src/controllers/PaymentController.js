const ok = (res, data, message, statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const fail = (res, message, statusCode = 500) =>
  res.status(statusCode).json({ success: false, message });

const PaymentService = require('../services/PaymentService');

const PaymentController = {
  createPayment: async (req, res) => {
    try {
      const data = await PaymentService.createPaymentUrl(req);
      return ok(res, data, 'Tạo URL thanh toán thành công!', 201);
    } catch (e) {
      return fail(res, e.message, e.statusCode || 500);
    }
  }
  ,
  vnpayCallback: async (req, res) => {
    try {
      const result = await PaymentService.handleVnpayCallback(req);
      // Return minimal JSON: { bookingId, status }
      return res.json({ bookingId: result.bookingId || null, status: result.status || 'FAILED', email: result.email || null, number: result.number || null, message: result.message || null });
    } catch (e) {
      const bookingId = req.query?.bookingId || req.body?.bookingId || null;
      return res.json({ bookingId, status: 'FAILED', message: e.message });
    }
  },

  momoIpn: async (req, res) => {
    try {
      const result = await PaymentService.handleMomoIpn(req);
      return res.json({ bookingId: result.bookingId || null, status: result.status || 'FAILED', email: result.email || null, number: result.number || null, message: result.message || null });
    } catch (e) {
      return res.json({ bookingId: null, status: 'FAILED', message: e.message });
    }
  },

  momoCallback: async (req, res) => {
    try {
      const result = await PaymentService.handleMomoReturn(req);
      return res.json({ bookingId: result.bookingId || null, status: result.status || 'FAILED', email: result.email || null, number: result.number || null, message: result.message || null });
    } catch (e) {
      const bookingId = req.query?.bookingId || req.body?.bookingId || null;
      return res.json({ bookingId, status: 'FAILED', message: e.message });
    }
  }
};

module.exports = PaymentController;

