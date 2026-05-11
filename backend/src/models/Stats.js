const mongoose = require('mongoose');

const SubjectStatsSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      enum: ['matematicas', 'lengua', 'ciencias'],
      required: true,
    },
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    activitiesCompleted: { type: Number, default: 0 },
    activitiesFailed: { type: Number, default: 0 },
  },
  { _id: false }
);

const StatsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    subjectStats: {
      type: [SubjectStatsSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Stats', StatsSchema);