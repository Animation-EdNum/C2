# 🛡️ Mode d'emploi : Anonymiseur de textes

L'**Anonymiseur de textes** permet d'anonymiser et de pseudonymiser instantanément des documents scolaires (bilans, observations, procès-verbaux, correspondances, évaluations) avant de les partager ou d'utiliser une intelligence artificielle générative (ChatGPT, Claude, Gemini, etc.).

100% hors-ligne · Zéro transmission réseau · Liste d'élèves en mémoire vive (RAM) uniquement · Conforme LIPDA / LPD / RGPD.

---

## 🔒 Pourquoi anonymiser avant d'utiliser une IA ?

Les plateformes d'IA publiques peuvent réutiliser les requêtes envoyées pour entraîner leurs modèles ou faire l'objet de fuites de données. Les **3 règles d'or** rappelées directement dans l'application :

1. **Jamais de données identifiantes** : aucun nom, prénom, date de naissance, adresse, e-mail ou numéro AVS ne doit transiter en clair.
2. **Principe de minimisation** : ne transmettre que le strict nécessaire au traitement pédagogique demandé.
3. **Vérification humaine** : toujours relire le résultat anonymisé avant envoi et vérifier la réponse produite par l'IA.

---

## 1. Les 3 modes de remplacement

Choisissez le mode adapté à votre usage dans la barre d'outils :

| Mode | Exemple de sortie | Usage recommandé |
|---|---|---|
| 🏷️ **Étiquettes** | `[Élève 1]`, `[Personne 1]`, `[Email 1]` | Recommandé avec une IA lorsque vous souhaitez **réinjecter les vrais noms** ensuite. |
| 👤 **Pseudonymes** | `Camille Dubois`, `Lucas Martin` | Texte fluide avec prénoms/noms réalistes cohérents (avec prise en compte du genre). |
| ⬛ **Caviardage** | `████████████` | Publication, archive ou impression où les mentions doivent être visuellement masquées. |

---

## 2. Liste d'élèves et 10 filtres automatiques

Cliquez sur **Filtres & liste de classe** pour ouvrir le tiroir de configuration :

- **Liste des élèves de votre classe (recommandé)** : saisissez ou collez les prénoms/noms de vos élèves (séparés par virgules ou retours à la ligne), ou importez directement un fichier ENT (`XLS`, `XLSX`, `CSV`, `TXT`) par bouton ou glisser-déposer.
  > **Garantie de confidentialité :** la liste de classe reste exclusivement en mémoire vive (RAM) pour la durée de la session ouverte et n'est **jamais** enregistrée dans `localStorage`.
- **10 filtres activables individuellement** :
  1. Élèves de ma classe
  2. Prénoms fréquents & civilités (`M.`, `Mme`, `Herr`, `Frau`, etc.)
  3. Adresses email
  4. Numéros de téléphone suisses et internationaux
  5. Dates de naissance & âges (y compris âges en toutes lettres et variantes FR/DE/IT/EN)
  6. Numéros AVS suisses (`756.XXXX.XXXX.XX`)
  7. Adresses postales & NPA suisses (y compris rues suisses-allemandes `-strasse`, `Weg`, `Platz`)
  8. Classes & établissements (`7H-B`, `9CO`, `Cycle 2`, `Zyklus 2`, `Centre scolaire de…`, `Schulhaus…`)
  9. Liens web & identifiants réseaux sociaux (`@identifiant`)
  10. IBAN & comptes postaux CCP

---

## 3. Exclusions interactives en un clic

Dans le panneau **Résultat anonymisé**, chaque élément masqué apparaît sous forme d'étiquette interactive :

- **Faux positif ?** Cliquez directement sur l'étiquette pour ignorer cette détection (le terme original est immédiatement restauré).
- **Changer d'avis ?** Cliquez à nouveau sur l'étiquette barrée pour la ré-anonymiser, ou utilisez le bouton de réinitialisation pour rétablir toutes les détections ignorées.

---

## 4. Export et réinjection inverse (boucle IA)

1. Cliquez sur **Copier pour IA** (`Ctrl+Shift+I` / `Cmd+Shift+I`) : l'outil copie le texte anonymisé précédé d'une consigne de confidentialité demandant à l'IA de conserver les balises (`[Élève X]`, `[Personne X]`) intactes. Vous pouvez aussi copier le texte seul (`Ctrl+Shift+C`) ou le télécharger au format `.txt`.
2. Collez la requête dans votre outil d'IA et récupérez sa réponse.
3. Cliquez sur **Réinjecter noms** : collez la réponse de l'IA dans la modale de réinjection. Toutes les balises et pseudonymes connus de la session sont instantanément remplacés localement par les identités réelles, prêtes à être copiées.

---

## 5. Confort de travail, TBI & bilinguisme

- **Exemple prêt à tester** : le bouton **Exemple** charge un bilan scolaire type (en français ou en allemand suisse selon la langue active) pour vérifier le comportement des filtres.
- **Mode projection TBI (`F`)**, **thèmes clair / sombre / contraste élevé** et **réinitialisation complète** depuis l'en-tête.
- **Interface bilingue** français et allemand standard suisse (`de-CH`, `?lang=de`).
- **Compatibilité des anciens favoris** : l'ancienne URL alpha (`alpha/webapps/teacher/anonymiseur.html`) redirige automatiquement vers la version de production tout en conservant les paramètres d'URL.
