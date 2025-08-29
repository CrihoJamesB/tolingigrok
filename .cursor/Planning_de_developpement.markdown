# Planning de Développement - Projet Tolongi na Winner Bet

Ce planning structure le développement du projet *Tolongi na Winner Bet* sur 8-10 semaines (40-50h/semaine, ~400h total), aligné sur le cahier des charges refondu (sections 1-12). Il est conçu pour l'IDE Cursor, avec des tâches claires, des checkpoints pour vérifier l'alignement, et des prompts pour tirer parti de l'IA. Chaque semaine inclut des dépendances et des risques pour éviter de s'égarer si le projet grandit. Utilisez ce document comme une checklist hebdomadaire : cochez les tâches terminées et ajustez si retard.

## Semaine 1 : Configuration Initiale et API (Fondations)
**Objectifs** : Configurer l'environnement et intégrer API-Football. (Réf : Sections 2.1, 2.2, 3).
**Temps estimé** : 40h.
**Tâches** :
1. Initialiser projet Next.js, Node.js, MongoDB Atlas (free tier), Mongoose, Axios, Redis (Upstash gratuit). (10h)
2. Créer fichier `apiFootballConfig.js` (section 2.2). (2h)
3. Implémenter appels API-Football : `/fixtures?date={YYYY-MM-DD}&league={id}`, `/fixtures/head2head`, `/teams/statistics`. (10h)
4. Définir schémas Mongoose : `FixtureSchema`, `HistoricalFixtureSchema` (section 4). (8h)
5. Configurer job cron pour collecte quotidienne (section 5.1.2). (10h)
**Checkpoints** :
- Lancer 5 req API manuelles : Vérifier JSON retourné et <10 req.
- Stocker 10 fixtures mockées dans MongoDB avec expiration 24h.
- Revue code : Fichiers séparés (e.g., `apiService.js`).
**Dépendances** : Compte RapidAPI (API-Football gratuit), MongoDB Atlas.
**Prompts Cursor** :
- "Initialise un projet Next.js avec TypeScript et ESLint."
- "Génère un schéma Mongoose pour fixtures football avec expiration 24h."
**Risques** : Dépassement req API → Compter req via logs dès le début.

## Semaine 2 : Collecte et Stockage Données
**Objectifs** : Automatiser collecte quotidienne et backtesting initial. (Réf : Sections 5.1.1, 5.1.2).
**Temps estimé** : 45h.
**Tâches** :
1. Implémenter rate limiter Axios (max 5 req simultanées, <100/jour). (8h)
2. Job cron : Collecte fixtures top ligues (7 req), H2H (30 req), derniers matchs (60 req). (15h)
3. Stocker données avec expiration 24h et historiques séparés. (10h)
4. Backtesting initial : Récupérer 100 matchs historiques (batché, <20 req). (12h)
**Checkpoints** :
- Collecte réussie pour 20 matchs/jour, <97 req.
- Backtesting : Vérifier stockage 100 matchs.
- Logs : Aucun dépassement req.
**Dépendances** : Config Semaine 1.
**Prompts Cursor** :
- "Génère un rate limiter Axios pour API-Football avec backoff exponentiel."
- "Implémente job cron Node.js pour collecte fixtures API-Football."
**Risques** : Données manquantes → Ajouter fallbacks (e.g., skip match si H2H vide).

## Semaine 3-4 : Analyse et Prédiction IA
**Objectifs** : Intégrer Groq pour prédictions, fallback rule-based, top 40. (Réf : Sections 5.1.3, 5.2).
**Temps estimé** : 80h (40h/semaine).
**Tâches** :
1. Configurer Groq API, créer prompt pour probs (H2H, derniers matchs, stats mi-temps). (15h)
2. Implémenter algo fallback : Prob = 0.6*avg_buts_historique + 0.4*forme_récente. (10h)
3. Job cron : Analyse DB, appel Groq, filtrage >75% confidence. (20h)
4. Updater `FixtureSchema` pour `prediction` (outcome, probs, confidence, reasoning). (10h)
5. Backtesting : Tester accuracy sur 100 matchs mockés. (15h)
6. Optimiser prompts Groq (<1500 tokens). (10h)
**Checkpoints** :
- Accuracy >70% sur backtesting.
- Analyse 30 matchs <5min.
- Revue : Prompts Groq clairs, output JSON valide.
**Dépendances** : Collecte Semaine 2.
**Prompts Cursor** :
- "Génère prompt Groq pour prédire mi-temps football à partir de stats JSON."
- "Implémente algo rule-based pour probabilités mi-temps football."
**Risques** : Groq coûteux ou down → Limiter appels, tester fallback.

