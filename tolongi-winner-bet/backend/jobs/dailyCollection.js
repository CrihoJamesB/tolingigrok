/**
 * Job cron pour la collecte quotidienne de données
 * Selon section 5.1 du cahier des charges
 */

const cron = require('node-cron');
const apiFootballService = require('../services/apiFootballService');
const apiFootballConfig = require('../services/apiFootballConfig');
const Fixture = require('../models/FixtureModel');

class DailyCollectionJob {
  constructor() {
    this.isRunning = false;
  }

  /**
   * Démarre les jobs cron selon le planning :
   * - Phase 1: Collecte (05:00)
   * - Phase 2: Analyse (06:00) - à implémenter semaine 3-4
   * - Phase 3: Combos (07:00) - à implémenter semaine 5-6
   */
  start() {
    console.log('[DailyCollection] Démarrage des jobs cron');

    // Phase 1: Collecte des données à 05:00 tous les jours
    cron.schedule('0 5 * * *', async () => {
      console.log('[DailyCollection] Début de la collecte quotidienne');
      await this.runDataCollection();
    });

    // Remise à zéro du compteur de requêtes API à minuit
    cron.schedule('0 0 * * *', () => {
      apiFootballService.resetRequestCount();
    });

    // Job de nettoyage des données expirées à 02:00
    cron.schedule('0 2 * * *', async () => {
      const databaseService = require('../services/database');
      await databaseService.cleanExpiredData();
    });

    console.log('[DailyCollection] Jobs cron configurés');
  }

  /**
   * Exécute la collecte de données pour aujourd'hui
   */
  async runDataCollection() {
    if (this.isRunning) {
      console.log('[DailyCollection] Collecte déjà en cours, ignorée');
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      const today = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD
      let totalFixtures = 0;
      let totalRequests = 0;

      console.log(`[DailyCollection] Collecte pour le ${today}`);

      // Collecter pour chaque ligue configurée
      for (const leagueId of apiFootballConfig.selectedLeagues) {
        try {
          console.log(`[DailyCollection] Collecte ligue ${leagueId}`);
          
          // Récupérer les fixtures du jour pour cette ligue
          const fixtures = await apiFootballService.getFixtures(today, leagueId);
          totalRequests++;

          if (!fixtures || fixtures.length === 0) {
            console.log(`[DailyCollection] Aucun match trouvé pour la ligue ${leagueId}`);
            continue;
          }

          // Traiter chaque fixture
          for (const fixtureData of fixtures) {
            await this.processFixture(fixtureData, leagueId);
            totalFixtures++;
          }

          // Pause entre les requêtes pour éviter le rate limiting
          await new Promise(resolve => setTimeout(resolve, 1000));

        } catch (error) {
          console.error(`[DailyCollection] Erreur ligue ${leagueId}:`, error.message);
          continue; // Continuer avec les autres ligues
        }
      }

      const duration = (Date.now() - startTime) / 1000;
      console.log(`[DailyCollection] Terminé: ${totalFixtures} fixtures, ${totalRequests} requêtes en ${duration}s`);

    } catch (error) {
      console.error('[DailyCollection] Erreur globale:', error.message);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Traite une fixture individuelle et la sauvegarde
   */
  async processFixture(fixtureData, leagueId) {
    try {
      const fixture = new Fixture({
        apiFootballId: fixtureData.fixture.id,
        matchDate: new Date(fixtureData.fixture.date),
        leagueId: leagueId,
        homeTeam: {
          id: fixtureData.teams.home.id,
          name: fixtureData.teams.home.name
        },
        awayTeam: {
          id: fixtureData.teams.away.id,
          name: fixtureData.teams.away.name
        },
        apiData: {
          lastHomeFixtures: [], // À remplir avec les données H2H et derniers matchs
          lastAwayFixtures: [],
          headToHead: []
        }
      });

      // Sauvegarder en base (upsert pour éviter les doublons)
      await Fixture.findOneAndUpdate(
        { apiFootballId: fixture.apiFootballId },
        fixture.toObject(),
        { upsert: true, new: true }
      );

      console.log(`[DailyCollection] Fixture sauvegardée: ${fixture.homeTeam.name} vs ${fixture.awayTeam.name}`);

    } catch (error) {
      console.error('[DailyCollection] Erreur processFixture:', error.message);
    }
  }

  /**
   * Exécute manuellement la collecte (pour les tests)
   */
  async runManual() {
    console.log('[DailyCollection] Exécution manuelle démarrée');
    await this.runDataCollection();
  }
}

module.exports = new DailyCollectionJob();
