const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
      index: true,
    },
    cinema: {
      type: String,
      required: true,
      trim: true,
      maxLength: 255,
    },
    hall: {
      type: String,
      required: true,
      trim: true,
      maxLength: 100,
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
    },
    seatType: {
      type: String,
      required: true,
      enum: ['2D', '3D', 'IMAX', '4DX', 'VIP'],
      default: '2D',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    language: {
      type: String,
      required: true,
      enum: ['Vietsub', 'Thuyết minh', 'Lồng tiếng', 'Gốc'],
      default: 'Vietsub',
    },
    status: {
      type: String,
      required: true,
      enum: ['AVAILABLE', 'FULL', 'CANCELLED'],
      default: 'AVAILABLE',
    },
  },
  {
    timestamps: true,
    collection: 'showtimes',
  }
);

showtimeSchema.index({ movie: 1, startTime: 1 });
showtimeSchema.index({ movie: 1, cinema: 1, startTime: 1 });

module.exports = mongoose.models.Showtime || mongoose.model('Showtime', showtimeSchema);
