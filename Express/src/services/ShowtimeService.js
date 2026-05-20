const mongoose = require('mongoose');
const Showtime = require('../models/showtime');
const Movie = require('../models/movie');

const VALID_SEAT_TYPES = ['2D', '3D', 'IMAX', '4DX', 'VIP'];
const VALID_LANGUAGES = ['Vietsub', 'Thuyết minh', 'Lồng tiếng', 'Gốc'];
const VALID_STATUSES = ['AVAILABLE', 'FULL', 'CANCELLED'];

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

  /* ─── build mongo filter from query params ─ */
  buildFilter(query = {}) {
    const filter = {};

    if (query.movieId) {
      ShowtimeService._requireValidId(query.movieId, 'Movie ID');
      filter.movie = query.movieId;
    }

    if (query.cinema) {
      filter.cinema = { $regex: query.cinema.trim(), $options: 'i' };
    }

    if (query.seatType) {
      if (!VALID_SEAT_TYPES.includes(query.seatType)) {
        const err = new Error('Loại ghế không hợp lệ.');
        err.statusCode = 400;
        throw err;
      }
      filter.seatType = query.seatType;
    }

    if (query.language) {
      if (!VALID_LANGUAGES.includes(query.language)) {
        const err = new Error('Ngôn ngữ không hợp lệ.');
        err.statusCode = 400;
        throw err;
      }
      filter.language = query.language;
    }

    if (query.status) {
      if (!VALID_STATUSES.includes(query.status)) {
        const err = new Error('Trạng thái suất chiếu không hợp lệ.');
        err.statusCode = 400;
        throw err;
      }
      filter.status = query.status;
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
    const filter = ShowtimeService.buildFilter(query);
    const page = Math.max(Number.parseInt(query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(query.limit, 10) || 50, 1), 200);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Showtime.find(filter)
        .sort({ startTime: 1 })
        .skip(skip)
        .limit(limit)
        .populate('movie', '_id title posterUrl durationMinutes')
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
      .lean();
    if (!showtime) {
      const err = new Error('Không tìm thấy suất chiếu.');
      err.statusCode = 404;
      throw err;
    }
    return showtime;
  },

  /* ─── get distinct cinemas for a movie ──── */
  getCinemasForMovie: async (movieId) => {
    ShowtimeService._requireValidId(movieId, 'Movie ID');
    const cinemas = await Showtime.distinct('cinema', { movie: movieId });
    return cinemas.sort();
  },

  /* ─── create ─────────────────────────────── */
  createShowtime: async (dto) => {
    ShowtimeService._requireValidId(dto.movie, 'Movie ID');
    await ShowtimeService._requireMovie(dto.movie);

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

    if (dto.availableSeats > dto.totalSeats) {
      const err = new Error('Số ghế trống không được lớn hơn tổng số ghế.');
      err.statusCode = 400;
      throw err;
    }

    const created = await Showtime.create({
      movie: dto.movie,
      cinema: dto.cinema,
      hall: dto.hall,
      startTime,
      endTime,
      seatType: dto.seatType,
      price: dto.price,
      totalSeats: dto.totalSeats,
      availableSeats: dto.availableSeats ?? dto.totalSeats,
      language: dto.language,
      status: dto.status || 'AVAILABLE',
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
    if (typeof dto.cinema !== 'undefined') showtime.cinema = dto.cinema;
    if (typeof dto.hall !== 'undefined') showtime.hall = dto.hall;
    if (typeof dto.startTime !== 'undefined') showtime.startTime = new Date(dto.startTime);
    if (typeof dto.endTime !== 'undefined') showtime.endTime = dto.endTime ? new Date(dto.endTime) : undefined;
    if (typeof dto.seatType !== 'undefined') showtime.seatType = dto.seatType;
    if (typeof dto.price !== 'undefined') showtime.price = dto.price;
    if (typeof dto.totalSeats !== 'undefined') showtime.totalSeats = dto.totalSeats;
    if (typeof dto.availableSeats !== 'undefined') showtime.availableSeats = dto.availableSeats;
    if (typeof dto.language !== 'undefined') showtime.language = dto.language;
    if (typeof dto.status !== 'undefined') showtime.status = dto.status;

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
