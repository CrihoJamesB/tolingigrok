/**
 * Serveur Express principal pour l'API Backend
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const databaseService = require('./services/database');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware de logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes de santé
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    database: databaseService.isHealthy() ? 'Connected' : 'Disconnected'
  });
});

// Routes API (à ajouter plus tard)
// app.use('/api/fixtures', require('./routes/fixtures'));
// app.use('/api/combos', require('./routes/combos'));
// app.use('/api/auth', require('./routes/auth'));

// Middleware de gestion d'erreur global
app.use((error, req, res, next) => {
  console.error('[Server] Erreur:', error.message);
  res.status(500).json({
    error: 'Erreur interne du serveur',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Une erreur est survenue'
  });
});

// Route 404
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée',
    path: req.originalUrl
  });
});

/**
 * Démarre le serveur
 */
async function startServer() {
  try {
    // Connexion à la base de données
    await databaseService.connect();
    
    // Démarrage du serveur
    app.listen(PORT, () => {
      console.log(`[Server] Serveur démarré sur le port ${PORT}`);
      console.log(`[Server] Environnement: ${process.env.NODE_ENV || 'development'}`);
      console.log(`[Server] Health check: http://localhost:${PORT}/health`);
    });

  } catch (error) {
    console.error('[Server] Erreur lors du démarrage:', error.message);
    process.exit(1);
  }
}

// Gestion de l'arrêt propre
process.on('SIGTERM', async () => {
  console.log('[Server] Signal SIGTERM reçu, arrêt en cours...');
  await databaseService.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Server] Signal SIGINT reçu, arrêt en cours...');
  await databaseService.disconnect();
  process.exit(0);
});

// Démarrage du serveur si ce fichier est exécuté directement
if (require.main === module) {
  startServer();
}

module.exports = app;
