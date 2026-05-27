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
      const data = {
        bookingId: result.bookingId || null,
        status: result.status || 'FAILED',
        email: result.email || null,
        number: result.number || null,
        message: result.message || null
      };
      return ok(res, data, result.message || 'Thanh toán qua VNPAY thành công');
    } catch (e) {
      const bookingId = req.query?.bookingId || req.body?.bookingId || null;
      return fail(res, e.message || 'Thanh toán qua VNPAY thất bại');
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
      const data = {
        bookingId: result.bookingId || null,
        status: result.status || 'FAILED',
        email: result.email || null,
        number: result.number || null,
        message: result.message || null
      };
      return ok(res, data, result.message || 'Thanh toán qua MOMO thành công');
    } catch (e) {
      const bookingId = req.query?.bookingId || req.body?.bookingId || null;
      return fail(res, e.message || 'Thanh toán qua MOMO thất bại');
    }
  }
};

module.exports = PaymentController;

