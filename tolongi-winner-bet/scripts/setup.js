/**
 * Script d'initialisation du projet
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Configuration initiale du projet Tolongi na Winner Bet\n');

// Vérifier si le fichier .env.local existe
const envPath = path.join(__dirname, '../.env.local');
const envExamplePath = path.join(__dirname, '../env.example');

if (!fs.existsSync(envPath)) {
  console.log('📝 Création du fichier .env.local...');
  try {
    const envExample = fs.readFileSync(envExamplePath, 'utf8');
    fs.writeFileSync(envPath, envExample);
    console.log('✅ Fichier .env.local créé à partir de env.example');
  } catch (error) {
    console.error('❌ Erreur lors de la création de .env.local:', error.message);
  }
} else {
  console.log('✅ Fichier .env.local existe déjà');
}

console.log('\n📋 Prochaines étapes:');
console.log('1. Éditer .env.local avec vos vraies clés API');
console.log('2. Obtenir une clé API-Football sur RapidAPI');
console.log('3. Créer un cluster MongoDB Atlas gratuit');
console.log('4. Tester la configuration avec: npm run test:api');
console.log('5. Démarrer le serveur avec: npm run backend:dev');

console.log('\n🔗 Liens utiles:');
console.log('- API-Football: https://rapidapi.com/api-sports/api/api-football');
console.log('- MongoDB Atlas: https://www.mongodb.com/atlas');
console.log('- Groq API: https://groq.com');

console.log('\n🏁 Setup terminé ! Consultez le README.md pour plus d\'informations.');
