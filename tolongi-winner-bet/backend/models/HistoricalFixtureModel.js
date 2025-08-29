/**
 * Schéma pour les fixtures historiques (sans expiration)
 */

const mongoose = require('mongoose');

// Schéma pour les fixtures historiques (pour backtesting)
const HistoricalFixtureSchema = new mongoose.Schema({
  apiFootballId: {
    type: Number,
    required: true,
    unique: true
  },
  matchDate: {
    type: Date,
    required: true
  },
  leagueId: {
    type: Number,
    required: true
  },
  homeTeam: {
    id: { type: Number, required: true },
    name: { type: String, required: true }
  },
  awayTeam: {
    id: { type: Number, required: true },
    name: { type: String, required: true }
  },
  scores: {
    halftime: {
      home: { type: Number, default: 0 },
      away: { type: Number, default: 0 }
    },
    fulltime: {
      home: { type: Number, required: true },
      away: { type: Number, required: true }
    }
  },
  apiData: {
    lastHomeFixtures: [{
      id: Number,
      scores: {
        halftime: { home: Number, away: Number },
        fulltime: { home: Number, away: Number }
      }
    }],
    lastAwayFixtures: [{
      id: Number,
      scores: {
        halftime: { home: Number, away: Number },
        fulltime: { home: Number, away: Number }
      }
    }],
    headToHead: [{
      id: Number,
      scores: {
        halftime: { home: Number, away: Number },
        fulltime: { home: Number, away: Number }
      }
    }]
  },
  prediction: {
    outcome: {
      type: String,
      enum: ['first_half_more', 'second_half_more', 'equal']
    },
    probabilities: {
      first: { type: Number, min: 0, max: 100 },
      second: { type: Number, min: 0, max: 100 },
      equal: { type: Number, min: 0, max: 100 }
    },
    confidence: { type: Number, min: 0, max: 100 },
    reasoning: String
  },
  actualResult: {
    outcome: {
      type: String,
      enum: ['first_half_more', 'second_half_more', 'equal'],
      required: true
    },
    accuracy: { type: Boolean, required: true }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index pour optimiser les requêtes de backtesting
HistoricalFixtureSchema.index({ matchDate: 1, leagueId: 1 });
HistoricalFixtureSchema.index({ apiFootballId: 1 });
HistoricalFixtureSchema.index({ 'actualResult.accuracy': 1 });

module.exports = mongoose.model('HistoricalFixture', HistoricalFixtureSchema);
