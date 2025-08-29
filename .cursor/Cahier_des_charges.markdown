# Cahier des Charges - Tolongi na Winner Bet
## Système de Prédiction Simplifié des Mi-temps avec le Plus de Buts

**Date** : 29 août 2025  
**Version** : 1.0 (refondu pour MVP)

## 1. Vue d'ensemble

### 1.1 Objectif
Développer une application web simple pour prédire quotidiennement, sur 20-30 matchs de football dans les top ligues, quelle mi-temps aura le plus de buts (1ère mi-temps, 2ème mi-temps, ou égalité). Le MVP cible une fiabilité de 80-90% en utilisant l'**API-Football v3 (plan gratuit)** et l'IA Groq pour l'analyse principale, avec un algorithme rule-based comme fallback. Les prédictions sont filtrées à >75% de confiance. Le système est conçu pour être scalable, avec possibilité d'ajouter des sources (e.g., OpenWeather) post-MVP.

### 1.2 Choix technologique : API-Football
- **Raison** : Couverture de +1180 ligues, scores par mi-temps via `/fixtures`, stats buts par période via `/teams/statistics`, gratuit (100 req/jour).
- **Limites** : 100 req/jour → Optimisation via cache Redis et stockage MongoDB Atlas.
- **Fallback** : Algorithme rule-based si Groq/API down.
- **Budget** : Gratuit (upgrade possible si besoin).
- **Ouverture future** : Sources externes (météo, blessures) post-MVP.

### 1.3 Prédiction cible
- **Sortie** : Pour chaque match, prédire :
  - 1ère mi-temps > 2ème (plus de buts en 1ère).
  - 2ème mi-temps > 1ère (plus de buts en 2ème).
  - Égalité (même nombre de buts).
- **Format** :
  - Outcome (e.g., "first_half_more").
  - Probabilités (e.g., { first: 60%, second: 30%, equal: 10% }).
  - Confiance (0-100%, filtré >75%).
  - Reasoning (texte court via Groq, e.g., "Équipe A marque 70% buts en 2ème mi-temps").
- **Données** : Scores mi-temps (via `/fixtures`), H2H, derniers matchs (10 par équipe).

## 2. Architecture technique

### 2.1 Stack
- **Frontend** : Next.js 14 (TypeScript, Tailwind) pour dashboard, login, historique.
- **Backend** : Node.js (Express, Axios) pour API et jobs cron.
- **Base de données** : MongoDB Atlas (Mongoose, free tier).
- **IA** : Groq pour prédictions (prompts JSON), algo fallback rule-based.
- **Cache** : Redis (Upstash gratuit) pour ligues/fixtures.
- **Sécurité** : JWT pour login, HTTPS, API key en `.env`.
- **Monitoring** : Logs console, Sentry basique pour erreurs.

### 2.2 Configuration API-Football
```javascript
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
  selectedLeagues: [39, 140, 135, 78, 61, 128, 2], // PL, LaLiga, Serie A, Bundesliga, Ligue 1, MLS, CL
  cacheStrategy: {
    leagues: 86400, // 1 jour
    fixtures: 3600, // 1 heure
    historical: 86400 // 1 jour
  }
};
```

## 3. Endpoints API-Football
- **Fixtures** : `/fixtures?date={YYYY-MM-DD}&league={id}` (7 req/jour, top ligues, halftime scores).
- **Head-to-Head** : `/fixtures/head2head?h2h={team1Id}-{team2Id}&last=10` (~30 req).
- **Derniers matchs** : `/fixtures?team={id}&last=10` (~60 req, scores mi-temps).
- **Stats (optionnel)** : `/teams/statistics?team={id}&league={id}&season={year}` (buts par période).
- **Backtesting** : `/fixtures?from={date}&to={date}&league={id}` (100 matchs initiaux, <20 req).
- **Optimisation** : Total <97 req/jour, cache Redis pour répétitions.

