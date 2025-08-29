/**
 * Serveur de démonstration pour tester sans clés API réelles
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Middleware de logging
app.use((req, res, next) => {
  console.log(`[Demo] ${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Route de santé
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'Tolongi Demo Server',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Route de démonstration des fixtures
app.get('/api/demo/fixtures', (req, res) => {
  const mockFixtures = [
    {
      id: 1,
      homeTeam: 'Arsenal',
      awayTeam: 'Chelsea',
      league: 'Premier League',
      date: new Date().toISOString(),
      prediction: {
        outcome: 'first_half_more',
        probabilities: { first: 65, second: 25, equal: 10 },
        confidence: 85,
        reasoning: 'Arsenal marque 70% de ses buts en première mi-temps à domicile'
      }
    },
    {
      id: 2,
      homeTeam: 'Barcelona',
      awayTeam: 'Real Madrid',
      league: 'La Liga',
      date: new Date().toISOString(),
      prediction: {
        outcome: 'second_half_more',
        probabilities: { first: 30, second: 60, equal: 10 },
        confidence: 82,
        reasoning: 'El Clasico historiquement plus intense en seconde période'
      }
    },
    {
      id: 3,
      homeTeam: 'Bayern Munich',
      awayTeam: 'Dortmund',
      league: 'Bundesliga',
      date: new Date().toISOString(),
      prediction: {
        outcome: 'equal',
        probabilities: { first: 40, second: 35, equal: 25 },
        confidence: 78,
        reasoning: 'Matchs équilibrés entre ces deux équipes'
      }
    }
  ];

  res.json({
    success: true,
    count: mockFixtures.length,
    data: mockFixtures
  });
});

// Route de démonstration des combos
app.get('/api/demo/combos', (req, res) => {
  const mockCombos = [
    {
      id: 1,
      fixtures: [1, 2],
      avgConfidence: 83.5,
      size: 2
    },
    {
      id: 2,
      fixtures: [1, 2, 3],
      avgConfidence: 81.7,
      size: 3
    }
  ];

  res.json({
    success: true,
    count: mockCombos.length,
    data: mockCombos
  });
});

// Route de test de configuration
app.get('/api/demo/config', (req, res) => {
  res.json({
    success: true,
    config: {
      apiFootball: {
        configured: !!process.env.API_FOOTBALL_KEY,
        maxRequests: 100
      },
      database: {
        configured: !!process.env.MONGODB_URI
      },
      groq: {
        configured: !!process.env.GROQ_API_KEY
      }
    },
    message: 'Configuration du serveur de démonstration'
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl,
    availableRoutes: [
      'GET /health',
      'GET /api/demo/fixtures',
      'GET /api/demo/combos',
      'GET /api/demo/config'
    ]
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`[Demo] 🚀 Serveur de démonstration démarré sur le port ${PORT}`);
  console.log(`[Demo] 🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`[Demo] 📊 Fixtures: http://localhost:${PORT}/api/demo/fixtures`);
  console.log(`[Demo] 🎯 Combos: http://localhost:${PORT}/api/demo/combos`);
  console.log(`[Demo] ⚙️  Config: http://localhost:${PORT}/api/demo/config`);
});

module.exports = app;
