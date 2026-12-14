# Guide de contribution

Merci de votre intérêt pour la **Suite EdNum** ! Ce guide vous aidera à contribuer efficacement au projet.

## Table des matières

- [Prérequis](#prérequis)
- [Architecture technique](#architecture-technique)
- [Règles de contribution](#règles-de-contribution)
- [Conventions de code](#conventions-de-code)
- [Tests](#tests)
- [Soumettre une contribution](#soumettre-une-contribution)

---

## Prérequis

Aucun outil de build n'est nécessaire ! Le projet est en **Vanilla HTML/CSS/JS pur**.

Pour le développement local, vous aurez besoin de :
- Un navigateur web moderne (Chrome, Firefox, Edge)
- Un éditeur de code (VS Code recommandé)
- Python 3.x (uniquement pour les tests E2E et le serveur HTTP local)
- Node.js >= 18 (scripts utilitaires et tests unitaires ; `npm ci` installe uniquement les `devDependencies` de test — aucune dépendance npm n'est requise à l'exécution)

## Architecture technique

### Philosophie

Le projet repose sur trois principes fondamentaux :

1. **Offline-First / PWA** — Aucune dépendance réseau. Toutes les ressources (polices, icônes, logique) sont locales. Un Service Worker (`sw.js`) pré-cache les assets pour garantir un fonctionnement 100% hors-ligne.
2. **0 dépendance npm à l'exécution** — HTML, CSS et JavaScript purs. Pas de framework (React, Vue, Tailwind), pas de bundler (Webpack, Vite), aucun `npm install` requis pour distribuer ou exécuter l'application (`npm ci` sert uniquement aux tests de développement avec `jsdom` et `playwright`). Cela garantit la longévité et la simplicité de distribution.
3. **Esthétique premium** — Design Glassmorphism moderne, typographie Outfit, micro-animations fluides.

### Structure du projet

```
C2/
├── index.html              # Portail d'accueil (point d'entrée)
├── indexC1.html            # Portail simplifié Cycle 1 (4-7 ans)
├── merci.html              # Page de remerciements
├── mentions-legales.html   # Mentions légales
├── confidentialite.html    # Politique de confidentialité
├── cgu.html                # Conditions générales d'utilisation
├── sw.js                   # Service Worker (cache PWA)
├── manifest.json           # Manifeste PWA
│
├── webapps/                # 13 applications élèves stables (prod)
│   ├── machine_a_trier.html
│   ├── jeu_de_la_grue.html
│   ├── simulateur_automate.html
│   ├── binaire_studio.html
│   ├── dactylo.html
│   ├── generateur_mot_de_passe.html
│   ├── binaire_codage.html
│   ├── binaire_message.html
│   ├── routage_reseau.html
│   ├── bit_de_parite.html
│   ├── machine_a_chiffrer.html
│   ├── simulateur_telechargement.html
│   └── calculatrice_binaire.html
│
├── webapps/teacher/        # 7 outils enseignant·e·s stables (prod)
│   ├── bareme.html
│   ├── tirage.html
│   ├── qrcode.html
│   ├── time_timer.html
│   ├── roue_de_la_chance.html
│   ├── sim_dyslexie.html
│   └── anonymiseur.html
│
├── alpha/webapps/          # 15 applications élèves expérimentales (alpha)
│   ├── coffre_fort.html
│   ├── cherche_et_trouve.html
│   ├── fabrique_recette.html
│   ├── reseau_de_tri.html
│   ├── rendu_monnaie.html
│   ├── chasseur_infox.html
│   ├── compresseur_magique.html
│   ├── dresseur_neurones.html
│   ├── simulateur_reseau_dns.html
│   ├── crediter_image.html
│   ├── generateur_legendes.html
│   ├── reseau_villages.html
│   ├── bulle_filtres.html
│   ├── apprendre_pseudocode.html
│   └── portes_logiques.html
│
├── alpha/assets/           # Stylesheets et scripts dédiés aux applications alpha
├── alpha/webapps/teacher/  # Outils enseignant·e·s alpha (+ redirection legacy anonymiseur.html)
│   ├── createur_groupes.html
│   └── tableau_blanc.html
│
├── assets/css/             # Système de design modulaire & styles par app
│   ├── tokens.css          # Variables CSS de design (couleurs, rayons, ombres)
│   ├── base.css            # Reset, typographie et glassmorphism
│   ├── components.css      # Composants partagés (boutons, onglets, cartes, modales)
│   ├── utilities.css       # Classes utilitaires légères
│   ├── teacher.css         # Thème Bleu Nuit Académique et mise en page des outils enseignant·e·s
│   └── *.css               # Feuilles de style dédiées par application
│
├── assets/js/              # Modules JavaScript autonomes
│   ├── pwa.js              # Enregistrement du Service Worker & mises à jour PWA
│   ├── theme.js            # Thème clair/sombre/contraste élevé & réinitialisation
│   ├── i18n.js             # Moteur d'internationalisation synchrone (fr / de-CH)
│   ├── i18n/               # Dictionnaires de traduction (de.js)
│   ├── portal.js           # Rendu des portails et filtrage des cartes
│   ├── registry.js         # Catalogue centralisé des webapps et métadonnées
│   ├── roster-import.js    # Importation unifiée de listes d'élèves (XLSX/CSV/TSV/TXT/HTML)
│   ├── modal-export.js     # Exportation universelle de modales en PNG
│   ├── scores.js           # ScoreManager (gamification, séries, persistance)
│   ├── confetti.js         # Effets visuels de célébration
│   ├── audio.js            # Audio synthétique centralisé (Web Audio API)
│   ├── toast.js            # Notifications toast légères
│   ├── url-params.js       # Gestion des paramètres URL et partages
│   └── fa-subset.js        # Subset vectoriel FontAwesome
│
├── assets/fonts/           # Polices auto-hébergées (Outfit, JetBrains Mono, OpenDyslexic, Didact Gothic)
├── meta/                   # Audits, tests, scripts et mémoire IA
│   ├── tests/
│   │   ├── unit/           # Tests unitaires Node.js
│   │   └── e2e/            # Tests End-to-End Playwright (Python)
│   ├── memory/             # Documentation d'architecture et mémoire des agents
│   ├── tuto/               # Modes d'emploi et tutoriels des applications
│   ├── screenshots/        # Captures d'écran pour la documentation
│   └── scripts/            # Scripts utilitaires d'automatisation
└── .github/workflows/      # 4 workflows GitHub Actions (e2e-tests, sw-sync, security, publish)
```

### Fichiers partagés clés

| Fichier | Rôle |
|---|---|
| `assets/css/tokens.css` | Variables de design system : palettes de couleurs, rayons, dégradés, glassmorphism |
| `assets/css/base.css` | Réinitialisation standard, polices auto-hébergées et conteneurs |
| `assets/css/components.css` | Composants UI partagés : boutons, onglets, tiroirs latéraux, cartes d'exercices |
| `assets/css/utilities.css` | Classes utilitaires d'espacement, d'alignement et d'affichage |
| `assets/css/teacher.css` | Thème *Bleu Nuit Académique*, mode projection TBI et mise en page externe des outils enseignant·e·s |
| `assets/js/pwa.js` | Enregistrement du Service Worker `sw.js`, contournement des bots, notifications de mise à jour PWA |
| `assets/js/theme.js` | Gestion du thème clair/sombre/contraste élevé, réinitialisation `#reset-cache-btn`, callback `__onThemeChange` |
| `assets/js/i18n.js` | Moteur d'internationalisation synchrone `fr` / `de-CH` compatible `file://` (avec `assets/js/i18n/de.js`) |
| `assets/js/portal.js` | Rendu des portails, recherche, filtres, bascule vue détaillée/compacte (`PROF_BADGES`) |
| `assets/js/registry.js` | Catalogue centralisé des webapps (`window.REGISTRY`), niveaux et tags |
| `assets/js/roster-import.js` | Analyse unifiée des listes de classe (XLSX, XLS, CSV, TSV, HTML, TXT) |
| `assets/js/modal-export.js` | Exportation universelle de modales en image PNG haute fidélité |
| `assets/js/scores.js` | `ScoreManager` — suivi des scores, séries, records, difficulté adaptative, modale de stats |
| `assets/js/confetti.js` | Effets de confettis et récompenses visuelles (`handleStreakCelebration()`, `launchFire()`) |
| `assets/js/audio.js` | Audio synthétique centralisé via Web Audio API (`playSound('success')`, etc.) — muet par défaut |
| `assets/js/toast.js` | Système de notification toast accessible (`showToast()`) |
| `assets/js/url-params.js` | Gestion des paramètres URL et liens de partage |
| `assets/js/fa-subset.js` | Icônes vectorielles FontAwesome (généré automatiquement) |

### Service Worker

Le fichier `sw.js` maintient un tableau `ASSETS` listant tous les fichiers à mettre en cache. **Exécutez `node meta/scripts/generate-sw-manifest.js` pour mettre à jour la liste automatiquement.**

### Icônes FontAwesome

Le projet utilise un **subset personnalisé** de FontAwesome 7 Pro. Pour ajouter une nouvelle icône :
1. Ajoutez `data-fa="nom-icone"` dans votre HTML
2. Exécutez `node meta/scripts/generate_fa_subset.js` pour régénérer le subset
3. Vérifiez que l'icône s'affiche correctement

---

## Règles de contribution

### À faire ✅
- Respecter la stack Vanilla (HTML/CSS/JS pur)
- Utiliser les variables CSS de la cascade `tokens.css` → `base.css` → `components.css` → `utilities.css` au lieu de valeurs hardcodées
- Ajouter des `aria-label` sur tous les boutons et éléments interactifs
- Tester en mode sombre et en mode clair
- Inclure les balises meta Open Graph (`og:title`, `og:description`, `og:type`)
- Ajouter le footer standard d'attribution
- Mettre à jour `sw.js` si de nouveaux fichiers sont ajoutés

### À ne pas faire ❌
- Ajouter des dépendances npm d'exécution ou des CDN externes (seules les `devDependencies` pour les tests locaux sont autorisées dans `package.json`)
- Utiliser `innerHTML` avec des données non échappées (risque XSS)
- Hardcoder des couleurs au lieu d'utiliser les CSS variables
- Ajouter des `console.log` en production
- Créer des doublons de styles déjà définis dans les feuilles de style partagées

---

## Conventions de code

### HTML
- Structure standard : `header.app-header` → `main#main-content` → `footer.no-print`
- Les applications chargent en parallèle la cascade `tokens.css` → `base.css` → `components.css` → `utilities.css`, puis leur feuille de style dédiée `assets/css/<app_name>.css`.
- Les scripts partagés sont chargés via `<script src="../assets/js/...">`

### CSS
- Utiliser les variables CSS (`var(--accent)`, `var(--text-main)`, `var(--glass-bg)`, etc.)
- Préfixer les animations avec `var(--spring-easing)` pour la cohérence
- Responsive multi-supports : adapter les grilles (`minmax(0, 1fr)`) et conteneurs pour mobile (`<= 600px`)
- Touch targets minimum 44×44px (`clamp()` recommandé)

### JavaScript
- Accolades `{}` obligatoires pour tous les blocs `if/else`, même sur une ligne
- Ellipse typographique `…` (U+2026) dans le texte affiché, jamais `...`
- Bloquer les répétitions clavier avec `if (e.repeat) { return; }`
- Audio centralisé dans `assets/js/audio.js` (muet par défaut, `window.playSound(...)`) — ne jamais redéclarer `isMuted` ou `playSound` localement dans une webapp
- Utiliser `ScoreManager` pour la gamification

---

## Tests

### Préparation de l'environnement (tests de développement uniquement)
L'exécution de la Suite EdNum ne nécessite aucune dépendance npm (`0` dépendance à l'exécution). Pour exécuter les tests unitaires et E2E localement :
```bash
# Installation propre et déterministe des devDependencies de test (jsdom, playwright)
npm ci
```

### Tests unitaires (Node.js)

Ces tests vérifient la logique métier isolée (calculs, mélanges, scores, etc.).

```bash
# Lancer les tests unitaires
npm run test:unit
```

### Tests E2E (Playwright)

Le projet dispose d'une suite de tests End-to-End qui vérifie le bon fonctionnement des applications dans un navigateur.

#### Installation
```bash
pip install pytest-playwright playwright
playwright install
```

#### Exécution locale
```bash
# Terminal 1 : serveur HTTP
python -m http.server 8000

# Terminal 2 : lancer les tests
python -m pytest meta/tests/e2e/ -v
```

#### CI/CD
Les 4 workflows GitHub Actions assurent l'intégration continue :
- `.github/workflows/e2e-tests.yml` : tests unitaires, manifeste SW et suite Playwright E2E sur chaque push/PR vers `main`
- `.github/workflows/sw-sync.yml` : synchronisation automatique de `sw.js` sur `main`
- `.github/workflows/security.yml` : analyse de sécurité VICE
- `.github/workflows/publish.yml` : publication du paquet npm `@ednum/suite-ednum`

#### Ajouter un test
Les tests sont organisés par application dans `meta/tests/e2e/`. Conventions :
- Nommer les fichiers `test_<nom_app>.py`
- Utiliser `page.goto("http://localhost:8000/...")` comme base URL
- Privilégier les sélecteurs par ID (`#mon-element`) pour la stabilité

---

## Soumettre une contribution
1. **Forkez** le dépôt
2. **Créez une branche** descriptive : `fix/automate-collision` ou `feat/new-webapp`
3. **Commitez** avec des messages clairs en français ou anglais
4. **Testez** localement (vérification visuelle + tests unitaires + tests E2E)
5. **Ouvrez une Pull Request** vers `main` avec une description détaillée

> 💡 Pour les changements visuels, incluez des captures d'écran avant/après dans votre PR.

## Licence et droits d'auteur (License and Copyright)

Ce projet utilise une stratégie de double en-tête pour la conformité avec la licence AGPL-3.0 :

1. **Fichiers Principaux (.html) :** Ces fichiers, qui incluent la structure principale des webapps (ex. `index.html`, fichiers sous `webapps/`), doivent toujours contenir la notice officielle complète de la FSF (Free Software Foundation) pour l'AGPL-3.0 en haut de fichier.
2. **Fichiers Secondaires (.js, .css) :** Pour alléger la base de code, ces fichiers doivent utiliser l'identifiant court `SPDX-License-Identifier: AGPL-3.0-only` accompagné du Copyright.
3. **Exclusions :** Ne pas ajouter de notices de droits d'auteur sur les fichiers triviaux (< 10 lignes), les données générées automatiquement dans `dist/`, ni sur les dépendances tierces (`assets/js/vendor/`). Note : `assets/js/fa-subset.js` reçoit l'en-tête SPDX automatiquement lors de sa génération via `meta/scripts/generate_fa_subset.js`.
