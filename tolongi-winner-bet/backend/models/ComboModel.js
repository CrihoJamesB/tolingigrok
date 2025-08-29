/**
 * Schéma pour les combos de prédictions
 */

const mongoose = require('mongoose');

const ComboSchema = new mongoose.Schema({
  fixtures: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Fixture',
    required: true
  }],
  avgConfidence: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  size: {
    type: Number,
    required: true,
    enum: [3, 4, 5] // Combos de 3, 4 ou 5 matchs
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
ComboSchema.index({ avgConfidence: -1 });
ComboSchema.index({ size: 1 });
ComboSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Combo', ComboSchema);
