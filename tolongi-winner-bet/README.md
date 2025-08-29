# Tolongi na Winner Bet

Système de prédiction des mi-temps avec le plus de buts pour les matchs de football.

## 📋 Vue d'ensemble

Application web pour prédire quotidiennement sur 20-30 matchs de football dans les top ligues, quelle mi-temps aura le plus de buts. Utilise l'API-Football v3 et l'IA Groq pour une fiabilité cible de 80-90%.

## 🚀 Installation

### Prérequis
- Node.js 18+
- MongoDB Atlas (compte gratuit)
- Clé API-Football (RapidAPI)
- Clé API Groq (optionnel)

### Configuration

1. **Cloner et installer les dépendances**
```bash
cd tolongi-winner-bet
npm install
```

2. **Configuration des variables d'environnement**
```bash
cp env.example .env.local
```

Éditer `.env.local` avec vos clés :
```env
# API-Football (RapidAPI)
API_FOOTBALL_KEY=your_rapidapi_key_here

# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tolongi_winner_bet

# Redis (Upstash - optionnel)
REDIS_URL=redis://localhost:6379

# JWT pour l'authentification
JWT_SECRET=your_jwt_secret_here

# Groq API (optionnel)
GROQ_API_KEY=your_groq_api_key_here
```

## 🧪 Tests et Validation

### Test API-Football
```bash
# Tester la connexion API et les endpoints
node backend/test/testApiFootball.js
```

### Test Base de données
```bash
# Tester MongoDB et créer des fixtures mockées
node backend/test/testDatabase.js
```

## 🏃‍♂️ Développement

### Démarrage du serveur backend
```bash
# Mode développement avec rechargement automatique
npm run backend:dev

# Mode production
npm run backend
```

### Démarrage du frontend Next.js
```bash
# Mode développement
npm run dev
```

### Collecte manuelle de données
```bash
# Exécuter la collecte quotidienne manuellement
npm run collection
```

## 📁 Structure du Projet

```
tolongi-winner-bet/
├── backend/
│   ├── services/           # Services (API, DB, Redis)
│   │   ├── apiFootballConfig.js
│   │   ├── apiFootballService.js
│   │   └── database.js
│   ├── models/            # Schémas Mongoose
│   │   ├── FixtureModel.js
│   │   ├── HistoricalFixtureModel.js
│   │   └── ComboModel.js
│   ├── routes/            # Routes API Express
│   ├── middleware/        # Middleware personnalisés
│   ├── jobs/             # Jobs cron
│   │   └── dailyCollection.js
│   ├── test/             # Scripts de test
│   └── server.js         # Serveur Express principal
├── src/
│   ├── components/       # Composants React
│   ├── services/        # Services frontend
│   └── types/           # Types TypeScript
└── env.example          # Variables d'environnement exemple
```

## 🔄 Workflow Quotidien

Le système fonctionne avec des jobs cron automatiques :

1. **05:00** - Collecte des fixtures du jour
2. **06:00** - Analyse et prédictions IA (Semaine 3-4)
3. **07:00** - Génération des combos (Semaine 5-6)
4. **02:00** - Nettoyage des données expirées

## 📊 Limites et Optimisations

- **API-Football** : Max 100 requêtes/jour (plan gratuit)
- **Cible** : <97 requêtes/jour avec cache Redis
- **Expiration** : Fixtures et combos expirés après 24h
- **Rate Limiting** : Max 5 requêtes simultanées

## 🧩 Fonctionnalités Implémentées

### ✅ Semaine 1 (Configuration)
- [x] Projet Next.js + TypeScript + Tailwind
- [x] Backend Express + MongoDB + Mongoose
- [x] Configuration API-Football
- [x] Schémas de base de données
- [x] Jobs cron basiques
- [x] Scripts de test

### 🔄 À venir
- [ ] Semaine 2 : Rate limiter et collecte complète
- [ ] Semaine 3-4 : Intégration Groq et prédictions IA
- [ ] Semaine 5-6 : Interface utilisateur et combos
- [ ] Semaine 7-8 : Tests et déploiement

## 🚨 Troubleshooting

### Erreur de connexion MongoDB
```bash
# Vérifier la chaîne de connexion dans .env.local
# Vérifier que l'IP est autorisée dans MongoDB Atlas
```

### Erreur API-Football
```bash
# Vérifier la clé API dans .env.local
# Vérifier le quota quotidien (100 req/jour)
node backend/test/testApiFootball.js
```

### Erreur de démarrage
```bash
# Vérifier que toutes les dépendances sont installées
npm install

# Vérifier les variables d'environnement
cp env.example .env.local
```

## 📚 Documentation

- [Cahier des charges](docs/Cahier_des_charges.md)
- [Planning de développement](docs/Planning_de_developpement.md)
- [Règles de développement](docs/Regles_de_developpement.md)

## 🤝 Contribution

Ce projet suit les règles strictes définies dans le cahier des charges. Avant toute modification :

1. Vérifier l'alignement avec le cahier des charges
2. Respecter la structure modulaire
3. Tester localement
4. Documenter les changements

---

**Version** : 1.0 (Semaine 1)  
**Statut** : En développement  
**Prochaine étape** : Semaine 2 - Rate limiter et collecte complète