## 4. Modèle de données
```javascript
const FixtureSchema = new mongoose.Schema({
  apiFootballId: Number,
  matchDate: Date,
  leagueId: Number,
  homeTeam: { id: Number, name: String },
  awayTeam: { id: Number, name: String },
  apiData: {
    lastHomeFixtures: [{ id: Number, scores: { halftime: { home: Number, away: Number }, fulltime: { home: Number, away: Number } } }],
    lastAwayFixtures: [Object],
    headToHead: [Object]
  },
  prediction: {
    outcome: String, // 'first_half_more', 'second_half_more', 'equal'
    probabilities: { first: Number, second: Number, equal: Number },
    confidence: Number,
    reasoning: String
  },
  actualResult: { outcome: String, accuracy: Boolean },
  expiration: { type: Date, expires: '24h' },
  createdAt: { type: Date, default: Date.now }
});

const HistoricalFixtureSchema = new mongoose.Schema({ /* Similaire, sans expiration */ });
const ComboSchema = new mongoose.Schema({
  fixtures: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Fixture' }],
  avgConfidence: Number,
  size: Number // 3, 4, ou 5
});
```

## 5. Pipeline de traitement

### 5.1 Cycle quotidien (cron jobs)
- **Phase 0: Backtesting (Semaine 1)** :
  - Récupérer 100 matchs historiques (<20 req).
  - Simuler prédictions, viser accuracy >70%.
- **Phase 1: Collecte (05:00)** :
  - GET `/fixtures` par ligue (7 req).
  - GET H2H (30 req), derniers matchs (60 req).
  - Stocker en DB, expiration 24h.
- **Phase 2: Analyse (06:00)** :
  - Charger DB, prompt Groq : "Prédire mi-temps dominante à partir de stats JSON."
  - Fallback : Prob = 0.6*avg_buts_historique + 0.4*forme_récente.
  - Filtrer top 40 (>75% confiance).
- **Phase 3: Combos (07:00)** :
  - Trier par probabilité, grouper en combos 3/4/5 (>80% avg confiance).
  - Stocker dans `ComboSchema`.

### 5.2 Apprentissage
- Post-match : GET `/fixtures` pour résultats réels, update `actualResult`.
- Calculer accuracy, stocker pour raffiner prompts Groq.

## 6. Interface Frontend
- **Pages** :
  - **Login** : JWT simple.
  - **Dashboard** : Tableau top 40 prédictions, barres probabilités, combos.
  - **Historique** : Prédictions passées avec accuracy.
- **Composants** :
  - `MatchCard` : Outcome, probs, reasoning.
  - `ComboCard` : Liste fixtures, avg confiance.
- **Tech** : Next.js, Tailwind, pas de live updates.

## 7. API Backend
- **Routes** :
  - `GET /fixtures/today` : Top 40 prédictions.
  - `GET /combos` : Liste combos.
  - `GET /history` : Prédictions passées.
- **Service** : `ApiFootballService` (Axios, rate limiter, Redis cache).

## 8. Monitoring
- Logs : Compter req API, alerter si >90/jour.
- Sentry : Erreurs API/Groq.
- Rapport hebdo : Accuracy, req usage.

## 9. Déploiement
- **Plateforme** : Vercel (free tier).
- **Config** : `.env` pour API key, MongoDB URI.
- **CI/CD** : GitHub Actions (optionnel post-MVP).

## 10. Planning et Ressources
- **Durée** : 8-10 semaines (400h, 40-50h/semaine).
- **Budget** : Gratuit (API-Football, MongoDB, Vercel, Upstash).
- **Référence** : Voir `Planning_de_developpement.md` pour tâches détaillées.

## 11. Risques et Mitigations
| Risque | Mitigation |
|--------|------------|
| Dépassement 100 req/jour | Rate limiter, cache Redis, logs. |
| Fiabilité <80% | Backtesting, ajuster prompts Groq. |
| Groq downtime | Fallback rule-based. |
| Bugs UI/backend | Tests Jest/Cypress, revue code. |

## 12. KPIs
- **Fiabilité** : >80% initial, viser 90% après beta.
- **Req API** : <97/jour.
- **Temps analyse** : <5min pour 30 matchs.
- **Combos** : >80% avg confiance.
- **Data coverage** : >90% pour top ligues.

Ce cahier est la base pour le développement, à utiliser avec `Planning_de_developpement.md` et `Regles_de_developpement.md`. Toute modification doit être validée et versionnée.