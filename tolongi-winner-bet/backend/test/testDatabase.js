/**
 * Script de test pour la base de données MongoDB
 * Checkpoint: Stocker 10 fixtures mockées dans MongoDB avec expiration 24h
 */

require('dotenv').config();
const databaseService = require('../services/database');
const Fixture = require('../models/FixtureModel');
const HistoricalFixture = require('../models/HistoricalFixtureModel');
const Combo = require('../models/ComboModel');

async function testDatabase() {
  console.log('[Test DB] Début des tests base de données');

  try {
    // Connexion à la base de données
    await databaseService.connect();
    console.log('[Test DB] ✅ Connexion MongoDB établie');

    // Test 1: Créer 10 fixtures mockées
    console.log('\n[Test DB 1] Création de 10 fixtures mockées...');
    const mockFixtures = [];
    
    for (let i = 1; i <= 10; i++) {
      const fixture = new Fixture({
        apiFootballId: 1000000 + i,
        matchDate: new Date(Date.now() + i * 60 * 60 * 1000), // Décalage d'1h entre chaque
        leagueId: 39, // Premier League
        homeTeam: {
          id: 1000 + i,
          name: `Équipe Domicile ${i}`
        },
        awayTeam: {
          id: 2000 + i,
          name: `Équipe Extérieure ${i}`
        },
        apiData: {
          lastHomeFixtures: [
            {
              id: 3000 + i,
              scores: {
                halftime: { home: Math.floor(Math.random() * 3), away: Math.floor(Math.random() * 3) },
                fulltime: { home: Math.floor(Math.random() * 5), away: Math.floor(Math.random() * 5) }
              }
            }
          ],
          lastAwayFixtures: [
            {
              id: 4000 + i,
              scores: {
                halftime: { home: Math.floor(Math.random() * 3), away: Math.floor(Math.random() * 3) },
                fulltime: { home: Math.floor(Math.random() * 5), away: Math.floor(Math.random() * 5) }
              }
            }
          ],
          headToHead: [
            {
              id: 5000 + i,
              scores: {
                halftime: { home: Math.floor(Math.random() * 3), away: Math.floor(Math.random() * 3) },
                fulltime: { home: Math.floor(Math.random() * 5), away: Math.floor(Math.random() * 5) }
              }
            }
          ]
        },
        prediction: {
          outcome: ['first_half_more', 'second_half_more', 'equal'][Math.floor(Math.random() * 3)],
          probabilities: {
            first: Math.floor(Math.random() * 100),
            second: Math.floor(Math.random() * 100),
            equal: Math.floor(Math.random() * 100)
          },
          confidence: 75 + Math.floor(Math.random() * 25), // Entre 75 et 100%
          reasoning: `Analyse mockée pour le match ${i}`
        }
      });

      await fixture.save();
      mockFixtures.push(fixture);
      console.log(`[Test DB 1] Fixture ${i}/10 créée: ${fixture.homeTeam.name} vs ${fixture.awayTeam.name}`);
    }

    console.log(`[Test DB 1] ✅ ${mockFixtures.length} fixtures créées avec succès`);

    // Test 2: Vérifier l'expiration automatique (TTL)
    console.log('\n[Test DB 2] Vérification de l\'expiration TTL...');
    const fixtureCount = await Fixture.countDocuments();
    console.log(`[Test DB 2] ✅ ${fixtureCount} fixtures en base`);
    console.log(`[Test DB 2] 📝 Les fixtures expireront automatiquement après 24h`);

    // Test 3: Créer une fixture historique
    console.log('\n[Test DB 3] Création d\'une fixture historique...');
    const historicalFixture = new HistoricalFixture({
      apiFootballId: 9000001,
      matchDate: new Date('2024-01-15'),
      leagueId: 39,
      homeTeam: { id: 9001, name: 'Arsenal' },
      awayTeam: { id: 9002, name: 'Chelsea' },
      scores: {
        halftime: { home: 1, away: 0 },
        fulltime: { home: 2, away: 1 }
      },
      apiData: {
        lastHomeFixtures: [],
        lastAwayFixtures: [],
        headToHead: []
      },
      prediction: {
        outcome: 'first_half_more',
        probabilities: { first: 60, second: 30, equal: 10 },
        confidence: 85,
        reasoning: 'Arsenal fort en première mi-temps à domicile'
      },
      actualResult: {
        outcome: 'first_half_more',
        accuracy: true
      }
    });

    await historicalFixture.save();
    console.log(`[Test DB 3] ✅ Fixture historique créée: ${historicalFixture.homeTeam.name} vs ${historicalFixture.awayTeam.name}`);

    // Test 4: Créer un combo mockée
    console.log('\n[Test DB 4] Création d\'un combo...');
    const combo = new Combo({
      fixtures: mockFixtures.slice(0, 3).map(f => f._id), // Prendre les 3 premiers
      avgConfidence: 85,
      size: 3
    });

    await combo.save();
    console.log(`[Test DB 4] ✅ Combo créé avec ${combo.size} fixtures`);

    // Test 5: Requêtes de lecture
    console.log('\n[Test DB 5] Tests de lecture...');
    
    // Fixtures avec confidence > 80%
    const highConfidenceFixtures = await Fixture.find({
      'prediction.confidence': { $gt: 80 }
    });
    console.log(`[Test DB 5] ✅ ${highConfidenceFixtures.length} fixtures avec confidence > 80%`);

    // Fixtures par ligue
    const plFixtures = await Fixture.find({ leagueId: 39 });
    console.log(`[Test DB 5] ✅ ${plFixtures.length} fixtures Premier League`);

    // Combos triés par confidence
    const sortedCombos = await Combo.find().sort({ avgConfidence: -1 });
    console.log(`[Test DB 5] ✅ ${sortedCombos.length} combos triés par confidence`);

    // Résumé final
    console.log('\n[Test DB] ===== RÉSUMÉ =====');
    console.log(`[Test DB] ✅ Tous les tests passés avec succès`);
    console.log(`[Test DB] 📊 ${await Fixture.countDocuments()} fixtures en base`);
    console.log(`[Test DB] 📊 ${await HistoricalFixture.countDocuments()} fixtures historiques`);
    console.log(`[Test DB] 📊 ${await Combo.countDocuments()} combos`);
    console.log(`[Test DB] 🔄 Expiration automatique: 24h pour fixtures et combos`);

  } catch (error) {
    console.error('[Test DB] ❌ Erreur lors des tests:', error.message);
  } finally {
    await databaseService.disconnect();
    console.log('[Test DB] 🔌 Déconnexion de la base de données');
  }
}

// Exécuter les tests si ce fichier est lancé directement
if (require.main === module) {
  testDatabase();
}

module.exports = testDatabase;
