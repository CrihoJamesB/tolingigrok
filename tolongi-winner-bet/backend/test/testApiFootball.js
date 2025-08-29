/**
 * Script de test pour vérifier la configuration API-Football
 * Checkpoint: Tester 5 req API manuelles et vérifier <10 req
 */

require('dotenv').config();
const apiFootballService = require('../services/apiFootballService');
const apiFootballConfig = require('../services/apiFootballConfig');

async function testApiFootball() {
  console.log('[Test] Début des tests API-Football');
  console.log('[Test] Configuration:', {
    baseURL: apiFootballConfig.baseURL,
    leagues: apiFootballConfig.selectedLeagues,
    maxRequests: apiFootballConfig.rateLimit.maxPerDay
  });

  try {
    const today = new Date().toISOString().split('T')[0];
    console.log(`[Test] Date de test: ${today}`);

    // Test 1: Récupérer fixtures Premier League
    console.log('\n[Test 1] Fixtures Premier League...');
    const fixtures = await apiFootballService.getFixtures(today, 39);
    console.log(`[Test 1] ✅ ${fixtures.length} fixtures trouvées`);
    console.log(`[Test 1] Requêtes utilisées: ${apiFootballService.getRequestCount()}/100`);

    if (fixtures.length > 0) {
      const fixture = fixtures[0];
      console.log(`[Test 1] Exemple: ${fixture.teams.home.name} vs ${fixture.teams.away.name}`);

      // Test 2: Head-to-Head
      console.log('\n[Test 2] Head-to-Head...');
      const h2h = await apiFootballService.getHeadToHead(
        fixture.teams.home.id, 
        fixture.teams.away.id, 
        5
      );
      console.log(`[Test 2] ✅ ${h2h.length} matchs H2H trouvés`);
      console.log(`[Test 2] Requêtes utilisées: ${apiFootballService.getRequestCount()}/100`);

      // Test 3: Derniers matchs équipe domicile
      console.log('\n[Test 3] Derniers matchs équipe domicile...');
      const homeFixtures = await apiFootballService.getLastFixtures(fixture.teams.home.id, 5);
      console.log(`[Test 3] ✅ ${homeFixtures.length} derniers matchs trouvés`);
      console.log(`[Test 3] Requêtes utilisées: ${apiFootballService.getRequestCount()}/100`);

      // Test 4: Derniers matchs équipe extérieure
      console.log('\n[Test 4] Derniers matchs équipe extérieure...');
      const awayFixtures = await apiFootballService.getLastFixtures(fixture.teams.away.id, 5);
      console.log(`[Test 4] ✅ ${awayFixtures.length} derniers matchs trouvés`);
      console.log(`[Test 4] Requêtes utilisées: ${apiFootballService.getRequestCount()}/100`);

      // Test 5: Statistiques équipe (optionnel)
      console.log('\n[Test 5] Statistiques équipe...');
      try {
        const stats = await apiFootballService.getTeamStatistics(fixture.teams.home.id, 39, 2024);
        console.log(`[Test 5] ✅ Statistiques récupérées`);
        console.log(`[Test 5] Requêtes utilisées: ${apiFootballService.getRequestCount()}/100`);
      } catch (error) {
        console.log(`[Test 5] ⚠️ Statistiques non disponibles: ${error.message}`);
      }
    }

    // Résumé final
    console.log('\n[Test] ===== RÉSUMÉ =====');
    console.log(`[Test] ✅ Tests terminés avec succès`);
    console.log(`[Test] 📊 Total requêtes: ${apiFootballService.getRequestCount()}/100`);
    console.log(`[Test] 🎯 Objectif <10 req: ${apiFootballService.getRequestCount() < 10 ? '✅' : '❌'}`);

  } catch (error) {
    console.error('[Test] ❌ Erreur lors des tests:', error.message);
    console.log(`[Test] 📊 Requêtes avant erreur: ${apiFootballService.getRequestCount()}/100`);
  }
}

// Exécuter les tests si ce fichier est lancé directement
if (require.main === module) {
  testApiFootball();
}

module.exports = testApiFootball;
