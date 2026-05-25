const mongoose = require('mongoose');
const Showtime = require('../models/showtime');
const Movie = require('../models/movie');
const Auditorium = require('../models/auditorium');
const pricingStrategyContext = require('../strategies/pricing');

const ShowtimeService = {
  /* ─── helpers ─────────────────────────────── */
  _requireValidId(id, label = 'ID') {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      const err = new Error(`${label} không hợp lệ.`);
      err.statusCode = 400;
      throw err;
    }
  },

  _requireMovie: async (movieId) => {
    const movie = await Movie.findById(movieId).select('_id').lean();
    if (!movie) {
      const err = new Error('Không tìm thấy phim.');
      err.statusCode = 404;
      throw err;
    }
  },

  _requireAuditorium: async (auditoriumId) => {
    const auditorium = await Auditorium.findById(auditoriumId).select('_id name').lean();
    if (!auditorium) {
      const err = new Error('Không tìm thấy phòng chiếu.');
      err.statusCode = 404;
      throw err;
    }
    return auditorium;
  },

  /* ─── build mongo filter from query params ─ */
  buildFilter: async (query = {}) => {
    const filter = {};

    if (query.movieId) {
      ShowtimeService._requireValidId(query.movieId, 'Movie ID');
      filter.movie = query.movieId;
    }

    // Filter by date: ?date=2025-12-25
    if (query.date) {
      const day = new Date(query.date);
      if (Number.isNaN(day.getTime())) {
        const err = new Error('Ngày không hợp lệ. Vui lòng dùng định dạng YYYY-MM-DD.');
        err.statusCode = 400;
        throw err;
      }
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.startTime = { $gte: day, $lt: nextDay };
    }

    // Filter only upcoming / from now
    if (query.upcoming === 'true') {
      filter.startTime = { ...(filter.startTime || {}), $gte: new Date() };
    }

    return filter;
  },

  /* ─── list ─────────────────────────────────── */
  getShowtimes: async (query = {}) => {
    const filter = await ShowtimeService.buildFilter(query);
    const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 50, 1), 200);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Showtime.find(filter)
        .sort({ startTime: 1 })
        .skip(skip)
        .limit(limit)
        .populate('movie', '_id title posterUrl durationMinutes')
        .populate('auditorium', '_id name seatCount')
        .lean(),
      Showtime.countDocuments(filter),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1),
      },
    };
  },

  /* ─── single ─────────────────────────────── */
  getShowtimeById: async (id) => {
    ShowtimeService._requireValidId(id, 'Showtime ID');
    const showtime = await Showtime.findById(id)
      .populate('movie', '_id title posterUrl durationMinutes')
      .populate('auditorium', '_id name seatCount totalRows totalColumns')
      .lean();
    if (!showtime) {
      const err = new Error('Không tìm thấy suất chiếu.');
      err.statusCode = 404;
      throw err;
    }
    return showtime;
  },

  /* ─── create ─────────────────────────────── */
  createShowtime: async (dto) => {
    ShowtimeService._requireValidId(dto.movie, 'Movie ID');
    await ShowtimeService._requireMovie(dto.movie);
    
    ShowtimeService._requireValidId(dto.auditorium, 'Auditorium ID');
    await ShowtimeService._requireAuditorium(dto.auditorium);

    const startTime = new Date(dto.startTime);
    if (Number.isNaN(startTime.getTime())) {
      const err = new Error('startTime không hợp lệ.');
      err.statusCode = 400;
      throw err;
    }

    let endTime;
    if (dto.endTime) {
      endTime = new Date(dto.endTime);
      if (Number.isNaN(endTime.getTime())) {
        const err = new Error('endTime không hợp lệ.');
        err.statusCode = 400;
        throw err;
      }
    }

    const standardPrice = dto.baseTicketPrice || 50000;

    const created = await Showtime.create({
      movie: dto.movie,
      auditorium: dto.auditorium,
      startTime,
      endTime,
      baseTicketPrice: pricingStrategyContext.getPrice(standardPrice, startTime),
    });

    return ShowtimeService.getShowtimeById(created._id);
  },

  /* ─── update ─────────────────────────────── */
  updateShowtime: async (id, dto) => {
    const showtime = await Showtime.findById(id);
    if (!showtime) {
      const err = new Error('Không tìm thấy suất chiếu.');
      err.statusCode = 404;
      throw err;
    }

    if (typeof dto.movie !== 'undefined') {
      ShowtimeService._requireValidId(dto.movie, 'Movie ID');
      await ShowtimeService._requireMovie(dto.movie);
      showtime.movie = dto.movie;
    }
    
    if (typeof dto.auditorium !== 'undefined') {
      ShowtimeService._requireValidId(dto.auditorium, 'Auditorium ID');
      await ShowtimeService._requireAuditorium(dto.auditorium);
      showtime.auditorium = dto.auditorium;
    }
    
    if (typeof dto.startTime !== 'undefined') showtime.startTime = new Date(dto.startTime);
    if (typeof dto.endTime !== 'undefined') showtime.endTime = dto.endTime ? new Date(dto.endTime) : undefined;
    
    if (typeof dto.baseTicketPrice !== 'undefined' || typeof dto.startTime !== 'undefined') {
      const standardPrice = typeof dto.baseTicketPrice !== 'undefined' ? dto.baseTicketPrice : 50000;
      showtime.baseTicketPrice = pricingStrategyContext.getPrice(standardPrice, showtime.startTime);
    }

    await showtime.save();
    return ShowtimeService.getShowtimeById(showtime._id);
  },

  /* ─── delete ─────────────────────────────── */
  deleteShowtime: async (id) => {
    ShowtimeService._requireValidId(id, 'Showtime ID');
    const showtime = await Showtime.findByIdAndDelete(id).lean();
    if (!showtime) {
      const err = new Error('Không tìm thấy suất chiếu.');
      err.statusCode = 404;
      throw err;
    }
    return showtime;
  },
};

module.exports = ShowtimeService;
