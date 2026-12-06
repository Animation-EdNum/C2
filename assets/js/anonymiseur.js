/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */

(function () {
    'use strict';

    const at = (key, fb, vars) => (window.I18N && typeof window.I18N.t === 'function')
        ? window.I18N.t(key, fb, vars)
        : (vars ? String(fb).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`)) : fb);

    // ============================================================
    // 1. MOTIFS DE DÉTECTION & PATTERNS SUISSES / FRANCOPHONES
    // ============================================================
    const PATTERNS_CONFIG = [
        {
            id: 'roster',
            name: 'Élèves de ma classe',
            icon: 'children',
            enabled: true,
            description: 'Noms des élèves de la classe ([Élève 1, 2...])'
        },
        {
            id: 'common_names',
            name: 'Prénoms fréquents & civilités',
            icon: 'user',
            enabled: true,
            description: 'Prénoms fréquents et civilités ([Personne 1, 2...])'
        },
        {
            id: 'emails',
            name: 'Adresses email',
            icon: 'message',
            enabled: true,
            description: 'Emails tous domaines, y compris edu.vs.ch'
        },
        {
            id: 'phones',
            name: 'Numéros de téléphone',
            icon: 'radio',
            enabled: true,
            description: 'Formats suisses (07x, 02x, +41) et français'
        },
        {
            id: 'dates_birth',
            name: 'Dates de naissance & âges',
            icon: 'calendar-check',
            enabled: true,
            description: 'Dates de naissance complètes et mentions d\'âge'
        },
        {
            id: 'avs',
            name: 'Numéros AVS suisses',
            icon: 'user-shield',
            enabled: true,
            description: 'Format suisse 756.xxxx.xxxx.xx'
        },
        {
            id: 'addresses',
            name: 'Adresses & NPA suisses',
            icon: 'sign-post',
            enabled: true,
            description: 'Rues, numéros, codes postaux à 4 chiffres et villes'
        },
        {
            id: 'school_class',
            name: 'Classes & établissements',
            icon: 'chalkboard-user',
            enabled: true,
            description: 'Degrés HarmoS (1H-11CO), cycles et centres scolaires'
        },
        {
            id: 'urls_social',
            name: 'Liens & réseaux sociaux',
            icon: 'arrow-up-right-from-square',
            enabled: true,
            description: 'URL web et identifiants de réseaux sociaux (@compte)'
        },
        {
            id: 'iban',
            name: 'IBAN & comptes',
            icon: 'coins',
            enabled: true,
            description: 'Coordonnées bancaires suisses et internationales'
        }
    ];

    // Liste de prénoms suisses / romands les plus répandus
    const COMMON_MALE_FIRST_NAMES = [
        'Lionel', 'Lucas', 'Noah', 'Liam', 'Gabriel', 'Louis', 'Arthur', 'Jules', 'Léo', 'Leo', 'Adam',
        'Maël', 'Mael', 'Hugo', 'Raphaël', 'Raphael', 'Paul', 'Nathan', 'Sacha', 'Samuel', 'Thomas',
        'Maxime', 'Antoine', 'Alexandre', 'Julien', 'Simon', 'Théo', 'Theo', 'Ethan', 'Nolan', 'Victor',
        'Robin', 'Clément', 'Clement', 'Baptiste', 'Valentin', 'Yanis', 'Enzo', 'Mathys', 'Alexis', 'Axel',
        'Romain', 'Florian', 'Quentin', 'Benjamin', 'Damien', 'David', 'Adrien', 'Nicolas', 'Kevin', 'Sébastien',
        'Sebastien', 'Sebi', 'Cédric', 'Cedric', 'Loïc', 'Loic', 'Noé', 'Noe', 'Eliott', 'Timéo', 'Timeo', 'Matteo', 'Mattéo',
        'Mathieu', 'Guillaume', 'Bastien', 'Loris', 'Evan', 'Arnaud', 'Maxence', 'Thibault',
        'Léon', 'Leon', 'Luca', 'Marco', 'Patrick', 'Stéphane', 'Stephane', 'François', 'Francois', 'Laurent',
        'Jean', 'Marc', 'Pierre', 'Jacques', 'Michel', 'Daniel', 'Christophe', 'Philippe', 'Alain', 'Yves',
        'René', 'Rene', 'Thierry', 'Vincent', 'Éric', 'Eric', 'Pascal', 'Olivier', 'Bertrand', 'Gérard', 'Gerard',
        'Frédéric', 'Frederic', 'Claude', 'Bernard', 'Christian', 'André', 'Andre', 'Dominique', 'Fabrice',
        'Jérôme', 'Jerome', 'Ludovic', 'Cyril', 'Cyrille', 'Sylvain', 'Xavier', 'Matthieu', 'Mathias', 'Gaël', 'Gael',
        'Loïs', 'Lois', 'Léo-Paul', 'Jean-Pierre', 'Jean-Luc', 'Jean-Marc', 'Pierre-Alain', 'Marc-Antoine', 'Marc-André',
        'Jean-Christophe', 'Jean-François', 'Jean-Marie', 'Jean-Baptiste', 'Charles', 'Gilles', 'Grégoire', 'Denis',
        'Vivian', 'Diego', 'Joris', 'Walter', 'Sebastian', 'Aloys', 'Tomas', 'Erfan', 'Martin',
        'Kilian', 'Killian', 'Kylian', 'Kyllian', 'Jessy', 'Jesse', 'Sami', 'Samy', 'Noam', 'Milan', 'Ilyas', 'Rayane', 'Matéo', 'Mateo', 'Mathis',
        'Théo', 'Theo', 'Élio', 'Elio', 'Maël', 'Mael', 'Noé', 'Tiago', 'Diogo', 'Afonso', 'Rodrigo', 'Duarte', 'Mateus',
        'Yanis', 'Yann', 'Loïc', 'Loic', 'Nils', 'Loris', 'Dorian', 'Evan', 'Nolan', 'Malik', 'Karim', 'Amine', 'Mehdi', 'Bilal', 'Hamza', 'Omar', 'Youssef', 'Kenzo', 'Naël', 'Nael', 'Côme'
    ];

    const COMMON_FEMALE_FIRST_NAMES = [
        'Emma', 'Mia', 'Sofia', 'Sophia', 'Olivia', 'Alice', 'Chloé', 'Chloe', 'Léa', 'Lea',
        'Jade', 'Louise', 'Lina', 'Mila', 'Ambre', 'Rose', 'Anna', 'Elena', 'Camille', 'Julia',
        'Léna', 'Lena', 'Manon', 'Sarah', 'Zoé', 'Zoe', 'Charlotte', 'Inès', 'Ines', 'Lucie',
        'Victoria', 'Juliette', 'Eva', 'Mathilde', 'Clara', 'Laura', 'Pauline', 'Noémie', 'Noemie',
        'Romane', 'Agathe', 'Jeanne', 'Lisa', 'Alix', 'Margot', 'Apolline', 'Alicia', 'Maya', 'Capucine',
        'Éléonore', 'Eleonore', 'Roxane', 'Héloïse', 'Heloise', 'Justine', 'Océane', 'Oceane', 'Emilie',
        'Émilie', 'Aurélie', 'Aurelie', 'Céline', 'Celine', 'Marion', 'Elise', 'Élise', 'Audrey', 'Morgane', 'Marie', 'Sophie',
        'Nathalie', 'Isabelle', 'Catherine', 'Christine', 'Sylvie', 'Véronique', 'Veronique', 'Anne', 'Valérie', 'Valerie',
        'Sandrine', 'Delphine', 'Patricia', 'Martine', 'Françoise', 'Francoise', 'Chantal', 'Monique', 'Nicole',
        'Brigitte', 'Corinne', 'Laurence', 'Virginie', 'Stéphanie', 'Stephanie', 'Christelle', 'Séverine', 'Severine',
        'Karine', 'Sandra', 'Magali', 'Vanessa', 'Mélanie', 'Melanie', 'Julie', 'Caroline', 'Marie-Claire',
        'Anne-Sophie', 'Marie-Laure', 'Anne-Marie', 'Marie-Thérèse', 'Marie-Hélène', 'Marie-Louise', 'Marie-Christine', 'Marie-Pierre',
        'Eliane', 'Éliane', 'Francesca', 'Carminho', 'Aline', 'Bienvenue', 'Céleste',
        'Amélie', 'Amelie', 'Léane', 'Leane', 'Lou', 'Louna', 'Luna', 'Lia', 'Nour', 'Inaya', 'Salomé', 'Salome', 'Yasmine',
        'Maëlle', 'Maelle', 'Anaïs', 'Anais', 'Thaïs', 'Thais', 'Lyana', 'Nora', 'Soraya', 'Samira', 'Amina', 'Fatima', 'Leïla', 'Leila',
        'Kenza', 'Assia', 'Rania', 'Nadia', 'Beatriz', 'Inês', 'Matilde', 'Leonor', 'Mariana', 'Catarina', 'Chiara', 'Giulia', 'Alessia', 'Valentina',
        'Élodie', 'Elodie', 'Gaëlle', 'Gaelle', 'Solène', 'Solene'
    ];

    const COMMON_SWISS_NAMES = [...COMMON_MALE_FIRST_NAMES, ...COMMON_FEMALE_FIRST_NAMES];
    const COMMON_MALE_SET = new Set(COMMON_MALE_FIRST_NAMES.map(n => n.toLowerCase()));
    const COMMON_FEMALE_SET = new Set(COMMON_FEMALE_FIRST_NAMES.map(n => n.toLowerCase()));
    const COMMON_NAMES_SET = new Set(COMMON_SWISS_NAMES.map(n => n.toLowerCase()));

    // Noms qui sont également des noms communs usuels
    const DUAL_USE_NOUN_NAMES = new Set([
        'rose', 'pierre', 'jade', 'ambre', 'clementine', 'clémentine', 'aurore',
        'florence', 'iris', 'marina', 'violette', 'perle', 'olive', 'coline', 'blanche'
    ]);

    // Regex précompilée unique pour tous les prénoms fréquents
    const escCommonNames = COMMON_SWISS_NAMES.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
    const COMBINED_COMMON_NAMES_RE = new RegExp('(?<![\\p{L}\\p{M}-])(?:' + escCommonNames.join('|') + ')(?![\\p{L}\\p{M}-])', 'giu');

    // Liste de stopwords et termes à ne JAMAIS anonymiser en tant que nom de personne
    const NAME_STOPWORDS = new Set([
        // Jours (FR, DE, IT, EN)
        'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche',
        'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'sonntag',
        'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato', 'domenica',
        'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
        // Mois (FR, DE, IT, EN)
        'janvier', 'février', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'aout', 'septembre', 'octobre', 'novembre', 'décembre', 'decembre',
        'januar', 'jänner', 'janner', 'februar', 'feber', 'märz', 'maerz', 'april', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember',
        'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre',
        'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december',
        // Matières et domaines scolaires
        'français', 'francais', 'mathématiques', 'mathematiques', 'maths', 'histoire', 'géographie', 'geographie', 'géo', 'geo',
        'sciences', 'allemand', 'anglais', 'italien', 'musique', 'dessin', 'acm', 'arts', 'visuels', 'plastiques',
        'éthique', 'ethique', 'religion', 'sport', 'gymnastique', 'éducation', 'education', 'physique', 'informatique', 'dactylo',
        'économie', 'economie', 'philosophie', 'latin', 'grec', 'biologie', 'chimie',
        // Termes scolaires, cycles, degrés, institutions
        'centre', 'scolaire', 'école', 'ecole', 'collège', 'college', 'gymnase', 'lycée', 'lycee', 'université', 'universite',
        'cycle', 'harmos', 'degré', 'degre', 'classe', 'bilan', 'période', 'periode', 'semestre', 'trimestre',
        'rapport', 'projet', 'plan', 'module', 'programme', 'unité', 'unite', 'évaluation', 'evaluation',
        'test', 'examen', 'note', 'moyenne', 'fiche', 'dossier', 'observation', 'protocole', 'décision', 'decision',
        'réunion', 'reunion', 'conférence', 'conference', 'conseil', 'direction', 'secrétariat', 'secretariat',
        'canton', 'département', 'departement', 'service', 'enseignement', 'inspection', 'commission', 'espace', 'titulaire',
        // Institutions, organisations, médias, tech, outils
        'cours', 'formation', 'atelier', 'workshop', 'séminaire', 'seminaire', 'colloque', 'session',
        'bibliothèque', 'bibliotheque', 'bibliothécaire', 'bibliothecaire', 'bibliothécaires', 'bibliothecaires',
        'musée', 'musee', 'museum', 'rietberg', 'collection', 'collections', 'documentation',
        'wikimedia', 'wikipedia', 'wikidata', 'commons', 'openrefine', 'glam', 'glamhack', 'slido', 'infomaniak',
        'kdrive', 'drive', 'google', 'github', 'zoom', 'teams', 'moodle', 'user', 'head', 'admin', 'trainer', 'trainers',
        'image', 'images', 'photo', 'photos', 'video', 'videos', 'audio', 'slides', 'présentation', 'presentation',
        'app', 'web', 'site', 'mail', 'email', 'sujet', 'subject', 'objet', 'from', 'sent', 'envoyé', 'envoye',
        'hosting', 'website', 'desk', 'ticket', 'support', 'haute', 'animateur', 'animatrice', 'cycle', 'degré', 'degre',
        'présent', 'present', 'présente', 'presente', 'absent', 'absente', 'ordre', 'séance', 'seance', 're-bonjour',
        'compte', 'rendu', 'point', 'points', 'suivi', 'responsable', 'responsables', 'service', 'services',
        // Lieux et géographie courante
        'suisse', 'france', 'allemagne', 'autriche', 'italie', 'valais', 'vaud', 'genève', 'geneve', 'fribourg',
        'neuchâtel', 'neuchatel', 'jura', 'berne', 'bern', 'zurich', 'zürich', 'tessin', 'sion', 'sierre', 'martigny', 'monthey',
        'brigue', 'lausanne', 'yverdon', 'vevey', 'montreux', 'morges', 'nyon', 'paris', 'lyon', 'grenoble',
        'milan', 'rome', 'turin', 'berlin', 'vienne', 'aoste', 'europe',
        // Mots grammaticaux fréquents / Déterminants / Pronoms / Prépositions / Conjonctions / Adverbes
        'le', 'la', 'les', 'un', 'une', 'des', 'ce', 'cet', 'cette', 'ces',
        'mon', 'ton', 'son', 'ma', 'ta', 'sa', 'mes', 'tes', 'ses', 'notre', 'votre', 'leur', 'nos', 'vos', 'leurs',
        'quel', 'quelle', 'quels', 'quelles', 'chaque', 'aucun', 'aucune', 'plusieurs', 'certains', 'certaines', 'autre', 'autres',
        'il', 'elle', 'ils', 'elles', 'on', 'nous', 'vous', 'je', 'tu', 'lui', 'eux',
        'qui', 'que', 'quoi', 'dont', 'où', 'ou', 'mais', 'donc', 'or', 'ni', 'car', 'et', 'si',
        'comme', 'quand', 'lorsque', 'puisque', 'quoique', 'après', 'apres', 'avant', 'avec', 'sans', 'sous', 'sur', 'dans', 'pour', 'par', 'chez', 'vers', 'entre',
        'pendant', 'durant', 'dès', 'depuis', 'très', 'tres', 'trop', 'bien', 'plus', 'moins', 'tout', 'toute', 'tous', 'toutes',
        'même', 'meme', 'aussi', 'encore', 'toujours', 'jamais', 'souvent', 'parfois', 'ainsi', 'alors', 'puis', 'ensuite', 'enfin',
        'cependant', 'toutefois', 'néanmoins', 'neanmoins', 'pourtant', 'hier', 'demain', "aujourd'hui", 'aujourdhui',
        'bonjour', 'bonsoir', 'salut', 'merci', 'cordialement', 'salutations', 'veuillez', 'chère', 'cher', 'chers',
        // Mots allemands / anglais courants
        'hat', 'intern', 'gearbeitet', 'und', 'vereinheitlicht', 'alle', 'gerne', 'jederzeit', 'melden', 'anfragen', 'bitte', 'per', 'an',
        'the', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'and', 'or', 'that', 'this', 'first', 'secondly', 'how', 'lot', 'face',
        'challenges', 'metadata', 'databases', 'two', 'one', 'go', 'process', 'finish', 'start', 'look', 'whole', 'potential',
        'before', 'uploading', 'participants', 'some', 'previous', 'knowledge', 'course', 'beginners', 'everyone', 'welcome',
        'due', 'lack', 'time', 'data', 'exemplary'
    ]);

    // Acronymes et sigles d'organisations / pays / techniques (jamais un nom de personne)
    const NON_PERSON_ACRONYMS = new Set([
        'CH', 'FR', 'DE', 'IT', 'AT', 'EU', 'USA', 'UK', 'SA', 'AG', 'SARL', 'GMBH', 'LLC', 'IT', 'PV', 'RH', 'TNI', 'TBI',
        'CO', 'HEP', 'HEP-VS', 'EP', 'PICT', 'OEN', 'EDNUM', 'OJ', 'AVS', 'AI', 'IA', 'PC', 'MAC', 'PDF', 'URL', 'HTML', 'CSS', 'JS', 'API', 'WMCH', 'GLAM', 'ID', 'CIE', 'JMW',
        'ENT', 'ISM', 'LPD', 'LIPAD', 'RGPD', 'GDPR', 'SMS', 'MMS', 'FAQ', 'SAV', 'TIC', 'ICT'
    ]);

    // Pseudonymes de remplacement réalistes
    const PSEUDO_MALE_FIRST_NAMES = [
        'Alexandre', 'Gabriel', 'Julien', 'Maxime', 'Valentin', 'Nicolas', 'Antoine', 'Robin',
        'Arthur', 'Bastien', 'Clément', 'Adrien', 'Lucas', 'Thomas', 'Mathieu', 'Hugo'
    ];
    const PSEUDO_FEMALE_FIRST_NAMES = [
        'Camille', 'Éléonore', 'Clara', 'Sophie', 'Inès', 'Juliette', 'Charlotte', 'Alice',
        'Mathilde', 'Noémie', 'Romane', 'Justine', 'Emma', 'Chloé', 'Léa', 'Sarah', 'Louise', 'Manon'
    ];
    const PSEUDO_FIRST_NAMES = [
        'Alexandre', 'Camille', 'Gabriel', 'Éléonore', 'Julien', 'Clara', 'Maxime', 'Sophie',
        'Valentin', 'Inès', 'Nicolas', 'Juliette', 'Antoine', 'Charlotte', 'Robin', 'Alice',
        'Arthur', 'Mathilde', 'Bastien', 'Noémie', 'Clément', 'Romane', 'Adrien', 'Justine'
    ];
    const PSEUDO_LAST_NAMES = [
        'Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand',
        'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David'
    ];

    // ============================================================
    // 2. ÉTAT DE L'APPLICATION
    // ============================================================
    let state = {
        mode: 'labels', // 'labels' | 'pseudo' | 'redact'
        patterns: JSON.parse(JSON.stringify(PATTERNS_CONFIG)),
        roster: [],
        ignoredTerms: new Set(),
        pseudoMap: new Map(),
        pseudoFirstNameMap: new Map(),
        pseudoLastNameMap: new Map(),
        genderMap: new Map(),
        studentMap: new Map(),
        personMap: new Map(),
        emailMap: new Map(),
        phoneMap: new Map(),
        dateMap: new Map(),
        ageMap: new Map(),
        addressMap: new Map(),
        cityMap: new Map(),
        classMap: new Map(),
        ibanMap: new Map(),
        urlMap: new Map(),
        handleMap: new Map(),
        tagCounter: new Map(),
        reverseMap: new Map()
    };

    // Restore preferences from localStorage
    try {
        const savedMode = localStorage.getItem('anonymiser_mode');
        if (savedMode && ['labels', 'pseudo', 'redact'].includes(savedMode)) {
            state.mode = savedMode;
        }
    } catch (e) { }

    try {
        const savedDisabled = localStorage.getItem('anonymiser_disabled_patterns');
        if (savedDisabled) {
            const disabledIds = JSON.parse(savedDisabled);
            if (Array.isArray(disabledIds)) {
                state.patterns.forEach(p => {
                    if (disabledIds.includes(p.id)) p.enabled = false;
                });
            }
        }
    } catch (e) { }

    // Confidentialité LPD/LIPAD : la liste d'élèves reste strictement en mémoire vive (RAM), sans persistance localStorage.
    state.activeInputTokens = new Set();

    // ============================================================
    // 3. MOTEUR D'ANONYMISATION
    // ============================================================

    function getPatternEnabled(id) {
        const p = state.patterns.find(item => item.id === id);
        return p ? p.enabled : true;
    }

    const ROSTER_PARTICLES = new Set(['de', 'du', 'des', "d'", 'le', 'la', 'les', 'van', 'von', 'der', 'den', 'di', 'da', 'do', 'dos', 'das', 'et']);

    function toAccentInsensitivePattern(str) {
        const accentMap = {
            'a': '[aàâäáãåAÀÂÄÁÃÅ]', 'à': '[aàâäáãåAÀÂÄÁÃÅ]', 'â': '[aàâäáãåAÀÂÄÁÃÅ]', 'ä': '[aàâäáãåAÀÂÄÁÃÅ]', 'á': '[aàâäáãåAÀÂÄÁÃÅ]',
            'e': '[eéèêëEÉÈÊË]', 'é': '[eéèêëEÉÈÊË]', 'è': '[eéèêëEÉÈÊË]', 'ê': '[eéèêëEÉÈÊË]', 'ë': '[eéèêëEÉÈÊË]',
            'i': '[iîïíìIÎÏÍÌ]', 'î': '[iîïíìIÎÏÍÌ]', 'ï': '[iîïíìIÎÏÍÌ]', 'í': '[iîïíìIÎÏÍÌ]', 'ì': '[iîïíìIÎÏÍÌ]',
            'o': '[oôöóòõOÔÖÓÒÕ]', 'ô': '[oôöóòõOÔÖÓÒÕ]', 'ö': '[oôöóòõOÔÖÓÒÕ]', 'ó': '[oôöóòõOÔÖÓÒÕ]', 'ò': '[oôöóòõOÔÖÓÒÕ]',
            'u': '[uùûüúUÙÛÜÚ]', 'ù': '[uùûüúUÙÛÜÚ]', 'û': '[uùûüúUÙÛÜÚ]', 'ü': '[uùûüúUÙÛÜÚ]', 'ú': '[uùûüúUÙÛÜÚ]',
            'c': '[cçCÇ]', 'ç': '[cçCÇ]',
            'n': '[nñNÑ]', 'ñ': '[nñNÑ]'
        };
        return str.split('').map(char => {
            const lower = char.toLowerCase();
            if (accentMap[lower]) return accentMap[lower];
            return char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }).join('');
    }

    function buildRosterEntries(rosterList) {
        const entries = [];

        const studentParsed = (rosterList || []).map((raw, idx) => {
            const trimmed = (raw || '').trim();
            if (!trimmed || trimmed.length < 2) return null;
            const parts = trimmed.split(/\s+/).filter(p => p.length >= 2);
            return { raw: trimmed, idx, parts, key: 'student_' + idx };
        }).filter(Boolean);

        // Map each individual word part to the set of student keys that contain it
        const partStudentMap = new Map();
        for (const st of studentParsed) {
            for (const p of st.parts) {
                const pLower = p.toLowerCase();
                if (ROSTER_PARTICLES.has(pLower) || p.length < 2) continue;
                if (!partStudentMap.has(pLower)) partStudentMap.set(pLower, new Set());
                partStudentMap.get(pLower).add(st.key);
            }
        }

        for (const st of studentParsed) {
            // 1. Full name as written
            entries.push({ pattern: st.raw, key: st.key });

            // 2. Combinations & inversions for multi-part names
            if (st.parts.length === 2) {
                // Inverted: e.g. "Dupont Lucas" <-> "Lucas Dupont"
                entries.push({ pattern: st.parts[1] + ' ' + st.parts[0], key: st.key });
            } else if (st.parts.length > 2) {
                // Sub-combinations with first/last names (typical Swiss ENT format NOM Prénom1 Prénom2)
                const lastName = st.parts[0];
                for (let i = 1; i < st.parts.length; i++) {
                    const fn = st.parts[i];
                    if (!ROSTER_PARTICLES.has(fn.toLowerCase())) {
                        entries.push({ pattern: fn + ' ' + lastName, key: st.key });
                        entries.push({ pattern: lastName + ' ' + fn, key: st.key });
                    }
                }
                // All given names together: e.g. "Sophie Leny"
                const firstNamesOnly = st.parts.slice(1).filter(p => !ROSTER_PARTICLES.has(p.toLowerCase())).join(' ');
                if (firstNamesOnly.length >= 2) {
                    entries.push({ pattern: firstNamesOnly, key: st.key });
                    entries.push({ pattern: firstNamesOnly + ' ' + lastName, key: st.key });
                    entries.push({ pattern: lastName + ' ' + firstNamesOnly, key: st.key });
                }
            }

            // 3. Standalone individual word parts (first name, middle names, last name)
            for (const p of st.parts) {
                const pLower = p.toLowerCase();
                if (ROSTER_PARTICLES.has(pLower) || p.length < 2) continue;
                const owners = partStudentMap.get(pLower);
                if (owners && owners.size === 1) {
                    // Uniquely identifies this student in this class
                    entries.push({ pattern: p, key: st.key });
                } else {
                    // Shared between multiple students in class (e.g. siblings or shared first name)
                    entries.push({ pattern: p, key: 'student_ambiguous_' + pLower });
                }
            }
        }

        // Deduplicate entries by pattern + key
        const uniqueEntries = [];
        const seen = new Set();
        for (const e of entries) {
            const k = e.pattern.toLowerCase() + '::' + e.key;
            if (!seen.has(k)) {
                seen.add(k);
                uniqueEntries.push(e);
            }
        }

        // Sort descending by pattern length so longer matches take precedence
        uniqueEntries.sort((a, b) => b.pattern.length - a.pattern.length);
        return uniqueEntries;
    }

    function getOrAssignPseudo(originalText, type, canonicalKey) {
        const key = canonicalKey || (type + ':' + (originalText || '').toLowerCase().trim());
        if (state.pseudoMap.has(key)) {
            return state.pseudoMap.get(key);
        }
        if (type === 'name' || type === 'roster') {
            const words = (originalText || '').trim().split(/\s+/);
            // Déterminer le genre (via civilité enregistrée ou détection sur prénom)
            let gender = state.genderMap ? state.genderMap.get(key) : null;
            if (!gender && words.length > 0) {
                const firstLow = words[0].toLowerCase();
                if (COMMON_FEMALE_SET.has(firstLow)) gender = 'female';
                else if (COMMON_MALE_SET.has(firstLow)) gender = 'male';
            }
            if (!gender) {
                gender = (state.pseudoMap.size % 2 === 0) ? 'female' : 'male';
            }

            // Générateur de prénom cohérent (évite toute collision avec le texte ou la liste de classe)
            function pickDistinctFromPool(pool, usedValues, offset) {
                const blocked = state.activeInputTokens || new Set();
                for (let i = 0; i < pool.length; i++) {
                    const cand = pool[(offset + i) % pool.length];
                    if (!blocked.has(cand.toLowerCase()) && !usedValues.has(cand.toLowerCase())) {
                        return cand;
                    }
                }
                for (let i = 0; i < pool.length; i++) {
                    const cand = pool[(offset + i) % pool.length];
                    if (!blocked.has(cand.toLowerCase())) {
                        return cand;
                    }
                }
                return pool[offset % pool.length];
            }

            function getPseudoFirstName(origFirst, g) {
                const fKey = origFirst.toLowerCase();
                if (state.pseudoFirstNameMap.has(fKey)) return state.pseudoFirstNameMap.get(fKey);
                const pool = (g === 'female') ? PSEUDO_FEMALE_FIRST_NAMES : PSEUDO_MALE_FIRST_NAMES;
                const used = new Set(Array.from(state.pseudoFirstNameMap.values()).map(v => v.toLowerCase()));
                const pseudoF = pickDistinctFromPool(pool, used, state.pseudoFirstNameMap.size);
                state.pseudoFirstNameMap.set(fKey, pseudoF);
                return pseudoF;
            }

            // Générateur de nom de famille cohérent (préserve les liens de fratrie/famille)
            function getPseudoLastName(origLast) {
                const lKey = origLast.toLowerCase();
                if (state.pseudoLastNameMap.has(lKey)) return state.pseudoLastNameMap.get(lKey);
                const used = new Set(Array.from(state.pseudoLastNameMap.values()).map(v => v.toLowerCase()));
                const pseudoL = pickDistinctFromPool(PSEUDO_LAST_NAMES, used, state.pseudoLastNameMap.size);
                state.pseudoLastNameMap.set(lKey, pseudoL);
                return pseudoL;
            }

            let pseudo;
            if (words.length === 1) {
                pseudo = getPseudoFirstName(words[0], gender);
            } else {
                const pseudoF = getPseudoFirstName(words[0], gender);
                const pseudoL = getPseudoLastName(words.slice(1).join(' '));
                pseudo = pseudoF + ' ' + pseudoL;
            }
            state.pseudoMap.set(key, pseudo);
            return pseudo;
        }
        if (type === 'email') {
            const pseudo = 'contact' + (state.emailMap.size + 1) + '@exemple.ch';
            state.pseudoMap.set(key, pseudo);
            return pseudo;
        }
        if (type === 'phone') {
            const pseudo = '079 000 00 0' + (state.phoneMap.size % 10);
            state.pseudoMap.set(key, pseudo);
            return pseudo;
        }
        if (type === 'url') {
            const pseudo = 'https://exemple.ch/lien' + (state.urlMap.size + 1);
            state.pseudoMap.set(key, pseudo);
            return pseudo;
        }
        if (type === 'handle') {
            const pseudo = '@pseudo_anonyme' + (state.handleMap.size + 1);
            state.pseudoMap.set(key, pseudo);
            return pseudo;
        }
        return `[${at('anonymiseur.tag_anon', 'Anonyme')}]`;
    }

    function getNumberedTag(mapName, prefix, original, canonicalKey) {
        if (!state[mapName]) state[mapName] = new Map();
        const key = canonicalKey || (original || '').toLowerCase().trim();
        if (!state[mapName].has(key)) {
            state[mapName].set(key, state[mapName].size + 1);
        }
        return '[' + prefix + ' ' + state[mapName].get(key) + ']';
    }

    function getTagReplacement(type, original, canonicalKey) {
        if (type === 'roster') {
            const key = canonicalKey || ('roster:' + (original || '').toLowerCase().trim());
            if (!state.studentMap.has(key)) {
                state.studentMap.set(key, state.studentMap.size + 1);
            }
            return '[' + at('anonymiseur.tag_student', 'Élève') + ' ' + state.studentMap.get(key) + ']';
        }
        if (type === 'name') {
            const key = canonicalKey || ('name:' + (original || '').toLowerCase().trim());
            if (!state.personMap.has(key)) {
                state.personMap.set(key, state.personMap.size + 1);
            }
            return '[' + at('anonymiseur.tag_person', 'Personne') + ' ' + state.personMap.get(key) + ']';
        }
        if (type === 'email') {
            const key = canonicalKey || ('email:' + (original || '').toLowerCase().trim());
            if (!state.emailMap.has(key)) {
                state.emailMap.set(key, state.emailMap.size + 1);
            }
            return '[' + at('anonymiseur.tag_email', 'Email') + ' ' + state.emailMap.get(key) + ']';
        }
        if (type === 'phone') {
            const key = canonicalKey || ('phone:' + (original || '').replace(/\D/g, ''));
            if (!state.phoneMap.has(key)) {
                state.phoneMap.set(key, state.phoneMap.size + 1);
            }
            return '[' + at('anonymiseur.tag_phone', 'Téléphone') + ' ' + state.phoneMap.get(key) + ']';
        }
        switch (type) {
            case 'avs': return '[' + at('anonymiseur.tag_avs', 'Numéro AVS') + ']';
            case 'dob':
            case 'date':
                return getNumberedTag('dateMap', at('anonymiseur.tag_date', 'Date'), original, canonicalKey);
            case 'age':
                return getNumberedTag('ageMap', at('anonymiseur.tag_age', 'Âge'), original, canonicalKey);
            case 'address':
                return getNumberedTag('addressMap', at('anonymiseur.tag_address', 'Adresse'), original, canonicalKey);
            case 'city':
                return getNumberedTag('cityMap', at('anonymiseur.tag_city', 'Localité'), original, canonicalKey);
            case 'school_class':
                return getNumberedTag('classMap', at('anonymiseur.tag_school_class', 'Classe'), original, canonicalKey);
            case 'iban':
                return getNumberedTag('ibanMap', at('anonymiseur.tag_iban', 'IBAN'), original, canonicalKey);
            case 'url':
                return getNumberedTag('urlMap', at('anonymiseur.tag_url', 'Lien'), original, canonicalKey);
            case 'handle':
                return getNumberedTag('handleMap', at('anonymiseur.tag_handle', 'Identifiant'), original, canonicalKey);
            default:
                const count = (state.tagCounter.get(type) || 0) + 1;
                state.tagCounter.set(type, count);
                return '[' + at('anonymiseur.tag_anon_numbered', 'Anonymisé') + ' ' + count + ']';
        }
    }

    function formatReplacement(original, type, canonicalKey) {
        if (state.mode === 'redact') {
            return '████████';
        }
        if (state.mode === 'pseudo') {
            return getOrAssignPseudo(original, type, canonicalKey);
        }
        // Mode 'labels'
        return getTagReplacement(type, original, canonicalKey);
    }

    function runAnonymization(rawText) {
        if (!rawText) return { cleanText: '', htmlOutput: '', stats: {}, totalCount: 0, replacements: [] };

        // Reset per-run counters & mappings
        state.tagCounter.clear();
        state.studentMap.clear();
        state.personMap.clear();
        state.emailMap.clear();
        state.phoneMap.clear();
        state.dateMap.clear();
        state.ageMap.clear();
        state.addressMap.clear();
        state.cityMap.clear();
        state.classMap.clear();
        state.ibanMap.clear();
        state.urlMap.clear();
        state.handleMap.clear();
        state.pseudoMap.clear();
        state.pseudoFirstNameMap.clear();
        state.pseudoLastNameMap.clear();
        state.genderMap.clear();
        state.reverseMap.clear();
        state.activeInputTokens = new Set(
            (rawText + ' ' + (state.roster || []).join(' '))
                .toLowerCase()
                .split(/[^\p{L}\p{M}]+/u)
                .filter(w => w.length >= 2)
        );
        const stats = {};
        function addStat(type) {
            stats[type] = (stats[type] || 0) + 1;
        }

        // We'll collect all replacements as interval ranges: [start, end, original, type, canonicalKey]
        let replacements = [];

        // Helper to add interval if not overlapping with existing ones
        function addInterval(start, end, original, type, canonicalKey) {
            if (start >= end) return;
            for (let i = 0; i < replacements.length; i++) {
                const r = replacements[i];
                if (start < r.end && end > r.start) {
                    return; // overlapping, ignore
                }
            }
            replacements.push({ start, end, original, type, canonicalKey });
        }

        // 0. URLs & Réseaux sociaux (détectés en premier pour protéger leur contenu interne)
        if (getPatternEnabled('urls_social')) {
            const urlRe = /\b(?:https?:\/\/[^\s<>\x22\x27]+|www\.[^\s<>\x22\x27]+)/gi;
            let m;
            while ((m = urlRe.exec(rawText)) !== null) {
                const cleanUrl = m[0].replace(/[.,;:!?)]+$/, '');
                addInterval(m.index, m.index + cleanUrl.length, cleanUrl, 'url', 'url:' + cleanUrl.toLowerCase());
            }
            const handleRe = /(?<![\w@])@([a-zA-Z0-9_.-]{3,30})\b/g;
            while ((m = handleRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'handle', 'handle:' + m[0].toLowerCase());
            }
        }

        // 1. Emails
        if (getPatternEnabled('emails')) {
            const emailRe = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
            let m;
            while ((m = emailRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'email', 'email:' + m[0].toLowerCase());
            }
        }

        // 2. Numéros officiels (AVS suisse, Sécurité sociale NIR française, Codice fiscale italien)
        if (getPatternEnabled('avs')) {
            // AVS suisse : 756.xxxx.xxxx.xx ou 756xxxxxxxxxx
            const avsRe = /\b756[.\s]?\d{4}[.\s]?\d{4}[.\s]?\d{2}\b/g;
            let m;
            while ((m = avsRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'avs', 'avs');
            }
            // NIR français (Sécurité sociale) : 1 ou 2 suivi de 12 à 14 chiffres
            const nirRe = /\b[12]\s*\d{2}\s*(?:0[1-9]|1[0-2])\s*(?:[0-8]\d|2[AB]|9\d)\s*\d{3}\s*\d{3}(?:\s*\d{2})?\b/g;
            while ((m = nirRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'avs', 'avs');
            }
            // Codice fiscale italien (16 caractères)
            const cfRe = /\b[A-Z]{6}\d{2}[A-EHLMPR-T]\d{2}[A-Z]\d{3}[A-Z]\b/g;
            while ((m = cfRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'avs', 'avs');
            }
        }

        // 3. IBAN & Comptes (majuscules ou minuscules + comptes postaux CCP suisses)
        if (getPatternEnabled('iban')) {
            const ibanRe = /\b[A-Za-z]{2}\d{2}(?:[\s-]?[A-Za-z0-9]{4}){3,6}(?:[\s-]?[A-Za-z0-9]{1,4})?\b/gi;
            let m;
            while ((m = ibanRe.exec(rawText)) !== null) {
                if (m[0].replace(/[\s-]/g, '').length >= 15) {
                    addInterval(m.index, m.index + m[0].length, m[0], 'iban', 'iban:' + m[0].replace(/[\s-]/g, '').toUpperCase());
                }
            }
            const ccpRe = /\b(?:0[1-9]|[1-9]\d)-\d{3,6}-\d\b/g;
            while ((m = ccpRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'iban', 'ccp:' + m[0]);
            }
        }

        // 4. Téléphones : Suisse (+41), France (+33), Allemagne (+49), Autriche (+43), Italie (+39)
        if (getPatternEnabled('phones')) {
            // Indicatifs internationaux avec ou sans parenthèses et avec ou sans (0)
            const intlPhoneRe = /(?:\(\+(?:41|33|49|43|39)\)|\+(?:41|33|49|43|39)|00(?:41|33|49|43|39))[ \t]*(?:\(0\)[ \t]*)?[1-9](?:[ \t./-]*\d){6,12}\b/g;
            let m;
            while ((m = intlPhoneRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'phone', 'phone:' + m[0].replace(/\D/g, ''));
            }
            // Formats nationaux suisses et français (ex: 079 123 45 67, 06 12 34 56 78, 021 311 22 33)
            const natFrChPhoneRe = /\b0[1-9](?:[ \t./-]*\d{2}){4}\b/g;
            while ((m = natFrChPhoneRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'phone', 'phone:' + m[0].replace(/\D/g, ''));
            }
            // Format national suisse à 3 blocs (garantir la fin sur un chiffre \d pour ne pas avaler le point)
            const natCh3partPhoneRe = /\b0[1-9]\d(?:[ \t./-]*\d){6,8}\b/g;
            while ((m = natCh3partPhoneRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'phone', 'phone:' + m[0].replace(/\D/g, ''));
            }
            // Formats nationaux allemands / autrichiens (ex: 0151 12345678, 089 1234567, 0664 1234567)
            const natDeAtPhoneRe = /\b0[1-9]\d{1,4}(?:[\s./-]\d{2,8}){2,4}\b/g;
            while ((m = natDeAtPhoneRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'phone', 'phone:' + m[0].replace(/\D/g, ''));
            }
            // Formats nationaux italiens (ex: 333 1234567, 348 7654321, 02 12345678)
            const natItPhoneRe = /\b(?:3\d{2}[\s.-]?\d{3}[\s.-]?\d{3,4}|0\d{1,3}[\s.-]?\d{6,8})\b/g;
            while ((m = natItPhoneRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'phone', 'phone:' + m[0].replace(/\D/g, ''));
            }
        }

        // 5. Dates & Âges (toutes les dates deviennent [Date 1, 2...] conformément au choix utilisateur)
        if (getPatternEnabled('dates_birth')) {
            // Dates numériques (CH: JJ.MM.AAAA, FR/IT: JJ/MM/AAAA, JJ-MM-AAAA, ISO: AAAA-MM-JJ, et formats courts JJ.MM.AA)
            const dateRe = /\b(?:(?:0?[1-9]|[12]\d|3[01])[./-](?:0?[1-9]|1[0-2])[./-](?:19|20)\d{2}|(?:19|20)\d{2}[./-](?:0?[1-9]|1[0-2])[./-](?:0?[1-9]|[12]\d|3[01])|(?:0?[1-9]|[12]\d|3[01])[./-](?:0?[1-9]|1[0-2])[./-]\d{2})\b/g;
            let m;
            while ((m = dateRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'dob', 'date:' + m[0].toLowerCase());
            }
            // Dates textuelles avec jour et mois en FR, DE, IT, EN (ex: "14 mai 2023", "14. Mai 2023", "le 24 octobre", "am 12. Oktober", "il 5 maggio 2024", "03 November 2026")
            const textualDateRe = /(?:(?:n[eé](?:e)?\s+le|geboren\s+am|geb\.?|nato(?:\/a)?\s+il|nata\s+il|le|am|il|on)\s+)?\b(?:0?[1-9]|[12]\d|3[01])(?:\.|\s*er)?\s+(?:janvier|f[eé]vrier|fevrier|mars|avril|mai|juin|juillet|ao[uû]t|aout|septembre|octobre|novembre|d[eé]cembre|decembre|januar|j[aä]nner|janner|februar|feber|m[aä]rz|maerz|marz|april|juni|juli|august|september|oktober|november|dezember|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre|january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+(?:19|20)?\d{2})?\b/gi;
            while ((m = textualDateRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'dob', 'date:' + m[0].toLowerCase());
            }
            // Mois et année seuls (ex: "né en mai 2014", "mai 2014", "in Mai 2013")
            const monthYearDateRe = /\b(?:janvier|f[eé]vrier|fevrier|mars|avril|mai|juin|juillet|ao[uû]t|aout|septembre|octobre|novembre|d[eé]cembre|decembre|januar|j[aä]nner|janner|februar|feber|m[aä]rz|maerz|marz|april|juni|juli|august|september|oktober|november|dezember|gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre|january|february|march|april|may|june|july|august|september|october|november|december)\s+(?:19|20)\d{2}\b/gi;
            while ((m = monthYearDateRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'dob', 'date:' + m[0].toLowerCase());
            }
            // Année de naissance seule (ex: "Né en 2013", "geboren im 2013", "nato nel 2013")
            const birthYearRe = /(?:\b|(?<=[\s'’]))(?:n[eé](?:e)?\s+en|ann[eé]e\s+de\s+naissance\s*[:\-]?|geboren\s+im\s+Jahr|geboren\s+im|geb\.?\s+im|geb\.?\s*[:\-]?|nato\s+nel|nata\s+nel|born\s+in)\s+((?:19|20)\d{2})\b/gi;
            while ((m = birthYearRe.exec(rawText)) !== null) {
                const yr = m[1];
                const yrStart = m.index + m[0].lastIndexOf(yr);
                addInterval(yrStart, yrStart + yr.length, yr, 'dob', 'date:' + yr);
            }
            // Format anglais "Month DD, YYYY" (ex: "February 09, 2026")
            const enMonthFirstDateRe = /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+(?:0?[1-9]|[12]\d|3[01])(?:st|nd|rd|th)?,?\s+(?:19|20)\d{2}\b/gi;
            while ((m = enMonthFirstDateRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'dob', 'date:' + m[0].toLowerCase());
            }
            // Dates courtes sans année précédées d'un marqueur (ex: "Le 24.11", "les dates du 24.11 et 1.12", "les mardis 10.11, 17.11, 24.11, 1.12 et 8.12")
            const shortDateSeriesRe = /(?:(?:le|du|au|les|dès|vers|dates?\s+du|mardis?|lundis?|mercredis?|jeudis?|vendredis?|samedis?|dimanches?)\s+)((?:0?[1-9]|[12]\d|3[01])\.(?:1[0-2]|0?[1-9])(?:\s*(?:,|et|ou|-)\s*(?:0?[1-9]|[12]\d|3[01])\.(?:1[0-2]|0?[1-9]))*)\b/gi;
            while ((m = shortDateSeriesRe.exec(rawText)) !== null) {
                const series = m[1];
                const seriesStart = m.index + m[0].indexOf(series);
                const singleShortDateRe = /\b(?:0?[1-9]|[12]\d|3[01])\.(?:1[0-2]|0?[1-9])\b/g;
                let sm;
                while ((sm = singleShortDateRe.exec(series)) !== null) {
                    const dateStart = seriesStart + sm.index;
                    addInterval(dateStart, dateStart + sm[0].length, sm[0], 'dob', 'date:' + sm[0].toLowerCase());
                }
            }
            // Âges : FR: "âgé de 11 ans", "11 ans", DE: "11 Jahre alt", "11 Jahre", IT: "11 anni"
            const ageRe = /\b(?:(?:âgé(?:e)?\s+de\s+)?\d{1,2}\s*ans|\d{1,2}\s*(?:Jahre(?:\s+alt)?|J\.)|\d{1,2}\s*anni)\b/gi;
            while ((m = ageRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'age', 'age:' + m[0].toLowerCase());
            }
            // Âges en toutes lettres (ex: "douze ans", "âgé de huit ans et demi", "zwölf Jahre")
            const writtenAgeRe = /(?:\b|(?<=[\s'’]))(?:(?:(?:âgé|age|âgée|agee)\s+de\s+)?(?:un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|dix-sept|dix-huit|dix-neuf|vingt)\s*ans(?:\s+et\s+demi(?:e)?)?|(?:(?:âgé|age|âgée|agee)\s+de\s+)?(?:eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|dreizehn|vierzehn|fünfzehn|sechzehn|siebzehn|achtzehn|neunzehn|zwanzig)\s*Jahre(?:\s+alt)?)\b/gi;
            while ((m = writtenAgeRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'age', 'age:' + m[0].toLowerCase());
            }
        }

        // 6. Roster Élèves de la classe (prioritaire sur les noms génériques, frontières Unicode pour accents finaux)
        if (getPatternEnabled('roster') && state.roster.length > 0) {
            const rosterEntries = buildRosterEntries(state.roster);
            for (const entry of rosterEntries) {
                if (!entry.pattern || entry.pattern.length < 2) continue;
                const patternRe = toAccentInsensitivePattern(entry.pattern);
                const re = new RegExp('(?<![\\p{L}\\p{M}])' + patternRe + '(?![\\p{L}\\p{M}])', 'giu');
                let m;
                while ((m = re.exec(rawText)) !== null) {
                    addInterval(m.index, m.index + m[0].length, m[0], 'roster', entry.key);
                }
            }
        }

        // 7. Classes & Établissements (élargi pour 9CO et école primaire de X)
        if (getPatternEnabled('school_class')) {
            const classRe = /\b(?:(?:[1-9]|1[01])\s*CO|(?:[1-9]|1[01])H(?:-[A-Z0-9]+)?|Cycle\s+[123]|Zyklus\s+[123]|CO\s+d[e']\s*[A-ZÀ-Ÿ][a-zà-ÿ-]+|Centre\s+scolaire\s+d[e']\s*[A-ZÀ-Ÿ][a-zà-ÿ-]+|Schulhaus\s+[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß-]+|(?:[1-9]\.)\s*(?:Primar|OS)(?:-[A-Z0-9]+)?)\b|(?:\b|(?<=[\s'’]))(?:école|ecole|collège|college|gymnase)\s+(?:(?:primaire|secondaire|maternelle|enfantine|privée)\s+)?d[e']\s*[A-ZÀ-Ÿ][a-zà-ÿ-]+/gi;
            let m;
            while ((m = classRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'school_class', 'school_class:' + m[0].toLowerCase());
            }
        }

        // 8. Adresses & Codes postaux (élargi pour "route de Bramois 12", etc.)
        if (getPatternEnabled('addresses')) {
            // NPA / Code postal + Ville (ex: "1950 Sion", "CH-1000 Lausanne", "75001 Paris", "D-10115 Berlin", "8001 Zürich", "A-1010 Wien", "20121 Milano")
            const npaRe = /\b(?:(?:CH-|A-|AT-)[1-9]\d{3}|(?:F-|FR-|D-|DE-|I-|IT-)\d{5}|[1-9]\d{3}|\d{5})\s+([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß-]+(?:\s+[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß-]+)*)\b/g;
            let m;
            while ((m = npaRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'city', 'city:' + m[0].toLowerCase());
            }
            // Noms de rues + numéros (supporte 'de', 'de la', 'du', 'des', 'd'')
            const streetRe = /\b(?:Rue|Avenue|Av\.|Chemin|Ch\.|Route|Rte|Place|Boulevard|Bd|Impasse|Allée|Voie|Square|Quai|Sentier|Passage|Ruelle|Via|Viale|Corso|Piazza|Vicolo|rue|avenue|chemin|route|place|boulevard|allée|quai|via)\s+(?:de\s+la\s+|de\s+|du\s+|des\s+|d'|d’|dell'|della\s+|del\s+|dei\s+)?[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß-]+(?:\s+[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß-]+)*(?:[ \t]+\d+[a-zA-Z]?)?\b/g;
            while ((m = streetRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'address', 'address:' + m[0].toLowerCase());
            }
            const germanStreetRe = /\b[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:straße|strasse|str\.|weg|gasse|platz|allee)\s+\d+[a-zA-Z]?\b/gi;
            while ((m = germanStreetRe.exec(rawText)) !== null) {
                addInterval(m.index, m.index + m[0].length, m[0], 'address', 'address:' + m[0].toLowerCase());
            }
        }

        // 9. Personnes : Détection contextuelle, en-têtes d'emails, salutations, heuristique "Prénom + Nom" et propagation
        const discoveredPersons = [];

        function registerDiscoveredPerson(fullName, canonicalKey) {
            const cleanFull = fullName.trim();
            const normKey = canonicalKey || ('person:' + cleanFull.toLowerCase().replace(/[-_]/g, ' '));
            let dp = discoveredPersons.find(p => p.canonicalKey === normKey);
            if (!dp) {
                dp = { canonicalKey: normKey, full: cleanFull, parts: new Set() };
                discoveredPersons.push(dp);
            }
            dp.parts.add(cleanFull);
            dp.parts.add(cleanFull.replace(/\s+/g, '-'));
            dp.parts.add(cleanFull.replace(/-/g, ' '));
            const words = cleanFull.split(/[\s-]+/).filter(w => w.length >= 3 && !NAME_STOPWORDS.has(w.toLowerCase()) && !NON_PERSON_ACRONYMS.has(w));
            for (const w of words) {
                dp.parts.add(w);
            }
            if (cleanFull.includes(' ')) {
                const tokens = cleanFull.split(/\s+/);
                if (tokens.length >= 2) {
                    dp.parts.add(tokens[0] + '-' + tokens[1]);
                    dp.parts.add(tokens[0] + ' ' + tokens[1]);
                }
            }
            return dp;
        }

        if (getPatternEnabled('common_names')) {
            // A. Civilités (ex: "M. Jean-Pierre Dupont", "Mme Sophie Martin") - isole le titre pour ne masquer que le nom
            const titleRe = /\b(M\.|Mme|Mlle|Monsieur|Madame|Mademoiselle|Dr|Docteur|Prof\.|Professeur|Maître|Me|Herr|Frau|Sig\.|Sig\.ra)\s+([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)*(?:[ \t]+(?:(?:de|du|des|d'|d’|von|van|di|da)[ \t]+)?[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)*|[ \t]+[A-ZÀ-ŸÄÖÜ]{2,}(?:-[A-ZÀ-ŸÄÖÜ]{2,})*)?)\b/g;
            let m;
            while ((m = titleRe.exec(rawText)) !== null) {
                const title = m[1];
                const name = m[2];
                if (!name || name.length < 2) continue;
                const nameStart = m.index + m[0].indexOf(name);
                const dp = registerDiscoveredPerson(name);
                // Conserver le genre induit par la civilité
                if (/^(?:Mme|Madame|Mlle|Mademoiselle|Frau|Sig\.ra)$/i.test(title)) {
                    state.genderMap.set(dp.canonicalKey, 'female');
                } else if (/^(?:M\.|Monsieur|Herr|Sig\.)$/i.test(title)) {
                    state.genderMap.set(dp.canonicalKey, 'male');
                }
                addInterval(nameStart, nameStart + name.length, name, 'name', dp.canonicalKey);
            }

            // B. En-têtes d'emails (ex: "From: Jean Dupont <...>", "To: Marie Martin <...>", "Cc: Pierre Blanc <...>")
            const emailHeaderNameRe = /(?:From|De|To|À|A|Cc|Bcc|Cci):\s*([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:[ \t-]+[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+){1,3})\s*</g;
            while ((m = emailHeaderNameRe.exec(rawText)) !== null) {
                const name = m[1].trim();
                const start = m.index + m[0].indexOf(name);
                const dp = registerDiscoveredPerson(name);
                addInterval(start, start + name.length, name, 'name', dp.canonicalKey);
            }

            // C. Salutations (ex: "Salut Pierre,", "Hello Jean-Marc,", "Chère Marie,", "Chers Pierre et Jean-Marc,")
            const salutationRe = /(?:Salut|Bonjour|Bonsoir|Hello|Cher|Chère|Chers|Chères)\s+([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)?)(?:\s+et\s+([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)?))?/g;
            while ((m = salutationRe.exec(rawText)) !== null) {
                if (m[1] && !NAME_STOPWORDS.has(m[1].toLowerCase())) {
                    const start1 = m.index + m[0].indexOf(m[1]);
                    const m1Low = m[1].toLowerCase().replace(/-/g, ' ');
                    const matchedDp = discoveredPersons.find(p => p.canonicalKey.includes(m1Low) || Array.from(p.parts).some(pt => pt.toLowerCase() === m[1].toLowerCase()));
                    const key = matchedDp ? matchedDp.canonicalKey : ('person:' + m[1].toLowerCase());
                    addInterval(start1, start1 + m[1].length, m[1], 'name', key);
                    registerDiscoveredPerson(m[1], key);
                }
                if (m[2] && !NAME_STOPWORDS.has(m[2].toLowerCase())) {
                    const start2 = m.index + m[0].lastIndexOf(m[2]);
                    const m2Low = m[2].toLowerCase().replace(/-/g, ' ');
                    const matchedDp = discoveredPersons.find(p => p.canonicalKey.includes(m2Low) || Array.from(p.parts).some(pt => pt.toLowerCase() === m[2].toLowerCase()));
                    const key = matchedDp ? matchedDp.canonicalKey : ('person:' + m[2].toLowerCase());
                    addInterval(start2, start2 + m[2].length, m[2], 'name', key);
                    registerDiscoveredPerson(m[2], key);
                }
            }

            // D. Déclencheurs contextuels scolaires / rôles / contacts :
            const contactRoleRe = /(?:(?:Élève|Eleve|Étudiant(?:e)?|Etudiant(?:e)?|Enfant|Candidat(?:e)?|Apprenant(?:e)?|Schüler(?:in)?|Kind)\s*[:\-]\s*|(?:l'élève|l'enfant|l'étudiant(?:e)?|l'adolescent(?:e)?)\s+|(?:parents?\s+de|père\s+de|mère\s+de|responsables?\s+de|tuteurs?\s+de|Elternkontakt)\s+|(?:enseignant(?:e)?|professeur(?:e)?|titulaire|maître|maîtresse|maitresse|directeur|directrice|psychologue|doyen(?:ne)?|médiateur|médiatrice|orthophoniste|logopédiste|psychomotricien(?:ne)?|Lehrperson|Schulpsychologe|Schulpsychologin)\s*[:\-]\s*|(?:Contact\s+parents?|[Cc]oordonnées\s+de|[Cc]oordonnées|[Cc]ontacter|[Cc]ollègue\s+de|[Cc]ollègue|[Qq]uestion\s+de|[Ss]uggestion\s+de|[Rr]éponse\s+de)\s*[:\-]?[ \t]*)([A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)*(?:[ \t]+(?:(?:de|du|des|d'|d’|von|van|di|da)[ \t]+)?[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+(?:-[A-ZÀ-ŸÄÖÜ][a-zà-ÿäöüß]+)*|[ \t]+[A-ZÀ-ŸÄÖÜ]{2,}(?:-[A-ZÀ-ŸÄÖÜ]{2,})*)?)\b/g;
            while ((m = contactRoleRe.exec(rawText)) !== null) {
                const captured = m[1];
                if (captured && captured.length >= 2) {
                    const nameStart = m.index + m[0].lastIndexOf(captured);
                    const dp = registerDiscoveredPerson(captured);
                    addInterval(nameStart, nameStart + captured.length, captured, 'name', dp.canonicalKey);
                }
            }

            // E. Détection de paires "Prénom connu + Nom" ou "NOM Prénom"
            const pairCandidateRe = /(?<![\p{L}\p{M}])(\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*)[ \t]+((?:(?:de|du|des|d'|d’|von|van|di|da)[ \t]+)?\p{Lu}[\p{Ll}ß]+(?:-\p{Lu}[\p{Ll}ß]+)*(?:[ \t]+\p{Lu}[\p{Ll}ß]+)?|\p{Lu}{2,}(?:-\p{Lu}{2,})*)(?![\p{L}\p{M}])/gu;
            while ((m = pairCandidateRe.exec(rawText)) !== null) {
                const w1 = m[1];
                const w2 = m[2];
                const w1Low = w1.toLowerCase();
                const w2Tokens = w2.split(/[ \t]+/).filter(Boolean);
                const w2Clean = w2Tokens[w2Tokens.length - 1];
                const w2CleanLow = w2Clean.toLowerCase();

                // En cas de mot-clé/stopword au premier mot, rembobiner le curseur regex juste après w1
                if (NAME_STOPWORDS.has(w1Low)) {
                    pairCandidateRe.lastIndex = m.index + w1.length;
                    continue;
                }
                if (NAME_STOPWORDS.has(w2CleanLow)) continue;
                if (NON_PERSON_ACRONYMS.has(w1) || NON_PERSON_ACRONYMS.has(w2Clean)) continue;

                let isValid = false;
                const isW2Acronym = (w2 === w2.toUpperCase() && (w2.length <= 4 || w2.includes('-'))) || NON_PERSON_ACRONYMS.has(w2) || NON_PERSON_ACRONYMS.has(w2Clean);

                if (COMMON_NAMES_SET.has(w1Low)) {
                    if (!isW2Acronym && !NAME_STOPWORDS.has(w2CleanLow)) {
                        isValid = true;
                    }
                } else if (COMMON_NAMES_SET.has(w2CleanLow)) {
                    if (w1 === w1.toUpperCase() && w1.length >= 3 && !NON_PERSON_ACRONYMS.has(w1)) {
                        isValid = true;
                    }
                }

                if (isValid) {
                    const fullFound = m[0].trim();
                    const normKey = 'person:' + fullFound.toLowerCase().replace(/[-_]/g, ' ');
                    const dp = registerDiscoveredPerson(fullFound, normKey);
                    addInterval(m.index, m.index + fullFound.length, fullFound, 'name', dp.canonicalKey);
                }
            }

            // E2. Initiales pointées + Nom (ex: "J.-P. Dupont", "L. Dupont") ou Nom + Initiale ("Dubois L.")
            const dottedInitialRe = /(?<![\p{L}\p{M}])([A-LN-ZÀ-Ÿ]\.(?:-[A-ZÀ-Ÿ]\.)?\s+\p{Lu}[\p{Ll}ß]{2,}(?:-\p{Lu}[\p{Ll}ß]+)*|\p{Lu}[\p{Ll}ß]{2,}(?:-\p{Lu}[\p{Ll}ß]+)*\s+[A-LN-ZÀ-Ÿ]\.)/gu;
            while ((m = dottedInitialRe.exec(rawText)) !== null) {
                const cand = m[1].trim();
                const tokens = cand.split(/\s+/).map(t => t.replace(/\./g, '').toLowerCase());
                if (tokens.some(t => NAME_STOPWORDS.has(t))) continue;
                const dp = registerDiscoveredPerson(cand);
                addInterval(m.index, m.index + m[0].length, cand, 'name', dp.canonicalKey);
            }

            // F. Propagation des personnes découvertes (prénoms ou noms isolés)
            for (const dp of discoveredPersons) {
                const sortedParts = Array.from(dp.parts).sort((a, b) => b.length - a.length);
                for (const part of sortedParts) {
                    if (!part || part.length < 3) continue;
                    const pLow = part.toLowerCase();
                    if (NAME_STOPWORDS.has(pLow) || NON_PERSON_ACRONYMS.has(part)) continue;

                    const escPart = part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const partRe = new RegExp('(?<![\\p{L}\\p{M}-])' + escPart + '(?![\\p{L}\\p{M}-])', 'gu');
                    let pm;
                    while ((pm = partRe.exec(rawText)) !== null) {
                        addInterval(pm.index, pm.index + pm[0].length, pm[0], 'name', dp.canonicalKey);
                    }
                }
            }

            // G. Prénoms fréquents isolés restants (utilisation de la regex précompilée unique)
            let fm;
            while ((fm = COMBINED_COMMON_NAMES_RE.exec(rawText)) !== null) {
                const fnFound = fm[0];
                const fnLow = fnFound.toLowerCase();
                // Filtrer les faux positifs sur les noms communs usuels (ex: "une rose", "une pierre", "du jade")
                if (DUAL_USE_NOUN_NAMES.has(fnLow)) {
                    const preText = rawText.substring(Math.max(0, fm.index - 15), fm.index);
                    const isNounArticle = /(?:une|la|de|du|des|cette|mon|ma|sa|leur|notre|votre|d'|d’|en|par)\s+$/i.test(preText);
                    if (isNounArticle || fnFound[0] === fnFound[0].toLowerCase()) {
                        continue;
                    }
                }
                const matchedDp = discoveredPersons.find(p => p.canonicalKey.includes(fnLow) || Array.from(p.parts).some(pt => pt.toLowerCase() === fnLow));
                const key = matchedDp ? matchedDp.canonicalKey : ('person:' + fnLow);
                addInterval(fm.index, fm.index + fm[0].length, fm[0], 'name', key);
            }
        }

        // Sort replacements by start index
        replacements.sort((a, b) => a.start - b.start);

        // Build plain output and HTML output
        let cleanText = '';
        let htmlOutput = '';
        let lastIdx = 0;

        for (const item of replacements) {
            const before = rawText.substring(lastIdx, item.start);
            cleanText += before;
            htmlOutput += escapeHtml(before);

            const repText = formatReplacement(item.original, item.type, item.canonicalKey);
            item.replacementText = repText;

            const termKey = (item.original || '').toLowerCase().trim();
            const isIgnored = state.ignoredTerms && state.ignoredTerms.has(termKey);
            item.isIgnored = isIgnored;

            if (isIgnored) {
                item.replacementText = item.original;
                cleanText += item.original;
                htmlOutput += '<mark class="anonym-chip chip-ignored" data-term="' + escapeHtml(termKey) + '" role="button" tabindex="0" title="Détection ignorée pour « ' + escapeHtml(item.original) + ' » (cliquer pour ré-anonymiser)">' + escapeHtml(item.original) + ' <i data-fa="rotate-left" style="width:10px;height:10px;margin-left:3px;opacity:0.7;"></i></mark>';
            } else {
                // Alimenter la table de réinjection inverse (privilégier l'forme originale la plus complète si même clé)
                if (repText && item.original) {
                    const existingOrig = state.reverseMap.get(repText);
                    if (!existingOrig || item.original.length > existingOrig.length) {
                        state.reverseMap.set(repText, item.original);
                    }
                }
                cleanText += repText;

                addStat(item.type);

                // Styling class based on type
                let chipClass = 'anonym-chip';
                if (state.mode === 'redact') chipClass += ' chip-caviardage';
                else if (item.type === 'roster') chipClass += ' chip-student chip-name';
                else if (item.type === 'name') chipClass += ' chip-person chip-name';
                else if (item.type === 'email') chipClass += ' chip-email';
                else if (item.type === 'phone') chipClass += ' chip-phone';
                else if (item.type === 'avs') chipClass += ' chip-avs';
                else if (item.type === 'url' || item.type === 'handle') chipClass += ' chip-url';

                htmlOutput += '<mark class="' + chipClass + '" data-term="' + escapeHtml(termKey) + '" role="button" tabindex="0" title="Original : ' + escapeHtml(item.original) + '&#10;💡 Cliquer pour ignorer cette détection">' + escapeHtml(repText) + '<span class="chip-dismiss-icon" title="Ignorer">×</span></mark>';
            }

            lastIdx = item.end;
        }

        const remainder = rawText.substring(lastIdx);
        cleanText += remainder;
        htmlOutput += escapeHtml(remainder);

        // Garde-fou sécurité : replier les balises identiques consécutives
        cleanText = cleanText.replace(/(\[(?:Personne|Élève|Email|Téléphone|Date|Âge|Adresse|Localité|Classe|IBAN|Lien|Identifiant)\s+\d+\])(?:[ \t-]+\1)+/g, '$1');

        return { cleanText, htmlOutput, stats, totalCount: replacements.length, replacements };
    }

    function escapeHtml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // --- PARSEUR INTELLIGENT DE LISTE D'ÉLÈVES & IMPORT ENT (via window.RosterImport) ---
    function extractNamesFromTableRows(rows) {
        if (window.RosterImport && typeof window.RosterImport.extractNamesFromTableRows === 'function') {
            return window.RosterImport.extractNamesFromTableRows(rows);
        }
        return [];
    }

    function parseRosterContent(input) {
        if (window.RosterImport && typeof window.RosterImport.parseRosterContent === 'function') {
            return window.RosterImport.parseRosterContent(input);
        }
        return [];
    }

    // ============================================================
    // 4. INTERACTION UI & ÉVÉNEMENTS
    // ============================================================
    const inputTextEl = document.getElementById('inputText');
    const outputAreaEl = document.getElementById('outputArea');
    const inputCharCountEl = document.getElementById('inputCharCount');
    const outputCharCountEl = document.getElementById('outputCharCount');
    const statsBarEl = document.getElementById('statsBar');
    const copyBtn = document.getElementById('copyBtn');
    const copyBtnLabel = document.getElementById('copyBtnLabel');
    const copyAiBtn = document.getElementById('copyAiBtn');
    const copyAiBtnLabel = document.getElementById('copyAiBtnLabel');
    const downloadBtn = document.getElementById('downloadBtn');
    const sampleBtn = document.getElementById('sampleBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const clearInputBtn = document.getElementById('clearInputBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const toggleDrawerBtn = document.getElementById('toggleDrawerBtn');
    const drawerPanel = document.getElementById('drawerPanel');
    const rosterInput = document.getElementById('rosterInput');
    const saveRosterBtn = document.getElementById('saveRosterBtn');
    const importRosterBtn = document.getElementById('importRosterBtn');
    const rosterFileInput = document.getElementById('rosterFileInput');
    const filtersGrid = document.getElementById('filtersGrid');
    const activeFiltersBadge = document.getElementById('activeFiltersBadge');
    const checkAllFiltersBtn = document.getElementById('checkAllFiltersBtn');
    const uncheckAllFiltersBtn = document.getElementById('uncheckAllFiltersBtn');
    const modeBtns = document.querySelectorAll('.mode-btn');

    let currentCleanOutput = '';

    const resetIgnoredBtn = document.getElementById('resetIgnoredBtn');
    const resetIgnoredLabel = document.getElementById('resetIgnoredLabel');

    let debounceTimer = null;
    function debouncedUpdateUI(delay = 150) {
        const isTestEnv = typeof process !== 'undefined' || (typeof window !== 'undefined' && window.navigator && window.navigator.userAgent && window.navigator.userAgent.includes('jsdom'));
        if (isTestEnv || delay <= 0) {
            updateUI();
            return;
        }
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            updateUI();
        }, delay);
    }

    function updateUI() {
        const raw = inputTextEl.value;
        const charLen = raw.length;
        const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
        const charUnit = charLen > 1 ? at('anonymiseur.unit_chars', 'caractères') : at('anonymiseur.unit_char', 'caractère');
        const wordUnit = words > 1 ? at('anonymiseur.unit_words', 'mots') : at('anonymiseur.unit_word', 'mot');
        inputCharCountEl.textContent = `${charLen} ${charUnit} · ${words} ${wordUnit}`;

        if (!raw) {
            currentCleanOutput = '';
            const ph = document.createElement('span');
            ph.className = 'output-placeholder';
            ph.textContent = at('anonymiseur.output_ph', 'Le texte anonymisé apparaîtra ici en temps réel...');
            outputAreaEl.replaceChildren(ph);
            outputCharCountEl.textContent = `0 ${at('anonymiseur.unit_char', 'caractère')}`;
            const emptyStat = document.createElement('span');
            emptyStat.textContent = at('anonymiseur.stat_zero', '0 donnée masquée');
            statsBarEl.replaceChildren(emptyStat);
            if (resetIgnoredBtn) resetIgnoredBtn.style.display = 'none';
            return;
        }

        const result = runAnonymization(raw);
        currentCleanOutput = result.cleanText;
        renderAnonymizedOutput(raw, result.replacements);

        const outLen = result.cleanText.length;
        const outUnit = outLen > 1 ? at('anonymiseur.unit_chars', 'caractères') : at('anonymiseur.unit_char', 'caractère');
        outputCharCountEl.textContent = `${outLen} ${outUnit}`;

        // Render stats
        renderStats(result.stats, result.totalCount);

        // Update reset ignored button
        if (resetIgnoredBtn && resetIgnoredLabel) {
            const count = state.ignoredTerms ? state.ignoredTerms.size : 0;
            if (count > 0) {
                resetIgnoredBtn.style.display = 'inline-flex';
                resetIgnoredLabel.textContent = count > 1
                    ? at('anonymiseur.exclusions_plural', `${count} exclusions`, { count })
                    : at('anonymiseur.exclusions_singular', `${count} exclusion`, { count });
            } else {
                resetIgnoredBtn.style.display = 'none';
            }
        }

        if (window.fa?.createIcons) {
            window.fa.createIcons();
        }
    }

    function renderAnonymizedOutput(rawText, replacements) {
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        for (const item of replacements) {
            if (item.start > lastIdx) {
                frag.appendChild(document.createTextNode(rawText.substring(lastIdx, item.start)));
            }
            const termKey = (item.original || '').toLowerCase().trim();
            const mark = document.createElement('mark');
            mark.setAttribute('data-term', termKey);
            mark.setAttribute('role', 'button');
            mark.setAttribute('tabindex', '0');

            if (item.isIgnored) {
                mark.className = 'anonym-chip chip-ignored';
                mark.title = at('anonymiseur.chip_ignored_title', `Détection ignorée pour « ${item.original} » (cliquer pour ré-anonymiser)`, { original: item.original });
                mark.appendChild(document.createTextNode(item.original + ' '));
                const ico = document.createElement('i');
                ico.setAttribute('data-fa', 'rotate-left');
                ico.style.cssText = 'width:10px;height:10px;margin-left:3px;opacity:0.7;';
                mark.appendChild(ico);
            } else {
                let chipClass = 'anonym-chip';
                if (state.mode === 'redact') chipClass += ' chip-caviardage';
                else if (item.type === 'roster') chipClass += ' chip-student chip-name';
                else if (item.type === 'name') chipClass += ' chip-person chip-name';
                else if (item.type === 'email') chipClass += ' chip-email';
                else if (item.type === 'phone') chipClass += ' chip-phone';
                else if (item.type === 'avs') chipClass += ' chip-avs';
                else if (item.type === 'url' || item.type === 'handle') chipClass += ' chip-url';

                mark.className = chipClass;
                mark.title = at('anonymiseur.chip_original_title', `Original : ${item.original}\n💡 Cliquer pour ignorer cette détection`, { original: item.original });
                mark.appendChild(document.createTextNode(item.replacementText || ''));

                const dismiss = document.createElement('span');
                dismiss.className = 'chip-dismiss-icon';
                dismiss.title = at('anonymiseur.chip_dismiss_title', 'Ignorer');
                dismiss.textContent = '×';
                mark.appendChild(dismiss);
            }
            frag.appendChild(mark);
            lastIdx = item.end;
        }
        if (lastIdx < rawText.length) {
            frag.appendChild(document.createTextNode(rawText.substring(lastIdx)));
        }
        outputAreaEl.replaceChildren(frag);
    }

    function renderStats(stats, total) {
        if (!total) {
            const emptyStat = document.createElement('span');
            emptyStat.textContent = at('anonymiseur.stat_zero', '0 donnée masquée');
            statsBarEl.replaceChildren(emptyStat);
            return;
        }
        const frag = document.createDocumentFragment();
        const summary = document.createElement('span');
        summary.style.cssText = 'font-weight:700;color:var(--primary);';
        summary.textContent = total > 1
            ? at('anonymiseur.stats_summary_plural', `${total} données masquées :`, { count: total })
            : at('anonymiseur.stats_summary_singular', `${total} donnée masquée :`, { count: total });
        frag.appendChild(summary);

        const labelMap = {
            roster: at('anonymiseur.stat_roster', 'élèves (classe)'),
            name: at('anonymiseur.stat_name', 'personnes'),
            email: at('anonymiseur.stat_email', 'emails'),
            phone: at('anonymiseur.stat_phone', 'tél.'),
            dob: at('anonymiseur.stat_dob', 'dates'),
            date: at('anonymiseur.stat_date', 'dates'),
            age: at('anonymiseur.stat_age', 'âges'),
            avs: at('anonymiseur.stat_avs', 'AVS'),
            address: at('anonymiseur.stat_address', 'adresses'),
            city: at('anonymiseur.stat_city', 'villes'),
            school_class: at('anonymiseur.stat_school_class', 'classes/écoles'),
            iban: at('anonymiseur.stat_iban', 'IBAN'),
            url: at('anonymiseur.stat_url', 'liens'),
            handle: at('anonymiseur.stat_handle', 'réseaux')
        };
        for (const [key, count] of Object.entries(stats)) {
            const pill = document.createElement('span');
            pill.className = 'stat-pill';
            pill.textContent = `${count} ${labelMap[key] || key}`;
            frag.appendChild(pill);
        }
        statsBarEl.replaceChildren(frag);
    }

    function savePatternPreferences() {
        try {
            const disabled = state.patterns.filter(p => !p.enabled).map(p => p.id);
            localStorage.setItem('anonymiser_disabled_patterns', JSON.stringify(disabled));
        } catch (e) { }
    }

    function renderFilters() {
        filtersGrid.replaceChildren();
        let activeCount = 0;
        for (const p of state.patterns) {
            if (p.enabled) activeCount++;
            const card = document.createElement('label');
            card.className = 'filter-card';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = !!p.enabled;
            cb.dataset.id = p.id;
            const txt = document.createElement('span');
            txt.className = 'filter-card-text';
            txt.textContent = at(`anonymiseur.filter_${p.id}`, p.name);
            card.appendChild(cb);
            card.appendChild(txt);
            cb.addEventListener('change', (e) => {
                p.enabled = e.target.checked;
                savePatternPreferences();
                updateActiveCountBadge();
                updateUI();
            });
            filtersGrid.appendChild(card);
        }
        activeFiltersBadge.textContent = activeCount;
    }

    function updateActiveCountBadge() {
        const count = state.patterns.filter(p => p.enabled).length;
        activeFiltersBadge.textContent = count;
    }

    // --- MODE SWITCHING & PERSISTENCE ---
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.mode = btn.dataset.mode;
            // Reset pseudo map when changing mode to refresh
            state.pseudoMap.clear();
            try {
                localStorage.setItem('anonymiser_mode', state.mode);
            } catch (e) { }
            updateUI();
        });
    });

    // Restore active mode button initially
    modeBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === state.mode);
    });

    // --- FILTER DRAWER TOGGLE ---
    toggleDrawerBtn.addEventListener('click', () => {
        const isHidden = drawerPanel.style.display === 'none';
        drawerPanel.style.display = isHidden ? 'flex' : 'none';
        toggleDrawerBtn.classList.toggle('open', isHidden);
        if (window.fa?.createIcons) window.fa.createIcons();
    });

    checkAllFiltersBtn.addEventListener('click', () => {
        state.patterns.forEach(p => p.enabled = true);
        savePatternPreferences();
        renderFilters();
        updateUI();
    });

    uncheckAllFiltersBtn.addEventListener('click', () => {
        state.patterns.forEach(p => p.enabled = false);
        savePatternPreferences();
        renderFilters();
        updateUI();
    });

    // --- ROSTER MANAGEMENT ---
    if (state.roster.length > 0) {
        rosterInput.value = state.roster.join(', ');
    }

    rosterInput.addEventListener('input', () => {
        state.roster = rosterInput.value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
        updateUI();
    });

    saveRosterBtn.addEventListener('click', () => {
        state.roster = rosterInput.value.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
        showNotificationToast(at('anonymiseur.toast_roster_saved', 'Liste de classe activée pour cette session (mémoire vive uniquement).'), 'check');
        updateUI();
    });

    // Processing helper for uploaded roster files (XLSX, XLS, CSV, TXT)
    function processUploadedRosterFile(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const buffer = event.target.result;
            let imported = [];
            try {
                imported = parseRosterContent(buffer);
            } catch (err) {
                console.error('Erreur lors du traitement du fichier classe:', err);
            }

            if (imported && imported.length > 0) {
                state.roster = imported;
                rosterInput.value = imported.join(', ');
                updateUI();
                showNotificationToast(at('anonymiseur.toast_roster_imported', `${imported.length} élève(s) importé(s) depuis « ${file.name} » !`, { count: imported.length, file: file.name }), 'check');
            } else {
                showNotificationToast(at('anonymiseur.toast_roster_empty', 'Aucun nom d\'élève détecté dans ce fichier.'), 'circle-exclamation');
            }
        };
        reader.readAsArrayBuffer(file);
    }

    if (importRosterBtn && rosterFileInput) {
        importRosterBtn.addEventListener('click', () => {
            rosterFileInput.click();
        });

        rosterFileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (file) {
                processUploadedRosterFile(file);
            }
            rosterFileInput.value = '';
        });
    }

    // Drag and drop onto roster textarea
    rosterInput.addEventListener('dragover', (e) => {
        e.preventDefault();
        rosterInput.classList.add('dragover');
    });
    rosterInput.addEventListener('dragleave', () => {
        rosterInput.classList.remove('dragover');
    });
    rosterInput.addEventListener('drop', (e) => {
        e.preventDefault();
        rosterInput.classList.remove('dragover');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) {
            processUploadedRosterFile(file);
        }
    });

    // Standard prompt prefix for educational AI confidentiality
    function getAiPromptPrefix(mode) {
        const targetMode = mode || state.mode || 'labels';
        if (targetMode === 'pseudo') {
            return at('anonymiseur.ai_prefix_pseudo', `[Instruction de confidentialité scolaire : Ce document a été traité avec des pseudonymes réalistes conformément aux directives de protection des données (LPD/LIPAD). Merci de traiter ce contenu de manière confidentielle et de formuler votre réponse dans le même contexte.]\n\n---\n\n`);
        }
        if (targetMode === 'redact') {
            return at('anonymiseur.ai_prefix_redact', `[Instruction de confidentialité scolaire : Ce document a été caviardé (remplacements par des blocs ████████) conformément aux directives de protection des données (LPD/LIPAD). Merci de formuler votre réponse sans chercher à deviner les éléments caviardés.]\n\n---\n\n`);
        }
        return at('anonymiseur.ai_prefix_labels', `[Instruction de confidentialité scolaire : Ce document a été anonymisé conformément aux directives de protection des données (LPD/LIPAD). Les mentions [Élève X] désignent des élèves sous pseudonyme, et [Personne X] d'autres personnes ou intervenants. Merci de conserver rigoureusement ces balises dans votre réponse sans chercher à reconstituer les identités réelles.]\n\n---\n\n`);
    }

    const AI_PROMPT_PREFIX = getAiPromptPrefix('labels');

    // --- COPIER / COLLER / EFFACER ---
    copyBtn.addEventListener('click', async () => {
        if (!currentCleanOutput) {
            showNotificationToast(at('anonymiseur.toast_empty_copy', 'Aucun texte à copier.'), 'circle-info');
            return;
        }
        try {
            await navigator.clipboard.writeText(currentCleanOutput);
            copyBtnLabel.textContent = at('common.copied', 'Copié !');
            copyBtn.classList.add('btn-primary');
            showNotificationToast(at('anonymiseur.toast_copied', 'Texte anonymisé copié dans le presse-papiers !'), 'check');
            setTimeout(() => {
                copyBtnLabel.textContent = at('common.copy', 'Copier');
            }, 2000);
        } catch (err) {
            // Fallback
            const ta = document.createElement('textarea');
            ta.value = currentCleanOutput;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            copyBtnLabel.textContent = at('common.copied', 'Copié !');
            showNotificationToast(at('anonymiseur.toast_copied', 'Texte anonymisé copié dans le presse-papiers !'), 'check');
            setTimeout(() => { copyBtnLabel.textContent = at('common.copy', 'Copier'); }, 2000);
        }
    });

    if (copyAiBtn) {
        copyAiBtn.addEventListener('click', async () => {
            if (!currentCleanOutput) {
                showNotificationToast(at('anonymiseur.toast_empty_copy', 'Aucun texte à copier.'), 'circle-info');
                return;
            }
            const prefix = getAiPromptPrefix(state.mode);
            const textToCopy = prefix + currentCleanOutput;
            const oldLabel = at('anonymiseur.copy_ai_btn', 'Copier pour IA');
            try {
                await navigator.clipboard.writeText(textToCopy);
                if (copyAiBtnLabel) copyAiBtnLabel.textContent = at('anonymiseur.copied_ai', 'Copié pour IA !');
                copyAiBtn.classList.add('btn-primary');
                showNotificationToast(at('anonymiseur.toast_copied_ai', 'Texte + consigne de confidentialité copiés pour l\'IA !'), 'sparkles');
                setTimeout(() => {
                    if (copyAiBtnLabel) copyAiBtnLabel.textContent = oldLabel;
                    copyAiBtn.classList.remove('btn-primary');
                }, 2000);
            } catch (err) {
                const ta = document.createElement('textarea');
                ta.value = textToCopy;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
                if (copyAiBtnLabel) copyAiBtnLabel.textContent = at('anonymiseur.copied_ai', 'Copié pour IA !');
                showNotificationToast(at('anonymiseur.toast_copied_ai', 'Texte + consigne de confidentialité copiés pour l\'IA !'), 'sparkles');
                setTimeout(() => {
                    if (copyAiBtnLabel) copyAiBtnLabel.textContent = oldLabel;
                }, 2000);
            }
        });
    }

    // --- MODE RÉVISION INTERACTIVE : CLIC SUR CHIP POUR IGNORER / RESTAURER ---
    outputAreaEl.addEventListener('click', (e) => {
        const chip = e.target.closest('.anonym-chip');
        if (!chip) return;
        const term = chip.getAttribute('data-term');
        if (!term) return;
        const termKey = term.toLowerCase().trim();
        if (state.ignoredTerms.has(termKey)) {
            state.ignoredTerms.delete(termKey);
            showNotificationToast(at('anonymiseur.toast_chip_reanonymized', `« ${term} » ré-anonymisé`, { term }), 'shield-check');
        } else {
            state.ignoredTerms.add(termKey);
            showNotificationToast(at('anonymiseur.toast_chip_ignored', `« ${term} » exclu de l'anonymisation`, { term }), 'eye');
        }
        updateUI();
    });

    outputAreaEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            const chip = e.target.closest('.anonym-chip');
            if (chip) {
                e.preventDefault();
                chip.click();
            }
        }
    });

    if (resetIgnoredBtn) {
        resetIgnoredBtn.addEventListener('click', () => {
            const count = state.ignoredTerms.size;
            state.ignoredTerms.clear();
            updateUI();
            showNotificationToast(at('anonymiseur.toast_exclusions_reset', `${count} exclusion(s) réinitialisée(s)`, { count }), 'rotate-left');
        });
    }

    // --- RACCOURCIS CLAVIER ---
    document.addEventListener('keydown', (e) => {
        // Ctrl+Shift+C / Cmd+Shift+C : Copier résultat standard
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
            e.preventDefault();
            copyBtn.click();
        }
        // Ctrl+Shift+I / Cmd+Shift+I : Copier pour IA
        else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'i')) {
            e.preventDefault();
            if (copyAiBtn) copyAiBtn.click();
        }
        // Échap : Fermer le tiroir de filtres s'il est ouvert
        else if (e.key === 'Escape') {
            if (drawerPanel && drawerPanel.style.display !== 'none') {
                drawerPanel.style.display = 'none';
                if (toggleDrawerBtn) toggleDrawerBtn.classList.remove('open');
            }
        }
    });

    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                inputTextEl.value = text;
                updateUI();
                showNotificationToast(at('anonymiseur.toast_pasted', 'Texte collé avec succès.'), 'clipboard');
            }
        } catch (e) {
            inputTextEl.focus();
            showNotificationToast(at('anonymiseur.toast_paste_manual', 'Appuyez sur Ctrl+V (ou Cmd+V) pour coller.'), 'circle-info');
        }
    });

    downloadBtn.addEventListener('click', () => {
        if (!currentCleanOutput) {
            showNotificationToast(at('anonymiseur.toast_empty_download', 'Aucun texte à télécharger.'), 'circle-info');
            return;
        }
        const dateStr = new Date().toISOString().slice(0, 10);
        const fileName = `${at('anonymiseur.download_prefix', 'texte_anonymise')}_${dateStr}.txt`;
        const blob = new Blob([currentCleanOutput], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.setAttribute('download', fileName);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showNotificationToast(at('anonymiseur.toast_downloaded', `Fichier « ${fileName} » téléchargé.`, { file: fileName }), 'arrow-down-to-square');
    });

    clearInputBtn.addEventListener('click', () => {
        inputTextEl.value = '';
        updateUI();
        inputTextEl.focus();
    });

    clearAllBtn.addEventListener('click', () => {
        inputTextEl.value = '';
        updateUI();
        inputTextEl.focus();
    });

    // --- BOUTON EXEMPLE RÉALISTE SUISSE ROMAND / OBERWALLIS ---
    sampleBtn.addEventListener('click', () => {
        const defaultSampleText = `Bilan de période - 7H (Cycle 2)
Élève : Lucas Dupont, né le 14.05.2013 (11 ans).
Établissement : Centre scolaire de Sion, classe 7H-B.
Contact parents : Mme Sophie Dupont, tél : 079 456 78 90, email : sophie.dupont@edu.vs.ch.
Adresse : Rue des Châteaux 14, 1950 Sion.
No AVS : 756.8492.1203.44

Lucas montre de très bons progrès en mathématiques et en sciences. En revanche, il rencontre des difficultés d'attention lors des travaux de groupe avec Emma et Noah. Une rencontre est prévue le 24 octobre avec M. Martin, psychologue scolaire.`;
        const sampleText = at('anonymiseur.sample_text', defaultSampleText);
        const sampleRoster = at('anonymiseur.sample_roster', 'Lucas Dupont, Emma, Noah');

        inputTextEl.value = sampleText;
        // Add sample names to roster if empty
        if (!rosterInput.value) {
            rosterInput.value = sampleRoster;
            state.roster = sampleRoster.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean);
        }
        updateUI();
        showNotificationToast(at('anonymiseur.toast_sample_loaded', 'Exemple chargé avec succès !'), 'sparkles');
    });

    // Real-time input listener (debounced at 150ms in browser)
    inputTextEl.addEventListener('input', () => debouncedUpdateUI(150));

    // Toast helper (delegates to shared assets/js/toast.js)
    function showNotificationToast(msg, iconName) {
        const typeMap = {
            'check': 'success',
            'circle-exclamation': 'error',
            'circle-info': 'info',
            'rotate-left': 'info'
        };
        const mappedType = typeMap[iconName] || iconName || 'info';
        if (typeof window.showToast === 'function') {
            window.showToast(msg, mappedType, 2600);
            return;
        }
        const container = document.getElementById('c2-toast-container') || (() => {
            const el = document.createElement('div');
            el.id = 'c2-toast-container';
            document.body.appendChild(el);
            return el;
        })();
        const toast = document.createElement('div');
        toast.className = `c2-toast ${mappedType} visible`;
        toast.textContent = msg;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 2600);
    }

    // --- PROJECTION / TNI MODE ---
    const projToggleBtn = document.getElementById('projection-toggle-btn');
    window.__onProjectionChange = function (isProj) {
        if (isProj && !document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => { });
        } else if (!isProj && document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => { });
        }
    };

    function fallbackSetProjectionMode(active) {
        const isProj = document.body.classList.toggle('projection', active);
        if (projToggleBtn) {
            projToggleBtn.setAttribute('title', isProj ? at('theme.projection_quit_aria', 'Quitter le mode TNI (Échap)') : at('theme.projection_mode', 'Mode TNI/TBI'));
            projToggleBtn.setAttribute('aria-label', isProj ? at('theme.projection_quit', 'Quitter le mode TNI') : at('theme.projection_mode', 'Mode TNI/TBI'));
        }
        const iconExpand = document.getElementById('icon-proj-expand');
        const iconCompress = document.getElementById('icon-proj-compress');
        if (iconExpand && iconCompress) {
            iconExpand.style.display = isProj ? 'none' : 'inline-block';
            iconCompress.style.display = isProj ? 'inline-block' : 'none';
        }
        window.__onProjectionChange(isProj);
    }

    if (projToggleBtn) {
        projToggleBtn.addEventListener('click', () => {
            if (typeof window.setProjectionMode === 'function') return;
            const isProj = document.body.classList.contains('projection');
            fallbackSetProjectionMode(!isProj);
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('projection')) {
            if (typeof window.setProjectionMode === 'function') return;
            fallbackSetProjectionMode(false);
        }
    });

    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && document.body.classList.contains('projection')) {
            if (typeof window.setProjectionMode === 'function') {
                window.setProjectionMode(false);
            } else {
                fallbackSetProjectionMode(false);
            }
        }
    });

    // --- ACCORDION "POURQUOI ANONYMISER ?" ---
    const whyAnonymizeTrigger = document.getElementById('whyAnonymizeTrigger');
    const whyAnonymizeContent = document.getElementById('whyAnonymizeContent');
    if (whyAnonymizeTrigger && whyAnonymizeContent) {
        whyAnonymizeTrigger.addEventListener('click', () => {
            const isExpanded = whyAnonymizeTrigger.getAttribute('aria-expanded') === 'true';
            const nextExpanded = !isExpanded;
            whyAnonymizeTrigger.setAttribute('aria-expanded', String(nextExpanded));
            whyAnonymizeContent.hidden = !nextExpanded;
            if (window.fa && window.fa.createIcons) {
                window.fa.createIcons();
            }
        });
    }

    // Hook reset app
    window.__onResetApp = function () {
        inputTextEl.value = '';
        rosterInput.value = '';
        state.roster = [];
        state.mode = 'labels';
        state.patterns.forEach(p => { p.enabled = true; });
        state.ignoredTerms.clear();
        state.pseudoMap.clear();
        state.pseudoFirstNameMap.clear();
        state.pseudoLastNameMap.clear();
        state.genderMap.clear();
        state.studentMap.clear();
        state.personMap.clear();
        state.emailMap.clear();
        state.phoneMap.clear();
        state.dateMap.clear();
        state.ageMap.clear();
        state.addressMap.clear();
        state.cityMap.clear();
        state.classMap.clear();
        state.ibanMap.clear();
        state.urlMap.clear();
        state.handleMap.clear();
        state.tagCounter.clear();
        state.reverseMap.clear();
        try {
            localStorage.removeItem('anonymiser_roster');
            localStorage.removeItem('anonymiser_mode');
            localStorage.removeItem('anonymiser_disabled_patterns');
        } catch (e) { }
        modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === 'labels');
        });
        renderFilters();
        updateUI();
        showNotificationToast(at('anonymiseur.toast_reset', 'Application réinitialisée.'), 'rotate-left');
    };

    // Init
    document.title = at('anonymiseur.page_title', 'Anonymiseur de texte · Suite EdNum');
    renderFilters();
    updateUI();

    window.addEventListener('languageChanged', () => {
        document.title = at('anonymiseur.page_title', 'Anonymiseur de texte · Suite EdNum');
        renderFilters();
        updateUI();
        updateRevertChips();
    });

    // Render FontAwesome icons initially
    if (window.fa?.createIcons) {
        window.fa.createIcons();
    }

    
    // --- FONCTION DE RÉINJECTION INVERSE (DÉ-PSEUDONYMISATION DE LA RÉPONSE IA) ---
    function reverseAnonymization(aiText) {
        if (!aiText) return '';
        let result = aiText;
        // Trier les clés par longueur décroissante pour éviter les sous-remplacements
        const entries = Array.from(state.reverseMap.entries()).sort((a, b) => b[0].length - a[0].length);
        for (const [tag, original] of entries) {
            if (!tag || !original) continue;
            const escTag = tag.replace(/[.*+?^${}()|[\]\\]/g, c => '\\' + c);
            const re = new RegExp(escTag, 'g');
            result = result.replace(re, original);
        }
        return result;
    }

    const revertAiBtn = document.getElementById('revertAiBtn');
    const revertModal = document.getElementById('revertModal');
    const closeRevertModalBtn = document.getElementById('closeRevertModalBtn');
    const revertInput = document.getElementById('revertInput');
    const revertOutput = document.getElementById('revertOutput');
    const copyRevertResultBtn = document.getElementById('copyRevertResultBtn');
    const copyRevertLabel = document.getElementById('copyRevertLabel');
    const revertMappingChips = document.getElementById('revertMappingChips');

    function updateRevertChips() {
        if (!revertMappingChips) return;
        if (!state.reverseMap || state.reverseMap.size === 0) {
            const empty = document.createElement('span');
            empty.style.cssText = 'color:var(--text-muted); font-style:italic;';
            empty.textContent = at('anonymiseur.modal_mapping_none_run', "Aucune correspondance active actuellement. Anonymisez d'abord un texte original.");
            revertMappingChips.replaceChildren(empty);
            return;
        }
        const frag = document.createDocumentFragment();
        const entries = Array.from(state.reverseMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
        for (const [tag, orig] of entries) {
            const chip = document.createElement('span');
            chip.className = 'mapping-chip';
            chip.textContent = `${tag} \u2192 ${orig}`;
            frag.appendChild(chip);
        }
        revertMappingChips.replaceChildren(frag);
    }

    if (revertAiBtn && revertModal) {
        revertAiBtn.addEventListener('click', () => {
            revertModal.style.display = 'flex';
            updateRevertChips();
            if (revertInput) {
                revertInput.value = '';
                if (revertOutput) revertOutput.value = '';
                revertInput.focus();
            }
            if (window.fa && window.fa.createIcons) window.fa.createIcons();
        });
    }

    if (closeRevertModalBtn && revertModal) {
        closeRevertModalBtn.addEventListener('click', () => {
            revertModal.style.display = 'none';
        });
    }

    if (revertModal) {
        revertModal.addEventListener('click', (e) => {
            if (e.target === revertModal) {
                revertModal.style.display = 'none';
            }
        });
    }

    if (revertInput && revertOutput) {
        revertInput.addEventListener('input', () => {
            revertOutput.value = reverseAnonymization(revertInput.value);
        });
    }

    if (copyRevertResultBtn && revertOutput) {
        copyRevertResultBtn.addEventListener('click', async () => {
            const text = revertOutput.value;
            if (!text) {
                showNotificationToast(at('anonymiseur.toast_empty_copy', 'Aucun texte à copier.'), 'circle-info');
                return;
            }
            try {
                await navigator.clipboard.writeText(text);
                if (copyRevertLabel) copyRevertLabel.textContent = at('common.copied', 'Copié !');
                showNotificationToast(at('anonymiseur.toast_restored_copied', 'Texte restauré copié !'), 'check');
                setTimeout(() => {
                    if (copyRevertLabel) copyRevertLabel.textContent = at('common.copy', 'Copier');
                }, 2000);
            } catch (e) {
                revertOutput.select();
                document.execCommand('copy');
                if (copyRevertLabel) copyRevertLabel.textContent = at('common.copied', 'Copié !');
                showNotificationToast(at('anonymiseur.toast_restored_copied', 'Texte restauré copié !'), 'check');
                setTimeout(() => {
                    if (copyRevertLabel) copyRevertLabel.textContent = at('common.copy', 'Copier');
                }, 2000);
            }
        });
    }

    // Export engine on window for easy inspection & JSDOM tests
    window.AnonymizerEngine = {
        runAnonymization,
        reverseAnonymization,
        formatReplacement,
        extractNamesFromTableRows,
        parseRosterContent,
        getAiPromptPrefix,
        state,
        COMMON_SWISS_NAMES,
        AI_PROMPT_PREFIX
    };

    // Export engine for unit tests (Node.js)
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = {
            runAnonymization,
            reverseAnonymization,
            formatReplacement,
            extractNamesFromTableRows,
            parseRosterContent,
            getAiPromptPrefix,
            state,
            COMMON_SWISS_NAMES,
            AI_PROMPT_PREFIX
        };
    }
})();
