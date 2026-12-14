# Suite EdNum - Éducation numérique (webapps & ressources)

![License](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)
![Contributions welcome](https://img.shields.io/badge/contributions-welcome-brightgreen.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

## 🎯 Présentation du projet

Bienvenue dans la **Suite EdNum**, un projet développé par l'Animation pédagogique en éducation numérique (HEP-VS).

Ce dépôt regroupe des **applications web interactives** (webapps) et des **outils pédagogiques**, sans publicité, et créés spécifiquement pour accompagner l'enseignement de l'éducation numérique et de la science informatique à l'école obligatoire (cycles 1 à 3, en complément des manuels valaisans et vaudois [Décodage](https://decodage.edu-vd.ch/) et *Connected*, en français et allemand `de-CH`).

La philosophie pédagogique repose sur des interfaces épurées, une progression adaptative, de la gamification et une utilisation garantie **100% hors-ligne** pour permettre aux élèves et aux enseignant·e·s de se concentrer sur l'apprentissage.

---

## 🍎 Pour les enseignant·e·s (Utilisation simple)

Ces outils sont conçus pour fonctionner de la manière la plus simple possible, directement dans le navigateur (Chrome, Firefox, Safari, Edge) de votre ordinateur de classe ou de votre tablette.

### ✨ Les avantages pour votre classe
*   **Zéro installation :** Pas de serveur, pas de logiciel lourd. Téléchargez le dossier, double-cliquez sur `index.html` et c'est parti !
*   **100% hors-ligne :** Une fois la page ouverte (ou installée comme application sur tablette), vous n'avez plus besoin d'internet. Parfait pour les écoles avec une connexion instable.
*   **Essayez tout de suite :** Toutes nos applications sont directement jouables en ligne sur le portail [www.ednum.org](https://www.ednum.org).

### 📦 Installation via npm (pour les responsables informatiques)

Si Node.js (≥ 18) est installé sur votre machine, vous pouvez lancer la suite directement avec une seule commande — sans téléchargement manuel ni serveur à configurer :

```bash
npx @ednum/suite-ednum
```

Cela démarre automatiquement un serveur local et ouvre le portail dans votre navigateur sur `http://localhost:3000`.

> **Port personnalisé :** `PORT=8080 npx @ednum/suite-ednum`
> **Sans ouverture automatique du navigateur :** `npx @ednum/suite-ednum --no-open`


### 📱 Compatibilité multi-supports (responsive design)
Nos applications sont pensées pour s'adapter à toutes les tailles d'écran (mobile, tablette, desktop et écrans larges). L'interface reste claire et utilisable sur tous les supports.

Voici un exemple avec le simulateur d'automate, prouvant la compatibilité sur de multiples supports :

| Mobile | Écran large (Wide) |
|:---:|:---:|
| <img src="meta/screenshots/simulateur_automate_mobile.png" height="350"> | <img src="meta/screenshots/simulateur_automate_widescreen.png" height="350"> |
| *Affichage vertical compact* | *Exploitation complète de la largeur d'écran* |

### 🎮 Nos webapps pour les élèves (jeux pédagogiques)

Toutes nos applications intègrent une interface unifiée (design "Glassmorphism" moderne), un mode clair/sombre/contraste élevé, une difficulté adaptative intelligente, et des graphiques circulaires pour visualiser les progrès. L'application portail d'accueil (`index.html`) permet un accès facile et rapide à chaque outil. Pour les plus jeunes (4-7 ans, Cycle 1), un portail simplifié est également disponible (`indexC1.html`). Les activités sont classées par ordre de progression scolaire (`1-4H` jusqu'en `10CO` pour l'éducation numérique, et jusqu'en `11CO` pour les outils d'usages).

![Portail d'accueil](meta/screenshots/index.png)

#### 1. Machine à trier (`webapps/machine_a_trier.html` - 1-2H & 3-4H)
![Machine à trier](meta/screenshots/machine_a_trier.png)
- **À quoi sert l'outil :** Initiation aux algorithmes de tri et à la classification logique d'objets selon divers critères (forme, couleur, taille, quantité) via une bande transporteuse et des bacs récepteurs. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_MACHINE_A_TRIER.md).
- **Lien DÉ>CODAGE :** [3-4e](https://decodage.edu-vd.ch/3-4/) · Tri et classification (Demi-cycle 3-4H).
- **Fonctionnalités :** 2 modes (*Classique* et *Usine* avec tapis roulant interactif), 3 niveaux de difficulté (facile, moyen, difficile) et rétroaction immédiate.
- **Valeur pédagogique :** Développe la catégorisation d'éléments, la discrimination visuelle et l'assimilation des règles algorithmiques de tri sans écran individuel requis pour les plus jeunes.

#### 2. Jeu de la grue (`webapps/jeu_de_la_grue.html` - 1-2H & 3-4H)
![Jeu de la grue](meta/screenshots/jeu_de_la_grue.png)
- **À quoi sert l'outil :** Initiation à la programmation séquentielle avec une grue mécanique déplaçant des cubes de couleur vers un objectif cible. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_JEU_DE_LA_GRUE.md).
- **Lien DÉ>CODAGE :** [3-4e](https://decodage.edu-vd.ch/3-4/) · **Scénario 2 — Automates** (Demi-cycle 3-4H).
- **Fonctionnalités :** Interface épurée avec 3 commandes simples (gauche, action attraper/poser, droite), ruban d'instructions modifiable, exécution pas à pas et 3 niveaux de difficulté (1 à 3 cubes).
- **Valeur pédagogique :** Travaille la décomposition d'un déplacement en suite d'instructions simples, l'anticipation d'états (bras plein / bras vide) et la résolution pas à pas.

#### 3. Simulateur d'automate (`webapps/simulateur_automate.html` - 3-4H, 5-8H)
![Simulateur d'automate](meta/screenshots/simulateur_automate.png)
- **À quoi sert l'outil :** Un simulateur de robot programmable permettant aux élèves de découvrir les bases de la robotique et de la pensée algorithmique à travers des parcours libres et des puzzles de cheminement dynamiques. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_SIMULATEUR_AUTOMATE.md) | [Tutoriel de partage](meta/tuto/MODE_EMPLOI_PARTAGE.md).
- **Lien DÉ>CODAGE :** [3-4e](https://decodage.edu-vd.ch/3-4/) · **Scénario 2 — Automates · Automate** (Demi-cycle 3-4H)
- **Fonctionnalités :** 5 modes principaux (*Exploration*, *Simulateur*, *Pilotage*, *Décodage*, et *Dessin*). Explorez librement le robot, résolvez des puzzles avec règles strictes (facile, moyen, difficile, extrême), prédisez les parcours et trouvez des bugs. Utilisez les modes interactifs *chasse aux paires* ou *épeler* sur des tapis spécifiques pour récolter des paires ou former des mots. Créez aussi vos propres défis.
- **Valeur pédagogique :** Travaille la pensée algorithmique, la décomposition de problèmes, la décentration cognitive (droite/gauche relatives au robot) et favorise l'anticipation par la programmation à l'aveugle.

#### 4. Pixel Studio (`webapps/binaire_studio.html` - 5-6H)
![Pixel Studio](meta/screenshots/binaire_studio.png)
- **À quoi sert l'outil :** Un studio de codage interactif faisant le lien entre des images matricielles (en noir et blanc ou en 4 couleurs) et leur représentation binaire (1 ou 2 bits par pixel). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_PIXEL_STUDIO.md).
- **Lien DÉ>CODAGE :** [5-6e](https://decodage.edu-vd.ch/5-6/) · **Scénario 4 — Codage de données, codage binaire** (Demi-cycle 5-6H)
- **Fonctionnalités :** 3 modes : *Décoder* (dessiner d'après le code), *Encoder* (trouver le code d'une image) et *Éditeur libre*. Propose un suivi des scores sur les modes *Décoder* et *Encoder*, un basculement instantané entre le mode noir & blanc (1 bit) et le mode couleurs (2 bits : noir `00`, vert `01`, bleu `10`, jaune `11`), export PNG et partage par URL.
- **Valeur pédagogique :** Matérialise le concept abstrait de "numérisation". Comprendre que l'information visuelle (pixels) se traduit en séquences binaires de 0 et de 1.

#### 5. Tape-texte (`webapps/dactylo.html` - 5H-11CO)
![Tape-texte](meta/screenshots/dactylo.png)
- **À quoi sert l'outil :** Entraînement progressif à la frappe rapide et précise au clavier physique avec disposition suisse romande et suisse allemande (QWERTZ). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_DACTYLO.md).
- **Lien PER & Lehrplan 21 :** Cycle 2 & Cycle 3 (dès 5H jusqu'au secondaire I / 11CO).
- **Fonctionnalités :** 10 niveaux pédagogiques progressifs adaptés à la Suisse (mots simples, accents romands `é/è/à/ç`, majuscules, ponctuation, symboles suisses `CHF`, textes bilingues FR / `de-CH` sans `ß`), clavier visuel d'aide en cas d'erreur, analyse en temps réel (précision %, vitesse MPM/WPM, touches à travailler) et bilan élève exportable en PNG.
- **Valeur pédagogique :** Développe l'aisance et la précision lors de la saisie sur clavier physique, renforce l'autonomie sur ordinateur de classe et prépare aux exigences des cycles 2 et 3.

#### 6. Générateur de mots de passe (`webapps/generateur_mot_de_passe.html` - 5H-11CO)
![Générateur de mots de passe](meta/screenshots/generateur_mot_de_passe.png)
- **À quoi sert l'outil :** Création et audit interactif de mots de passe robustes (briques de construction, mot de passe magique, détection de motifs, estimation du temps de craquage et 4 règles d'or de cybersécurité). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_GENERATEUR_MOT_DE_PASSE.md).
- **Contexte & utilisation :** Outil pratique pour aider les élèves (dès 5-6H) à concevoir et mémoriser un mot de passe sécurisé pour se connecter à leur environnement numérique de travail ([edu.vs.ch](https://edu.vs.ch)).
- **Valeur pédagogique :** Sensibilise à la cyberhygiène, à l'importance de la longueur et de la complexité face aux attaques par force brute ou dictionnaires.

#### 7. Codage binaire (`webapps/binaire_codage.html` - 7-8H)
![Codage binaire](meta/screenshots/binaire_codage.png)
- **À quoi sert l'outil :** Entraînement intensif au passage des nombres entiers (décimal) vers le binaire, et inversement. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_CODAGE_BINAIRE.md).
- **Lien DÉ>CODAGE :** [7-8e](https://decodage.edu-vd.ch/7-8/) · **Activité 2 — Codages en folie (séance 1)** (Demi-cycle 7-8H)
- **Valeur pédagogique :** Consolide la numération de position sur 8 bits (jusqu'à 255) et guide l'élève de manière proactive et étayée (feedback "trop grand / trop petit").

#### 8. Mots secrets (`webapps/binaire_message.html` - 7-8H)
![Mots secrets](meta/screenshots/binaire_message.png)
- **À quoi sert l'outil :** Un jeu interactif pour chiffrer et déchiffrer des mots en utilisant l'alphabet binaire. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_MOTS_SECRETS.md).
- **Lien DÉ>CODAGE :** [7-8e](https://decodage.edu-vd.ch/7-8/) · **Activité 2 — Codages en folie (séance 2)** (Demi-cycle 7-8H)
- **Fonctionnalités :** 2 modes principaux (*Encoder* un mot secret et *Décoder* un message secret), avec suivi des scores.
- **Valeur pédagogique :** Les élèves découvrent que les lettres sont représentées par des nombres, eux-mêmes encodés en binaire. Stimule le calcul mental (puissances de 2) et renforce la collaboration avec le mode (dé)codeur de messages.

#### 9. Routage réseau (`webapps/routage_reseau.html` - 7-8H)
![Routage réseau](meta/screenshots/routage_reseau.png)
- **À quoi sert l'outil :** Simulation visuelle pour trouver le chemin le plus rapide pour acheminer un "paquet" dans un réseau. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_ROUTAGE_RESEAU.md).
- **Lien DÉ>CODAGE :** [7-8e](https://decodage.edu-vd.ch/7-8/) · **Activité 8 — Les réseaux, niveau 2** (Demi-cycle 7-8H)
- **Valeur pédagogique :** Montre qu'un chemin court "visuellement" n'est pas le plus rapide (coût des routes). Sensibilise à l'infrastructure d'Internet et développe des stratégies d'optimisation face à des graphes complexes.

#### 10. Bit de parité (`webapps/bit_de_parite.html` - 7-8H)
![Bit de parité](meta/screenshots/bit_de_parite.png)
- **À quoi sert l'outil :** Jeu sur la parité (paire) permettant de comprendre comment l'ordinateur détecte qu'un message a été altéré. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_BIT_DE_PARITE.md).
- **Lien DÉ>CODAGE :** [7-8e](https://decodage.edu-vd.ch/7-8/) · **Enquête 5 — Peut-on détecter des erreurs... ?** (Demi-cycle 7-8H)
- **Valeur pédagogique :** Initie à l'intégrité de la donnée via des métadonnées (le bit de parité) et développe le repérage spatial via des coordonnées sur une grille.

#### 11. Calculatrice binaire (`webapps/calculatrice_binaire.html` - 7H-10CO)
![Calculatrice binaire](meta/screenshots/calculatrice_binaire.png)
- **À quoi sert l'outil :** Convertisseur et explorateur interactif permettant de comprendre et décomposer facilement un octet (8 bits, valeurs de 0 à 255) entre le système binaire et décimal. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_CALCULATRICE_BINAIRE.md).
- **Lien PER & Lehrplan 21 :** Cycle 2 & Cycle 3 (dès 7H jusqu'en 10CO) · **EN 22+32 · Science informatique — codage en système binaire** (Connected 1 · 1.2 / Décodages 7-8).
- **Fonctionnalités :** Tableau interactif sur 8 bits ordonné selon les 3 rangées pédagogiques (bits, puissances de 2 de $2^7$ à $2^0$, valeurs de position de 128 à 1), bascule directe des bits ou des valeurs au clic, synchronisation bidirectionnelle instantanée avec le champ décimal (0 à 255), calcul explicatif de la somme décomposée en direct, affichage binaire formaté par demi-octets (nibbles) avec bouton de copie, et bouton de remise à zéro rapide.
- **Valeur pédagogique :** Démystifie le fonctionnement interne des ordinateurs en visualisant le lien direct entre l'état binaire (0/1), la valeur pondérée de chaque rang et la somme décimale totale. Idéal pour l'expérimentation libre, la vérification de calculs ou l'introduction au système binaire en classe.

#### 12. Machine à chiffrer (`webapps/machine_a_chiffrer.html` - 7-8H)
![Machine à chiffrer](meta/screenshots/machine_a_chiffrer.png)
- **À quoi sert l'outil :** Outil interactif d'initiation à la cryptographie pour chiffrer et déchiffrer des messages secrets grâce à 5 modes d'exploration : code César (avec roue cryptographique animée), code Vigenère (chiffrement polyalphabétique avec mot-clé), Atbash (inversion miroir de l'alphabet), code Morse (signaux textuels et bips sonores en Web Audio API) et mode hacker (interception de messages secrets et analyse fréquentielle des lettres de la langue française). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_MACHINE_A_CHIFFRER.md).
- **Lien PER & Lehrplan 21 :** Cycle 2 (7-8H) · **EN 22 · Science informatique - Cryptage et décryptage** (Connected 1 · 1.2 / Décodages 7-8).
- **Valeur pédagogique :** Démystifie la cryptographie classique, illustre le passage de l'information sous formes codées et développe l'esprit d'analyse par l'étude des fréquences et des clés de décalage.

#### 13. Simulateur de téléchargement (`webapps/simulateur_telechargement.html` - 7-8H)
![Simulateur de téléchargement](meta/screenshots/simulateur_telechargement.png)
- **À quoi sert l'outil :** Simulation visuelle interactive pour appréhender concrètement la taille des fichiers numériques et le débit des réseaux à travers deux modes : *Défi des 4 médias* (observer les Ko déjà téléchargés et le temps écoulé sans voir la taille totale ni le débit pour identifier texte, image, audio et vidéo) et *Laboratoire de débits* (téléchargement strictement en temps réel ×1 de 9 fichiers concrets sur modem 56k, ADSL/3G, 4G/VDSL et fibre optique). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_SIMULATEUR_TELECHARGEMENT.md).
- **Lien DÉ>CODAGE :** [7-8e](https://decodage.edu-vd.ch/7-8/) · **Activité 3 — La taille des fichiers** (Demi-cycle 7-8H).
- **Valeur pédagogique :** Fait ressentir physiquement le « poids » des données numériques, ancre la compréhension des unités de mesure (octet, Ko, Mo, Go) et sensibilise aux réalités physiques de l'infrastructure réseau.

#### 🌐 Ressources externes partenaires
- **Qwant Junior** ([Ouvrir Qwant Junior](https://www.qwantjunior.com/) - 4H-8H) : Le moteur de recherche sécurisé pour les enfants qui respecte la vie privée.
- **ia-pedia** ([Ouvrir ia-pedia](https://ia-pedia.ch/) - 5H-10CO) : Simplifie les articles de Wikipédia au niveau des élèves et répond à leurs questions.
- **Le Dico des Ados** ([Ouvrir Le Dico des Ados](https://fr.dicoado.org/dico/Dico:Accueil) - 5H-10CO) : Un dictionnaire libre et collaboratif pour chercher et enrichir des définitions.
- **Scratch** ([Ouvrir Scratch](https://scratch.mit.edu/projects/editor/) - 7H-10CO) : Plateforme visuelle pour créer des histoires interactives, des jeux et des animations.
- **Totem** ([Ouvrir Totem](https://guillaumetschupp.com/outils/totem/app.html) - 7H-10CO) : Un faux test de personnalité ludique et surprenant pour aiguiser l'esprit critique des élèves face aux pièges ordinaires du web et à la collecte de données (bilingue FR/DE, 100% exécuté localement dans le navigateur).


### 🛠️ Ressources pratiques pour les enseignant·e·s
Trouvez ces outils dans le portail central `index.html` ou directement dans le dossier `webapps/teacher/`. [Mode d'emploi des outils enseignants](meta/tuto/MODE_EMPLOI_OUTILS_ENSEIGNANT.md).

#### Générateur de barème (`webapps/teacher/bareme.html`)
![Générateur de barème](meta/screenshots/bareme.png)
Un petit utilitaire sans publicité permettant de générer instantanément un barème de points pour la correction d'évaluations (avec option d'impression PDF au format propre). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_BAREME.md).

#### Tirage au sort (`webapps/teacher/tirage.html`)
![Tirage au sort](meta/screenshots/tirage.png)
Outil visuel pour désigner un·e élève au hasard. Gère l'importation de listes de classe (XLS/XLSX, CSV, ENT) et l'exportation, la sauvegarde automatique (`localStorage`), l'exclusion d'élèves (absents) et conserve l'historique des tirages. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_TIRAGE_AU_SORT.md).

#### Roue de la chance (`webapps/teacher/roue_de_la_chance.html`)
![Roue de la chance](meta/screenshots/roue_de_la_chance.png)
Roue interactive personnalisable pour le tirage au sort en classe, l'attribution des rôles, les privilèges ou les questions d'éducation numérique. Import de listes de classe (XLS/XLSX, CSV, TXT), listes personnelles sauvegardées (`localStorage`), présélections intégrées, mode sans remise, générateur 1 à N et projection TBI/TNI. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_ROUE_DE_LA_CHANCE.md).

#### Créateur de QR codes (`webapps/teacher/qrcode.html`)
![Créateur de QR codes](meta/screenshots/qrcode.png)
Générateur sobre et rapide de QR codes pour la classe (liens, textes, Wi-Fi, fiches et planches imprimables, projection TBI, téléchargement HD et copie presse-papier). [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_QRCODE.md).

#### Minuteur visuel (Time-Timer) (`webapps/teacher/time_timer.html`)
![Minuteur visuel (Time-Timer)](meta/screenshots/time_timer.png)
Compte à rebours visuel jusqu'à 60 minutes avec disque coloré paramétrable (dont thème arc-en-ciel), réglage au glisser-déposer, raccourcis d'activités prédéfinis, mesure de compensation (tiers-temps / MCD avec notification non bloquante pendant le temps adapté), carillons Web Audio ou sonnerie personnalisée (MP3/WAV) et projection TBI/TNI. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_TIME_TIMER.md).

#### Adaptateur & simulateur DYS (`webapps/teacher/sim_dyslexie.html`)
![Adaptateur & simulateur DYS](meta/screenshots/sim_dyslexie.png)
Boîte à outils d'adaptation de textes scolaires (espacement Zorzi, coloration CERAS, syllabes bicolores, lettres muettes grisées, polices auto-hébergées dont OpenDyslexic et Didact Gothic / Century Gothic, profils enregistrables, export Word `.docx` et impression A4) et simulateur de sensibilisation cognitive aux difficultés de lecture. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_SIMULATEUR_DYSLEXIE.md).

#### Anonymiseur de textes (`webapps/teacher/anonymiseur.html`)
![Anonymiseur de textes](meta/screenshots/anonymiseur.png)
Outil d'anonymisation et de pseudonymisation 100% locale (LPD/LIPAD) avant partage ou usage d'IA : liste d'élèves en mémoire vive uniquement (import ENT XLS/XLSX/CSV/TXT), 10 filtres automatiques (dont AVS, IBAN/CCP, NPA, âges et classes), exclusions interactives en 1 clic, copie avec consigne de confidentialité et réinjection locale des identités dans la réponse IA. Bilingue FR / `de-CH`. [Mode d'emploi détaillé](meta/tuto/MODE_EMPLOI_ANONYMISEUR.md).

### 🧪 Applications en avant-première (Dossier `alpha/`)
Toutes les applications expérimentales ci-dessous fonctionnent 100% hors-ligne, en thèmes clair / sombre / contraste élevé :
- 🔒 [**Coffre-fort numérique**](alpha/webapps/coffre_fort.html) (`3-6H`) — Triage données privées / publiques et mises en situation de cybersécurité.
- 🔍 [**Cherche et trouve**](alpha/webapps/cherche_et_trouve.html) (`3-4H, 5-6H`) — Lecture rapide et repérage visuel sur grille progressive (15/30/50 illustrations vectorielles, bascule Script/MAJ/DYS et mode *1 image → 3 mots*).
- 🍕 [**Fabrique de recettes**](alpha/webapps/fabrique_recette.html) (`3-5H`) — Programmation visuelle de séquences, conditions et boucles avec Chef Bot.
- 🔀 [**Réseau de tri**](alpha/webapps/reseau_de_tri.html) (`5-6H`) — Exécution pas à pas de réseaux de comparateurs et course comparée contre le tri séquentiel.
- 🪙 [**Rendu de monnaie**](alpha/webapps/rendu_monnaie.html) (`5-8H`) — Comparaison entre algorithme glouton (CHF) et cas pièges optimaux (système fantastique).
- 🔍 [**Chasseur d'infox**](alpha/webapps/chasseur_infox.html) (`6H-10CO`) — Enquête critique dans 4 médias simulés (dont un site témoin fiable) et grille d'indices.
- ⚡ [**Compresseur magique (RLE)**](alpha/webapps/compresseur_magique.html) (`7-8H`) — Décodage, encodage strict (regroupement RLE) et éditeur matriciel avec taux de compression.
- 🧠 [**Dresseur de neurones**](alpha/webapps/dresseur_neurones.html) (`7-8H`) — Entraînement d'un modèle visuel sur exemples et mise en évidence des biais de données sur un lot équilibré.
- 🌐 [**Simulateur réseau & DNS**](alpha/webapps/simulateur_reseau_dns.html) (`7-8H`) — Traçage pas à pas de requêtes DNS, résolution d'IP et routage réseau.
- ⚖️ [**Atelier TASL : créditer une image**](alpha/webapps/crediter_image.html) (`7-8H`) — Atelier guidé d'attribution libre (fiches Wikimedia Commons 7H/8H, décrypteur Creative Commons, quiz et mémo TASL).
- ✍️ [**Générateur de légendes pour mon exposé**](alpha/webapps/generateur_legendes.html) (`7-8H`) — Outil pratique de création de crédits et listes de légendes (7H A+S ou 8H TASL, texte simple et liens Word/Pages, alertes anti-pièges).
- 🏔️ [**Réseau des villages**](alpha/webapps/reseau_villages.html) (`7-8H, 9CO`) — Problème de l'arbre couvrant minimal (algorithme de Kruskal) pour relier des villages alpins.
- 🫧 [**Bulle de filtres**](alpha/webapps/bulle_filtres.html) (`8H-10CO`) — Simulation d'algorithme de recommandation, défi de diversification (*autre sujet*, mode probabiliste ou déterministe).
- 💻 [**Pseudo-code**](alpha/webapps/apprendre_pseudocode.html) (`9CO`) — Exécution pas à pas (variables, échange avec `TEMP`, conditions `Si / Sinon Si`, boucles et débogage matériel).
- ⚙️ [**Atelier des portes logiques**](alpha/webapps/portes_logiques.html) (`9-10CO`) — Portes booléennes IEC (bulles d'inversion), schémas à 2 étages, constructeur personnalisé et quiz table de vérité.
- 👥 [**Créateur de groupes & équipes**](alpha/webapps/teacher/createur_groupes.html) *(Outil enseignant)* — Constitution d'îlots avec import Excel/CSV (`Sexe`/`Genre`, marqueurs `F`/`G`), parité proportionnelle, règles d'association/séparation et mode projection TBI.
- 🎨 [**Tableau blanc**](alpha/webapps/teacher/tableau_blanc.html) *(Outil enseignant)* — Canevas infini sobre et ergonomique (style croquis ou trait net, formes et flèches droites, courbes ou coudées à ancrage magnétique, surligneur multi-épaisseurs, gomme, post-it, fonds scolaires, multi-pages, mode projection TBI et export PNG/SVG/JSON).


---

## 💻 For Developers and Contributors

Do you like clean, lean, and extremely performant code? This project is for you.
We have made the radical choice of **100% Vanilla**. No React, no Tailwind, no npm install to compile production. The source code *is* the production code.

### 🏗️ Technical Architecture
*   **Stack:** HTML / CSS (Native Variables) / JS (ES6).
*   **Offline-First & PWA:** A robust Service Worker (`sw.js`) pre-caches shared core assets and production webapps on first visit using a Stale-While-Revalidate strategy (while `alpha/`, `assets/img/crediter/`, and `assets/js/vendor/xlsx.full.min.js` are cached on demand). The cache manifest and a SHA-256 cache-busting hash are auto-generated by `node meta/scripts/generate-sw-manifest.js`. An update notification prompts users to reload when a new version is available.
*   **Shared Design System:** All Glassmorphism, Dark Mode, High-Contrast, and UI components (`.btn`, `.tabs`, `.card`) are split across CSS layers loaded in parallel: `assets/css/tokens.css`, `assets/css/base.css`, `assets/css/components.css`, `assets/css/utilities.css`, plus `assets/css/teacher.css` (thème `Bleu Nuit Académique` et pied de page externe unifié pour les outils enseignant·e·s) and dedicated per-app stylesheets.
*   **Global Managers:**
    *   Theme, Reset Lifecycle & Accessibility: `assets/js/theme.js` (triggers `window.__onResetApp`).
    *   PWA Service Worker & Update Toast: `assets/js/pwa.js`.
    *   Scores and Gamification: `assets/js/scores.js` (`ScoreManager`).
    *   Sounds (Web Audio API): `assets/js/audio.js` (no external `.mp3` files).
    *   Toasts, Particles & Export: `assets/js/toast.js`, `assets/js/confetti.js`, `assets/js/modal-export.js`, `assets/js/url-params.js`.
    *   Internationalization (`FR` / `de-CH`): `assets/js/i18n.js` and `assets/js/i18n/de.js`.
    *   Class Roster Importer: `assets/js/roster-import.js` (Swiss ENT/ISM, Excel, CSV, TSV, including optional gender/sexe markers).
*   **Vector Icons (FontAwesome):** We use **FontAwesome 7 Pro (Solid & Duotone)**. Instead of loading a huge font file, `meta/scripts/generate_fa_subset.js` compiles the used icon subset into `assets/js/fa-subset.js`.

### 🤝 How to contribute?
Contributions (new apps, bug fixes, or UI optimizations) are highly appreciated!
Check out the **[Contributing Guide](CONTRIBUTING.md)** to learn more.

1.  **Fork** the project and clone your repo.
2.  Create a branch (`feature/new-app`).
3.  Make your changes while respecting the **Project Patterns** (see `meta/memory/code-patterns.md`).
4.  Run the unit and E2E tests before submitting.
5.  Open a **Pull Request** to `main`.

### 🧪 Testing
Our test pipeline includes Node.js (`node:test` + JSDOM) unit suites covering shared modules, production webapps, and all audited `alpha/` webapps, alongside Playwright E2E suites.

To run tests locally:
```bash
# 1. Unit Tests (Node.js)
npm run test:unit

# 2. Verify PWA Service Worker Manifest
npm run check:sw

# 3. E2E Tests (Playwright/Python)
python3 -m pip install -r meta/tests/e2e/requirements.txt && playwright install
python3 -m http.server 8000 > server.log 2>&1 &
sleep 5
python3 -m pytest meta/tests/e2e/
kill $(lsof -t -i :8000) 2>/dev/null || true
```
*   **Security:** A `_headers` file must exist in the root configuring HSTS (`Strict-Transport-Security`) for static deployments to enforce HTTPS.
*   **Experimental Features:** Alpha-stage applications are hosted under the `alpha/webapps/` directory.

## 📜 Changelog and Internal Documentation
Our entire development process (architecture decisions, logs) is archived in the `meta/memory/` folder. If you modify the global architecture, remember to update `project-context.md` or `event-log.md`.

## 📬 Contact / Support
For any pedagogical or technical questions, you can contact me:
📧 **vivian.epiney [at] hepvs.ch**

## ⚖️ Licences & mentions légales
Ce projet s'inscrit pleinement dans la philosophie des biens communs numériques éducatifs et du logiciel libre :
*   **Code source :** 100% du code source est distribué sous licence **[AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html)** (GNU Affero General Public License v3). Partagez, modifiez, mais gardez le code libre !
*   **Contenus didactiques & pédagogiques :** Les documentations, modes d'emploi, tutoriels et défis pédagogiques sont mis à disposition sous licence **[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr)** (Creative Commons Attribution – Partage dans les Mêmes Conditions 4.0 International).
*   **Icônes :** Les icônes vectorielles proviennent de la suite **Font Awesome Pro** (Fonticons, Inc.), utilisées sous licence commerciale d'utilisation pour le projet.
*   **Pages d'information légale :**
    *   [Mentions légales](mentions-legales.html)
    *   [Politique de confidentialité & données élèves](confidentialite.html)
    *   [Conditions générales d'utilisation (CGU)](cgu.html)
