const mongoose = require('mongoose');

const intelligencePointSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['OSINT', 'HUMINT', 'IMINT'],
    required: [true, 'Intelligence type is required'],
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  latitude: {
    type: Number,
    required: [true, 'Latitude is required'],
    min: -90,
    max: 90,
  },
  longitude: {
    type: Number,
    required: [true, 'Longitude is required'],
    min: -180,
    max: 180,
  },
  source: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    trim: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
  },
  imageUrl: {
    type: String,
  },
  thumbnailUrl: {
    type: String,
  },
  rawData: {
    type: mongoose.Schema.Types.Mixed,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 100,
    default: 50,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  status: {
    type: String,
    enum: ['active', 'archived', 'unverified'],
    default: 'active',
  },
}, {
  timestamps: true,
});

intelligencePointSchema.index({ latitude: 1, longitude: 1 });
intelligencePointSchema.index({ type: 1 });
intelligencePointSchema.index({ status: 1 });

module.exports = mongoose.model('IntelligencePoint', intelligencePointSchema);
