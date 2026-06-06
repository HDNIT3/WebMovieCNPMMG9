const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      default: null
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['NEW_MOVIE', 'NEW_SHOWTIME', 'SYSTEM'], 
      required: true 
    },
    relatedId: { 
      type: mongoose.Schema.Types.ObjectId, 
      refPath: 'onModel',
      default: null 
    },
    onModel: { 
      type: String, 
      enum: ['Movie', 'Showtime'],
      default: null 
    },
    isRead: { type: Boolean, default: false },
    readBy: [
      { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
      }
    ],
  },
  {
    timestamps: true,
    collection: 'notifications'
  }
);

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
