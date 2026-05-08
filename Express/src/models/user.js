const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    legacyId:    { type: Number, index: true },
    username:    { type: String, unique: true, sparse: true },
    email:       { type: String, unique: true, sparse: true },
    password:    { type: String },
    firstName:   { type: String },
    lastName:    { type: String },
    address:     { type: String },
    phoneNumber: { type: String, unique: true, sparse: true },
    gender:      { type: Boolean },
    image:       { type: String },
    role:        { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    positionId:  { type: String },
    status:      { type: String, enum: ['PENDING', 'ACTIVE', 'INACTIVE'], default: 'PENDING' }
  },
  {
    timestamps: true,
    collection: 'users'
  }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);