# Règles de Développement - Boussole du Projet Tolongi na Winner Bet

Ce document est la boussole du projet *Tolongi na Winner Bet*, définissant des règles strictes pour guider le développement avec Cursor IDE, éviter les dérapages, et gérer l'échelle du projet. Chaque règle est concise, avec des instructions pour Cursor et des garde-fous pour l'alignement avec le cahier des charges refondu.

## 1. Strict Alignement avec le Cahier
- **Règle** : Tout code/feature doit correspondre à une section du cahier (e.g., "Implémente collecte, section 5.1.2"). Sinon, pause et consulter.
- **Action** : Avant chaque tâche, vérifier section cahier. Fin semaine, checklist : "Tout aligné ? Features inutiles ?"
- **Cursor** : Prompt "Vérifie si ce code respecte section X du cahier."
- **Garde-fou** : Pas d'ajouts (e.g., live updates) avant MVP fini.

## 2. Modularité et Structure
- **Règle** : Code modulaire. Backend : Services séparés (e.g., `apiService.js`, `predictionService.js`). Frontend : Composants React atomiques (<200 lignes).
- **Nommage** : CamelCase (vars/fonctions), PascalCase (composants). Préfixez (e.g., `FixtureModel.ts`).
- **Structure** : Dossiers `/services`, `/components`, `/models`. Pas de fichiers >200 lignes.
- **Cursor** : "Refactorise ce fichier en modules ES6 séparés."
- **Garde-fou** : Si projet grandit, utiliser `/features` (e.g., `/features/combos`).

## 3. Gestion API-Football
- **Règle** : <100 req/jour. Rate limiter Axios, cache Redis pour ligues/fixtures. Loguer chaque req.
- **Erreurs** : Try-catch partout, fallback DB si API down.
- **Sécurité** : API key en `.env`, jamais commit (gitignore).
- **Cursor** : "Génère code Axios sécurisé pour API-Football avec rate limiter."
- **Garde-fou** : Alerte si >90 req/jour. Tester localement avant prod.

## 4. Qualité et Tests
- **Règle** : Tests unitaires (Jest) pour services, end-to-end (Cypress) pour UI. Coverage >80%.
- **Linting** : ESLint + Prettier, Husky pre-commit.
- **Revue** : Self-review avant commit. Vérifier modularité, lisibilité.
- **Cursor** : "Analyse ce code pour bugs et ESLint errors."
- **Garde-fou** : Pas de merge sans tests passés.

## 5. Utilisation Efficace de Cursor
- **Règle** : Prompts précis (e.g., "Génère composant React pour Match Card avec Tailwind"). Review code généré manuellement.
- **Cœur logique** : Coder manuellement analyse Groq et fallback algo.
- **Optimisation** : Utiliser Cursor pour refactor, tests, docs.
- **Garde-fou** : Comparer code généré vs cahier avant intégration.

## 6. Gestion de Projet
- **Git** : Branches par tâche (e.g., `feat/collecte`), commits clairs ("Add fixture schema"). Merge via PR.
- **Docs** : JSDoc pour fonctions, README mis à jour weekly.
- **Temps** : Loguer heures/tâche. Si retard >10h, couper non-essentiel.
- **Cursor** : "Génère README pour setup projet Next.js/MongoDB."
- **Garde-fou** : Si projet grandit, prioriser backlog via issues GitHub.

## 7. Performance et Sécurité
- **Performance** : Indexes MongoDB, jobs cron <5min pour 30 matchs.
- **Sécurité** : JWT pour auth, valider inputs (Joi/Zod). HTTPS Vercel.
- **Cursor** : "Ajoute index MongoDB pour FixtureSchema."
- **Garde-fou** : Audit sécurité (e.g., npm audit) avant déploiement.

## 8. Scalabilité et Évolutivité
- **Règle** : Coder pour ajout sources futures (e.g., météo). Configs dans `.env`.
- **Priorisation** : Pas de features hors cahier sans update formel.
- **Cursor** : "Génère structure pour ajouter API météo future."
- **Garde-fou** : Si projet grand, planifier refactoring (e.g., microservices).

## 9. Monitoring et Feedback
- **Règle** : Logs req API, erreurs Sentry. Rapport accuracy hebdo.
- **Beta** : Feedback utilisateurs priorisé (e.g., UI intuitive).
- **Cursor** : "Génère rapport markdown pour accuracy prédictions."
- **Garde-fou** : Si accuracy <80%, ajuster seuils avant ajout features.

## 10. Versionnement des Règles
- **Règle** : Versionner ce fichier (e.g., v1.0). Mettre à jour si cahier change.
- **Cursor** : "Compare ce fichier avec cahier pour incohérences."
- **Garde-fou** : Archiver versions (e.g., `regles_v1.0.md`).

**Note finale** : Suivez ces règles comme une boussole. Avant chaque commit, posez-vous : "Est-ce aligné ? Optimisé ? Scalable ?" Cela garantit un projet structuré, même à grande échelle.