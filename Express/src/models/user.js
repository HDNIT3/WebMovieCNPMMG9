const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    legacyId: { type: Number, index: true },
    email: { type: String },
    password: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    address: { type: String },
    phoneNumber: { type: String },
    gender: { type: Boolean },
    image: { type: String },
    role: { type: String },
    positionId: { type: String }
  },
  {
    timestamps: true,
    collection: 'users'
  }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);