/**
 * Schémas Mongoose selon section 4 du cahier des charges
 */

const mongoose = require('mongoose');

// Schéma pour les fixtures quotidiennes avec expiration 24h
const FixtureSchema = new mongoose.Schema({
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
  apiData: {
    lastHomeFixtures: [{
      id: Number,
      scores: {
        halftime: {
          home: Number,
          away: Number
        },
        fulltime: {
          home: Number,
          away: Number
        }
      }
    }],
    lastAwayFixtures: [{
      id: Number,
      scores: {
        halftime: {
          home: Number,
          away: Number
        },
        fulltime: {
          home: Number,
          away: Number
        }
      }
    }],
    headToHead: [{
      id: Number,
      scores: {
        halftime: {
          home: Number,
          away: Number
        },
        fulltime: {
          home: Number,
          away: Number
        }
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
    confidence: {
      type: Number,
      min: 0,
      max: 100
    },
    reasoning: String
  },
  actualResult: {
    outcome: {
      type: String,
      enum: ['first_half_more', 'second_half_more', 'equal']
    },
    accuracy: Boolean
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiration: {
    type: Date,
    default: Date.now,
    expires: '24h' // Expiration automatique après 24h
  }
});

// Index pour optimiser les requêtes
FixtureSchema.index({ matchDate: 1, leagueId: 1 });
FixtureSchema.index({ apiFootballId: 1 });

module.exports = mongoose.model('Fixture', FixtureSchema);
