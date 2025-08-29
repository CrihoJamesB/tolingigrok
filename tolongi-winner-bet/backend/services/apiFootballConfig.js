/**
 * Configuration API-Football selon section 2.2 du cahier des charges
 */

const apiFootballConfig = {
  baseURL: 'https://v3.football.api-sports.io',
  apiKey: process.env.API_FOOTBALL_KEY,
  headers: {
    'x-rapidapi-host': 'v3.football.api-sports.io',
    'x-rapidapi-key': process.env.API_FOOTBALL_KEY
  },
  rateLimit: {
    maxPerDay: 100,
    maxConcurrent: 5,
    retryOnError: true,
    backoff: 'exponential'
  },
  // Top ligues selon le cahier des charges
  selectedLeagues: [
    39,  // Premier League
    140, // La Liga
    135, // Serie A
    78,  // Bundesliga
    61,  // Ligue 1
    128, // MLS
    2    // Champions League
  ],
  cacheStrategy: {
    leagues: 86400,    // 1 jour
    fixtures: 3600,    // 1 heure
    historical: 86400  // 1 jour
  },
  endpoints: {
    fixtures: '/fixtures',
    headToHead: '/fixtures/head2head',
    teamStatistics: '/teams/statistics'
  }
};

module.exports = apiFootballConfig;