## Semaine 5-6 : Combos et Frontend
**Objectifs** : Générer combos, dashboard, login, historique. (Réf : Sections 5.1.4, 6).
**Temps estimé** : 90h (45h/semaine).
**Tâches** :
1. Logique combos : Trier top 40, grouper 3/4/5 par prob (>80% avg). (15h)
2. Routes backend : `/fixtures/today`, `/combos`, `/history` (section 7.1). (15h)
3. Frontend : Login JWT, Dashboard (tableau top 40, bars probs), Match Card (prediction, reasoning). (30h)
4. Historique : Stocker actual results. (10h)
5. Intégrer Redis cache pour req répétées (e.g., ligues). (10h)
**Checkpoints** :
- Affichage : 40 prédictions + 5 combos.
- Sécurité : Login JWT fonctionnel.
- Revue : Composants React modulaires.
**Dépendances** : Analyse Semaine 3-4.
**Prompts Cursor** :
- "Génère composant React pour Match Card avec barres probabilités."
- "Implémente logique grouping combos par probabilité descendante."
**Risques** : UI complexe → Utiliser Tailwind pour rapidité ; projet grand → Planifier Storybook.

## Semaine 7-8 : Tests, Apprentissage, Déploiement
**Objectifs** : Finaliser apprentissage, monitoring, déployer. (Réf : Sections 8, 9, 10).
**Temps estimé** : 80h (40h/semaine).
**Tâches** :
1. Collecte résultats réels via `/fixtures` post-match, update accuracy. (15h)
2. Monitoring : Logs req, alerte >90 req via Sentry basique. (10h)
3. Tests : Unitaires (Jest) pour services, end-to-end (Cypress) pour UI. (20h)
4. Déploiement Vercel : Config env vars (.env). (10h)
5. Raffiner prompts Groq via backtesting. (15h)
6. README : Setup, exécution jobs. (10h)
**Checkpoints** :
- Tests : Coverage >80%.
- Déploiement : Collecte quotidienne live.
- Accuracy : >80% sur 50 matchs test.
**Dépendances** : Tout précédent.
**Prompts Cursor** :
- "Génère tests Jest pour service collecte API-Football."
- "Configure déploiement Vercel pour Next.js avec MongoDB."
**Risques** : Bugs déploiement → Tester localement ; projet grand → CI/CD via GitHub Actions.

## Semaine 9-10 : Beta et Itérations
**Objectifs** : Tester, ajuster, stabiliser. (Réf : Section 11).
**Temps estimé** : 60h (30h/semaine).
**Tâches** :
1. Beta : Simuler 5 jours, collecter feedback (e.g., 10 utilisateurs). (20h)
2. Ajuster : Seuil confidence (>80% si accuracy basse). (10h)
3. Fix bugs, optimiser req API. (15h)
4. Docs : Préparer ajout sources futures. (10h)
5. Revue finale vs cahier. (5h)
**Checkpoints** :
- Feedback : UI intuitive, prédictions claires.
- Rapport : Accuracy, req usage.
**Dépendances** : Déploiement Semaine 7-8.
**Prompts Cursor** :
- "Analyse logs pour réduire req API-Football."
- "Génère rapport accuracy backtesting en markdown."
**Risques** : Retards → Prioriser bug fixes ; projet grand → Plan pour API payante.

**Notes** :
- **Git** : Branches par tâche (e.g., `feat/collecte`), commits clairs.
- **Budget** : Gratuit (API-Football, Vercel, MongoDB free tier).
- **Échelle** : Si projet grandit, ajouter features post-MVP (e.g., météo).