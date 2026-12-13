# 🛠️ Mode d'emploi : Outils Enseignants & Inclusion

Portail des utilitaires pratiques pour les enseignant·e·s de la **Suite EdNum** : minuteur visuel, barème de notes, tirage au sort équitable, roue de la chance, créateur de QR codes, adaptateur & simulateur DYS et anonymiseur de textes.

Tous ces outils fonctionnent **100% hors-ligne**, sans publicité, sans inscription, sans collecte de données personnelles sur serveur (stockage exclusivement local sous responsabilité pédagogique de l'enseignant·e, conformité LIPDA / LPD / RGPD), et sont distribués sous licence libre **AGPL-3.0**.

---

## Guides détaillés

| Outil | En bref | Guide |
|---|---|---|
| ⏱️ **Minuteur visuel** | Minuteur visuel circulaire 0-60 min, thème arc-en-ciel avec mascotte, sonnerie MP3/WAV, minuteur de compensation (tiers-temps/MCD non bloquant) et mode TBI | [Ouvrir le guide](MODE_EMPLOI_TIME_TIMER.md) |
| 📊 **Générateur de Barèmes** | Table de conversion points → notes (échelle suisse 1 à 6), seuil du 4.0 ajustable, -fautes, export PNG/copie/impression, partage par lien et mode TBI | [Ouvrir le guide](MODE_EMPLOI_BAREME.md) |
| 🎲 **Tirage au Sort** | Désignation aléatoire équitable, modes Nombres et Noms, import ENT (XLS/CSV), export .txt, TBI et partage par lien web | [Ouvrir le guide](MODE_EMPLOI_TIRAGE_AU_SORT.md) |
| 🎡 **Roue de la chance** | Roue interactive personnalisable, métiers, privilèges, import ENT (XLS/CSV), tirage sans remise, générateur 1 à N et mode TBI | [Ouvrir le guide](MODE_EMPLOI_ROUE_DE_LA_CHANCE.md) |
| 📱 **Créateur de QR Codes** | Générateur rapide de QR codes (liens, textes, Wi-Fi, planches imprimables, TBI) | [Ouvrir le guide](MODE_EMPLOI_QRCODE.md) |
| 👓 **Adaptateur & Simulateur DYS** | Aménagements de texte (Zorzi, CERAS, sons, lettres muettes grisées, polices locales), édition directe, profils élèves, export Word (.docx) et sensibilisation | [Ouvrir le guide](MODE_EMPLOI_SIMULATEUR_DYSLEXIE.md) |
| 🛡️ **Anonymiseur de textes** | Anonymisation et pseudonymisation 100% locale avant partage ou usage d'IA, import ENT en mémoire vive (RAM), 10 filtres, exclusions en 1 clic et réinjection inverse | [Ouvrir le guide](MODE_EMPLOI_ANONYMISEUR.md) |

---

### ⏱️ Minuteur visuel (Time-Timer)

*Gérez visuellement le temps d'activité en classe avec un disque décroissant lisible de loin.*

- Compte à rebours jusqu'à 60 minutes réglable par saisie ou glisser-déposer direct sur le cadran, avec préréglages d'activités.
- Disque coloré personnalisable (dont thème arc-en-ciel) et mesure de compensation (tiers-temps / MCD) avec notification non bloquante pendant le temps adapté.
- Carillons synthétiques Web Audio API ou sonnerie personnalisée locale (MP3/WAV stockée via IndexedDB) et mode projection TBI.
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_TIME_TIMER.md)

---

### 📊 Générateur de Barèmes

*Calculez instantanément la grille de notation de vos évaluations.*

- Courbe linéaire standard ou bi-linéaire avec seuil du 4.0 ajustable (en % ou en points).
- Choix de l'arrondi : au dixième, au quart de note, au demi-point ou à l'unité.
- Option « Afficher les points perdus (-fautes) » pour une correction rapide.
- Exports et partage : copie tabulaire vers Excel/Sheets, image PNG nette, impression / PDF A4, lien web/QR de partage et mode projection TBI (`F`).
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_BAREME.md)

---

### 🎲 Tirage au Sort

*Désignez un·e élève ou un numéro au hasard de manière ludique et incontestable.*

- Deux modes : Nombres (1 à N) ou Noms d'élèves.
- Importation en 1 clic de listes de classe (fichiers ENT XLS, XLSX, CSV ou texte via SheetJS) et export .txt.
- Grille interactive des participants avec statut en direct et mode sans remise.
- Animation festive avec confettis, historique horodaté, mode plein écran TNI/TBI et partage par lien URL.
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_TIRAGE_AU_SORT.md)

---

### 📱 Créateur de QR Codes

*Partagez facilement des liens, des textes ou le Wi-Fi de la classe sans taper d'URL.*

- Modes URL, texte libre, connexion Wi-Fi instantanée ou génération de planches multiples (batch).
- Personnalisation : palette de couleurs, taille de rendu, niveau de correction d'erreurs (ECC).
- Export flexible : copie directe de l'image PNG dans le presse-papier, téléchargement HD, ou impression A4 avec traits de découpe.
- Mode projection TBI : affichage plein écran adapté au tableau blanc interactif.
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_QRCODE.md)

---

### 🎡 Roue de la chance

*Tirages au sort dynamiques et ludiques pour la vie de classe.*

- Présélections prêtes à l'emploi : métiers et responsabilités de classe, privilèges scolaires, questions d'éducation numérique.
- Générateur automatique de nombres de 1 à N selon l'effectif d'élèves et tirage sans remise.
- Importation de listes de classe (`XLS`, `XLSX`, `CSV`, `TXT`) et sauvegarde locale automatique (`localStorage`).
- Mode plein écran adapté au tableau blanc interactif (TBI).
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_ROUE_DE_LA_CHANCE.md)

---

### 👓 Adaptateur & Simulateur DYS

*Adaptez facilement les textes pour vos élèves et sensibilisez à la dyslexie.*

- Boîte à outils complète d'adaptation de texte : espacement Zorzi, coloration des graphèmes CERAS, découpage syllabique bicolore, sons & lettres muettes grisés, choix de polices auto-hébergées 100% hors-ligne (Outfit, Didact Gothic / Century Gothic, OpenDyslexic, Verdana).
- Édition directe du texte sur la fiche (*in situ*), profils en 1 clic et enregistrement de profils personnalisés par élève.
- Export direct au format Word (.docx) modifiable et impression propre au format A4.
- Simulateur d'effort de décodage et scénario de sensibilisation sans neuromythe pour parents et élèves.
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_SIMULATEUR_DYSLEXIE.md)

---

### 🛡️ Anonymiseur de textes

*Anonymisez et pseudonymisez instantanément vos textes scolaires 100% localement avant partage ou usage d'une IA.*

- 3 modes de remplacement : **Étiquettes** (`[Élève 1]`), **Pseudonymes** réalistes cohérents et **Caviardage** (`████████`).
- 10 filtres automatiques suisses et internationaux (noms/civilités, AVS, IBAN/CCP, téléphones, adresses/NPA, âges, classes/établissements, URL, e-mails) + liste de classe en mémoire vive uniquement (RAM).
- Exclusions interactives en 1 clic sur les étiquettes, **Copier pour IA** avec consigne LPD/LIPAD, et **réinjection inverse locale** des vrais noms dans la réponse de l'IA.
- 👉 [Lire le mode d'emploi complet](MODE_EMPLOI_ANONYMISEUR.md)

---

## 🔒 Confidentialité

Les noms de vos élèves et vos résultats d'évaluations ne quittent **jamais** votre appareil. Tout s'exécute dans le navigateur, même sans connexion Internet.
