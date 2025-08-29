/**
 * Configuration et connexion MongoDB Atlas
 */

const mongoose = require('mongoose');

class DatabaseService {
  constructor() {
    this.isConnected = false;
  }

  /**
   * Connecte à MongoDB Atlas
   */
  async connect() {
    try {
      if (this.isConnected) {
        console.log('[Database] Déjà connecté à MongoDB');
        return;
      }

      const mongoUri = process.env.MONGODB_URI;
      if (!mongoUri) {
        throw new Error('MONGODB_URI non défini dans les variables d\'environnement');
      }

      await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });

      this.isConnected = true;
      console.log('[Database] Connecté à MongoDB Atlas avec succès');

      // Gestion des événements de connexion
      mongoose.connection.on('error', (error) => {
        console.error('[Database] Erreur MongoDB:', error);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        console.log('[Database] Déconnecté de MongoDB');
        this.isConnected = false;
      });

      process.on('SIGINT', this.disconnect.bind(this));

    } catch (error) {
      console.error('[Database] Erreur de connexion MongoDB:', error.message);
      throw error;
    }
  }

  /**
   * Déconnecte de MongoDB
   */
  async disconnect() {
    try {
      await mongoose.connection.close();
      this.isConnected = false;
      console.log('[Database] Déconnecté de MongoDB');
    } catch (error) {
      console.error('[Database] Erreur lors de la déconnexion:', error.message);
    }
  }

  /**
   * Vérifie l'état de la connexion
   */
  isHealthy() {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  /**
   * Nettoie les données expirées manuellement (backup pour l'expiration automatique)
   */
  async cleanExpiredData() {
    try {
      const Fixture = require('../models/FixtureModel');
      const Combo = require('../models/ComboModel');

      const now = new Date();
      
      // Supprimer les fixtures expirées (plus de 24h)
      const expiredFixtures = await Fixture.deleteMany({
        createdAt: { $lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
      });

      // Supprimer les combos expirés
      const expiredCombos = await Combo.deleteMany({
        createdAt: { $lt: new Date(now.getTime() - 24 * 60 * 60 * 1000) }
      });

      console.log(`[Database] Nettoyage: ${expiredFixtures.deletedCount} fixtures, ${expiredCombos.deletedCount} combos supprimés`);
      
    } catch (error) {
      console.error('[Database] Erreur lors du nettoyage:', error.message);
    }
  }
}

module.exports = new DatabaseService();
