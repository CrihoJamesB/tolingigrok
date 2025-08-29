/**
 * Service API-Football avec rate limiter et gestion d'erreurs
 * Selon section 3 du cahier des charges
 */

const axios = require('axios');
const apiFootballConfig = require('./apiFootballConfig');

class ApiFootballService {
  constructor() {
    this.requestCount = 0;
    this.maxRequestsPerDay = apiFootballConfig.rateLimit.maxPerDay;
    this.requestQueue = [];
    this.isProcessing = false;
    
    // Configuration Axios avec intercepteurs
    this.client = axios.create({
      baseURL: apiFootballConfig.baseURL,
      headers: apiFootballConfig.headers,
      timeout: 10000
    });

    this.setupInterceptors();
  }

  setupInterceptors() {
    // Intercepteur pour compter les requêtes
    this.client.interceptors.request.use((config) => {
      this.requestCount++;
      console.log(`[API-Football] Requête ${this.requestCount}/${this.maxRequestsPerDay}: ${config.url}`);
      
      if (this.requestCount > this.maxRequestsPerDay) {
        throw new Error(`Limite quotidienne de ${this.maxRequestsPerDay} requêtes dépassée`);
      }
      
      return config;
    });

    // Intercepteur pour gérer les erreurs avec backoff exponentiel
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const config = error.config;
        
        if (error.response?.status === 429 && !config._retry) {
          config._retry = true;
          const delay = Math.pow(2, (config._retryCount || 0)) * 1000;
          console.log(`[API-Football] Rate limited, retry dans ${delay}ms`);
          
          await new Promise(resolve => setTimeout(resolve, delay));
          config._retryCount = (config._retryCount || 0) + 1;
          
          return this.client(config);
        }
        
        throw error;
      }
    );
  }

  /**
   * Récupère les fixtures d'une date et ligue donnée
   * Endpoint: /fixtures?date={YYYY-MM-DD}&league={id}
   */
  async getFixtures(date, leagueId) {
    try {
      const response = await this.client.get('/fixtures', {
        params: {
          date: date, // Format: YYYY-MM-DD
          league: leagueId
        }
      });

      return response.data.response;
    } catch (error) {
      console.error(`[API-Football] Erreur getFixtures:`, error.message);
      throw new Error(`Erreur lors de la récupération des fixtures: ${error.message}`);
    }
  }

  /**
   * Récupère les confrontations directes entre deux équipes
   * Endpoint: /fixtures/head2head?h2h={team1Id}-{team2Id}&last=10
   */
  async getHeadToHead(team1Id, team2Id, last = 10) {
    try {
      const response = await this.client.get('/fixtures/head2head', {
        params: {
          h2h: `${team1Id}-${team2Id}`,
          last: last
        }
      });

      return response.data.response;
    } catch (error) {
      console.error(`[API-Football] Erreur getHeadToHead:`, error.message);
      throw new Error(`Erreur lors de la récupération H2H: ${error.message}`);
    }
  }

  /**
   * Récupère les derniers matchs d'une équipe
   * Endpoint: /fixtures?team={id}&last=10
   */
  async getLastFixtures(teamId, last = 10) {
    try {
      const response = await this.client.get('/fixtures', {
        params: {
          team: teamId,
          last: last
        }
      });

      return response.data.response;
    } catch (error) {
      console.error(`[API-Football] Erreur getLastFixtures:`, error.message);
      throw new Error(`Erreur lors de la récupération des derniers matchs: ${error.message}`);
    }
  }

  /**
   * Récupère les statistiques d'une équipe pour une saison
   * Endpoint: /teams/statistics?team={id}&league={id}&season={year}
   */
  async getTeamStatistics(teamId, leagueId, season) {
    try {
      const response = await this.client.get('/teams/statistics', {
        params: {
          team: teamId,
          league: leagueId,
          season: season
        }
      });

      return response.data.response;
    } catch (error) {
      console.error(`[API-Football] Erreur getTeamStatistics:`, error.message);
      throw new Error(`Erreur lors de la récupération des statistiques: ${error.message}`);
    }
  }

  /**
   * Récupère les fixtures historiques pour le backtesting
   * Endpoint: /fixtures?from={date}&to={date}&league={id}
   */
  async getHistoricalFixtures(fromDate, toDate, leagueId) {
    try {
      const response = await this.client.get('/fixtures', {
        params: {
          from: fromDate,
          to: toDate,
          league: leagueId
        }
      });

      return response.data.response;
    } catch (error) {
      console.error(`[API-Football] Erreur getHistoricalFixtures:`, error.message);
      throw new Error(`Erreur lors de la récupération des fixtures historiques: ${error.message}`);
    }
  }

  /**
   * Retourne le nombre de requêtes effectuées aujourd'hui
   */
  getRequestCount() {
    return this.requestCount;
  }

  /**
   * Remet à zéro le compteur de requêtes (à appeler à minuit)
   */
  resetRequestCount() {
    this.requestCount = 0;
    console.log('[API-Football] Compteur de requêtes remis à zéro');
  }
}

module.exports = new ApiFootballService();
