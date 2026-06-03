const ok = (res, data, message, statusCode = 200) =>
  res.status(statusCode).json({ success: true, message, data });

const fail = (res, message, statusCode = 500) =>
  res.status(statusCode).json({ success: false, message });

const PaymentService = require('../services/PaymentService');
const Payment = require('../models/payment');
const Booking = require('../models/booking');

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
  },

  // Admin: lấy danh sách thanh toán
  getPayments: async (req, res) => {
    try {
      const {
        page = 1,
        limit = 10,
        method,
        status,
        q,
      } = req.query;

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
      const skip = (pageNum - 1) * limitNum;

      // Lọc booking theo status và keyword
      let bookingFilter = {};
      if (status) bookingFilter.status = status;

      // Lấy tất cả payments (có populate booking)
      let paymentQuery = Payment.find()
        .populate({
          path: 'booking',
          match: bookingFilter,
          populate: [
            { path: 'user', select: 'firstName lastName email username' },
            { path: 'showtime', select: 'startTime', populate: { path: 'movie', select: 'title' } },
          ]
        })
        .sort({ createdAt: -1 });

      if (method) {
        paymentQuery = Payment.find({ paymentMethod: method })
          .populate({
            path: 'booking',
            match: bookingFilter,
            populate: [
              { path: 'user', select: 'firstName lastName email username' },
              { path: 'showtime', select: 'startTime', populate: { path: 'movie', select: 'title' } },
            ]
          })
          .sort({ createdAt: -1 });
      }

      const allPayments = await paymentQuery.exec();

      // Lọc ra những payment có booking hợp lệ (do populate với match có thể null)
      let filtered = allPayments.filter(p => p.booking != null);

      // Filter keyword theo email/name booking
      if (q) {
        const kw = q.toLowerCase();
        filtered = filtered.filter(p => {
          const user = p.booking?.user;
          const email = (user?.email || p.email || '').toLowerCase();
          const name = `${user?.firstName || ''} ${user?.lastName || ''}`.toLowerCase();
          const movieTitle = (p.booking?.showtime?.movie?.title || '').toLowerCase();
          return email.includes(kw) || name.includes(kw) || movieTitle.includes(kw) || p.paymentMethod?.toLowerCase().includes(kw);
        });
      }

      const total = filtered.length;
      const paginated = filtered.slice(skip, skip + limitNum);

      return ok(res, {
        items: paginated,
        total,
        currentPage: pageNum,
        totalPage: Math.ceil(total / limitNum),
      }, 'Lấy danh sách thanh toán thành công!');
    } catch (e) {
      return fail(res, e.message || 'Lấy danh sách thanh toán thất bại.', 500);
    }
  },

  getPaymentById: async (req, res) => {
    try {
      const payment = await Payment.findById(req.params.id)
        .populate({
          path: 'booking',
          populate: [
            { path: 'user', select: 'firstName lastName email username phone' },
            { path: 'showtime', select: 'startTime', populate: { path: 'movie', select: 'title posterUrl' } },
            { path: 'tickets' },
          ]
        });

      if (!payment) {
        return fail(res, 'Không tìm thấy thanh toán.', 404);
      }

      return ok(res, payment, 'Lấy chi tiết thanh toán thành công!');
    } catch (e) {
      return fail(res, e.message || 'Lấy chi tiết thanh toán thất bại.', 500);
    }
  },
};

module.exports = PaymentController;


