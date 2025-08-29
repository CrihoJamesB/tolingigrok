/**
 * Configuration centralisée de l'application
 */

require('dotenv').config();

const config = {
  // Configuration de l'environnement
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3001,
  
  // Configuration API-Football
  apiFootball: {
    key: process.env.API_FOOTBALL_KEY,
    baseURL: process.env.API_FOOTBALL_BASE_URL || 'https://v3.football.api-sports.io',
    maxRequestsPerDay: parseInt(process.env.MAX_REQUESTS_PER_DAY) || 100,
    maxConcurrentRequests: parseInt(process.env.MAX_CONCURRENT_REQUESTS) || 5
  },
  
  // Configuration base de données
  database: {
    uri: process.env.MONGODB_URI,
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  
  // Configuration Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379'
  },
  
  // Configuration JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  
  // Configuration Groq
  groq: {
    apiKey: process.env.GROQ_API_KEY
  },
  
  // Validation de la configuration
  validate() {
    const required = [
      'API_FOOTBALL_KEY',
      'MONGODB_URI',
      'JWT_SECRET'
    ];
    
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Variables d'environnement manquantes: ${missing.join(', ')}`);
    }
    
    console.log('[Config] ✅ Configuration validée');
    return true;
  }
};

module.exports = config;
