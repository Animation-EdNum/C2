/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
// Custom translations monkey-patching for ScoreManager
ScoreManager.MODE_LABELS['pseudo_var'] = '1. Variables';
ScoreManager.MODE_LABELS['pseudo_cond'] = '2. Conditions';
ScoreManager.MODE_LABELS['pseudo_loop'] = '3. Boucle Répéter';
ScoreManager.MODE_LABELS['pseudo_while'] = '4. Boucle Tant que';
ScoreManager.MODE_LABELS['pseudo_bug'] = '5. Débogage';

// Chapter state variables
let currentMode = 'pseudo_var'; // 'pseudo_var', 'pseudo_cond', 'pseudo_loop', 'pseudo_while', 'pseudo_bug'
let activeDropdownIdx = null;
let originalLines = [];
let removedLine = null;
let removedLineIdx = -1;
let choices = [];
let isWaitingForInput = false;
let autoAdvanceTimer = null;
let condBranchTaken = false;

function setSafeHtml(el, html) {
    if (!el) return;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    el.replaceChildren(...doc.body.childNodes);
}

function setIconLabel(el, iconName, text, iconColor) {
    if (!el) return;
    const icon = document.createElement('i');
    icon.setAttribute('data-fa', iconName);
    if (iconColor) icon.style.color = iconColor;
    el.replaceChildren(icon, document.createTextNode(' ' + text));
}

let hardwareState = {
    screen_text: "CHOISIR TRAJET",
    sub_text: "",
    montant_introduit: 0,
    selection: null,
    payment_method: null,
    pin_correct: null,
    tickets: [],
    power_on: false,
    bluetooth_searching: false,
    phone_connected: false,
    music_playing: false,
    led_state: 'off'
};
let currentDifficulty = 'easy'; // 'easy', 'medium', 'hard'

// Scoring states
let globalCorrect = 0;
let globalStreak = 0;
let mistakesInCurrentLevel = 0;

// Level specifications
let initialVariables = {};
let variables = {};
let outputs = [];
let robotPos = { x: 0, y: 4 }; // columns (0-4), rows (0-4), starts bottom-left
let initialRobotPos = { x: 0, y: 4 };
let stars = [];
let initialStars = [];
let collectedStars = 0;
let robotDirection = 0;

// Execution Engine variables
let lines = [];
let currentLineIdx = -1;
let executionInterval = null;
let executionState = 'idle'; // 'idle', 'running', 'paused', 'finished'

// Define Chapters & Levels specifications
const MISSIONS = {
    'pseudo_bug': {
        'easy': {
            targetText: "Une erreur s'est glissée dans le pseudo-code du distributeur. Teste l'appareil et corrige le code du logiciel en insérant l'instruction manquante !",
            setup: () => {
                originalLines = [
                    { type: 'keyword', val: 'répéter indéfiniment' },
                    { type: 'wait_input', indent: 1, event: 'selection', val: 'attendre la sélection du trajet' },
                    { type: 'text', indent: 1, val: 'si la touche "adulte" est sélectionnée' },
                    { type: 'keyword', indent: 1, val: 'alors' },
                    { type: 'cmd', indent: 2, val: 'afficher Fr. 2.30' },
                    { type: 'wait_input', indent: 2, event: 'pay_230', val: 'attendre paiement >= 2.30' },
                    { type: 'text', indent: 2, val: 'si le montant introduit ≥ Fr. 2.30' },
                    { type: 'keyword', indent: 2, val: 'alors' },
                    { type: 'cmd', indent: 3, val: 'imprimer le billet et rendre la monnaie' },
                    { type: 'text', indent: 1, val: 'si la touche "enfant" est sélectionnée' },
                    { type: 'keyword', indent: 1, val: 'alors' },
                    { type: 'cmd', indent: 2, val: 'afficher Fr. 1.80' },
                    { type: 'wait_input', indent: 2, event: 'pay_180', val: 'attendre paiement >= 1.80' },
                    { type: 'text', indent: 2, val: 'si le montant introduit ≥ Fr. 1.80' },
                    { type: 'keyword', indent: 2, val: 'alors' },
                    { type: 'cmd', indent: 3, val: 'imprimer le billet et rendre la monnaie' }
                ];
            },
            verify: () => {
                if (lines.length !== originalLines.length) {
                    return false;
                }
                return lines.every((l, idx) => {
                    return l.val === originalLines[idx].val;
                });
            }
        },
        'hard': {
            targetText: "Le haut-parleur sans fil ne fonctionne pas correctement. Teste l'appareil et corrige le code du logiciel en insérant l'instruction manquante !",
            setup: () => {
                originalLines = [
                    { type: 'keyword', val: 'répéter indéfiniment' },
                    { type: 'wait_input', indent: 1, event: 'power_btn', val: 'attendre la pression sur le bouton "Power"' },
                    { type: 'cmd', indent: 1, val: 'activer la recherche Bluetooth' },
                    { type: 'cmd', indent: 1, val: 'faire clignoter la LED en bleu' },
                    { type: 'wait_input', indent: 1, event: 'bluetooth_conn', val: 'attendre la connexion d\'un téléphone' },
                    { type: 'text', indent: 1, val: 'si le téléphone est connecté' },
                    { type: 'keyword', indent: 1, val: 'alors' },
                    { type: 'cmd', indent: 2, val: 'allumer la LED en bleu fixe' },
                    { type: 'wait_input', indent: 2, event: 'speaker_cmd', val: 'attendre une commande' },
                    { type: 'text', indent: 2, val: 'si le bouton "Play" est pressé' },
                    { type: 'keyword', indent: 2, val: 'alors' },
                    { type: 'cmd', indent: 3, val: 'allumer la LED en vert fixe' },
                    { type: 'cmd', indent: 3, val: 'jouer la musique' },
                    { type: 'text', indent: 2, val: 'si le bouton "Pause" est pressé' },
                    { type: 'keyword', indent: 2, val: 'alors' },
                    { type: 'cmd', indent: 3, val: 'allumer la LED en bleu fixe' },
                    { type: 'cmd', indent: 3, val: 'mettre la musique en pause' }
                ];
            },
            verify: () => {
                if (lines.length !== originalLines.length) {
                    return false;
                }
                return lines.every((l, idx) => {
                    return l.val === originalLines[idx].val;
                });
            }
        }
    },
    'pseudo_var': {
        'easy': {
            targetText: "Modifie la valeur attribuée à <strong>A</strong> et le calcul de <strong>B</strong> pour obtenir la valeur de sortie <strong>10</strong>.",
            setup: () => {
                initialVariables = { a: 5, b: 0 };
                // line structures: [type, content_renderer, execution_logic]
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'var_decl', indent: 1, var: 'A', options: [2, 5, 8], selected: 5 },
                    { type: 'var_calc', indent: 1, var: 'B', rightVar: 'A', operator: '+', options: [2, 5, 8], selected: 2 },
                    { type: 'keyword', indent: 1, val: 'Afficher B' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => variables.b === 10
        },
        'medium': {
            targetText: "L'algorithme doit échanger les valeurs de <strong>A</strong> (3) et <strong>B</strong> (8) pour que <strong>A</strong> devienne <strong>8</strong> et <strong>B</strong> devienne <strong>3</strong>.",
            setup: () => {
                initialVariables = { a: 3, b: 8, temp: null };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'comment', indent: 1, val: '// Initialisation' },
                    { type: 'text', indent: 1, val: 'A ← 3' },
                    { type: 'text', indent: 1, val: 'B ← 8' },
                    { type: 'text', indent: 1, val: 'TEMP ← A' },
                    { type: 'var_decl', indent: 1, var: 'A', label: 'A ←', options: ['TEMP', 'B', 'A'], selected: 'TEMP' },
                    { type: 'var_decl', indent: 1, var: 'B', label: 'B ←', options: ['TEMP', 'B', 'A'], selected: 'TEMP' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => variables.a === 8 && variables.b === 3
        },
        'hard': {
            targetText: "Résous le calcul : la variable de sortie <strong>RÉSOLUTION</strong> doit être égale à <strong>30</strong>.",
            setup: () => {
                initialVariables = { a: 3, b: 7, c: 2, resolution: 0 };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'A ← 3' },
                    { type: 'text', indent: 1, val: 'B ← 7' },
                    { type: 'var_decl', indent: 1, var: 'C', options: [2, 3, 4], selected: 2 },
                    { type: 'comment', indent: 1, val: '// Calcul automatique : (A + B) * C' },
                    { type: 'text', indent: 1, val: 'RÉSOLUTION ← (A + B) * C' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => variables.resolution === 30
        }
    },
    'pseudo_cond': {
        'easy': {
            targetText: "Ajuste la condition de la structure pour que l'âge testé (<strong>20 ans</strong>) affiche correctement <strong>'Adulte'</strong>.",
            setup: () => {
                initialVariables = { âge: 20 };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'âge ← 20' },
                    { type: 'cond_select', indent: 1, var: 'âge', operator: 'op', options: ['≥', '≤'], selected: '≤', value: 18 },
                    { type: 'keyword', indent: 2, val: 'Afficher "Adulte"' },
                    { type: 'keyword', indent: 1, val: 'Sinon' },
                    { type: 'keyword', indent: 2, val: 'Afficher "Enfant"' },
                    { type: 'keyword', indent: 1, val: 'FinSi' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => outputs.includes('Adulte')
        },
        'medium': {
            targetText: "Configure le seuil d'alerte de température pour que le capteur affiche <strong>'Alerte'</strong> lorsque la température est de <strong>32 °C</strong>.",
            setup: () => {
                initialVariables = { temp: 32 };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'temp ← 32' },
                    { type: 'cond_select', indent: 1, var: 'temp', operator: '>', options: [15, 20, 30], selected: 15 },
                    { type: 'keyword', indent: 2, val: 'Afficher "Alerte"' },
                    { type: 'keyword', indent: 1, val: 'Sinon' },
                    { type: 'keyword', indent: 2, val: 'Afficher "Normal"' },
                    { type: 'keyword', indent: 1, val: 'FinSi' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => outputs.includes('Alerte') && lines[2].selected === 30
        },
        'hard': {
            targetText: "Modifie la condition de la note pour qu'une note de <strong>5</strong> affiche <strong>'Suffisant'</strong> (Seuils : 6 Excellent, >= 4 Suffisant).",
            setup: () => {
                initialVariables = { note: 5 };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'note ← 5' },
                    { type: 'cond_select', indent: 1, var: 'note', label: 'Si note ≥', options: [5, 6], selected: 6 },
                    { type: 'keyword', indent: 2, val: 'Afficher "Excellent"' },
                    { type: 'cond_select', indent: 1, var: 'note', label: 'Sinon Si note ≥', options: [3, 4, 5], selected: 3 },
                    { type: 'keyword', indent: 2, val: 'Afficher "Suffisant"' },
                    { type: 'keyword', indent: 1, val: 'Sinon' },
                    { type: 'keyword', indent: 2, val: 'Afficher "Insuffisant"' },
                    { type: 'keyword', indent: 1, val: 'FinSi' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            verify: () => outputs.includes('Suffisant') && lines[4].selected === 4
        }
    },
    'pseudo_loop': {
        'easy': {
            targetText: "Règle la boucle RÉPÉTER pour que le robot avance de <strong>4 cases</strong> vers la droite pour atteindre la cible ⭐.",
            setup: () => {
                initialRobotPos = { x: 0, y: 4 };
                initialStars = [{ x: 4, y: 4 }];
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'loop_select', indent: 1, label: 'Répéter', options: [3, 4, 5], selected: 3, suffix: 'fois' },
                    { type: 'cmd', indent: 2, val: 'AvancerDroite()' },
                    { type: 'keyword', indent: 1, val: 'FinRépéter' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : Le robot doit effectuer EXACTEMENT 4 répétitions
            verify: () => robotPos.x === 4 && robotPos.y === 4 && lines[1].selected === 4
        },
        'medium': {
            targetText: "Dirige le robot dans un zig-zag régulier pour collecter toutes les ⭐ (2 étapes vers le haut-droite).",
            setup: () => {
                initialRobotPos = { x: 0, y: 4 };
                initialStars = [{ x: 1, y: 3 }, { x: 2, y: 2 }];
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'loop_select', indent: 1, label: 'Répéter', options: [1, 2, 3], selected: 1, suffix: 'fois' },
                    { type: 'cmd', indent: 2, val: 'AvancerHaut()' },
                    { type: 'cmd', indent: 2, val: 'AvancerDroite()' },
                    { type: 'keyword', indent: 1, val: 'FinRépéter' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : Le robot doit effectuer EXACTEMENT 2 répétitions
            verify: () => collectedStars === 2 && lines[1].selected === 2
        },
        'hard': {
            targetText: "Dessine un grand escalier montant vers la droite pour amener le robot à la cible ⭐.",
            setup: () => {
                initialRobotPos = { x: 0, y: 4 };
                initialStars = [{ x: 3, y: 1 }];
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'loop_select', indent: 1, label: 'Répéter', options: [2, 3, 4], selected: 2, suffix: 'fois' },
                    { type: 'cmd', indent: 2, val: 'AvancerDroite()' },
                    { type: 'cmd', indent: 2, val: 'AvancerHaut()' },
                    { type: 'keyword', indent: 1, val: 'FinRépéter' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : Le robot doit effectuer EXACTEMENT 3 répétitions
            verify: () => robotPos.x === 3 && robotPos.y === 1 && lines[1].selected === 3
        }
    },
    'pseudo_while': {
        'easy': {
            targetText: "Modifie la condition de la boucle TANT QUE pour que le robot avance de <strong>4 cases</strong> et s'arrête pile devant l'obstacle.",
            setup: () => {
                initialRobotPos = { x: 0, y: 4 };
                initialVariables = { colonne: 0 };
                initialStars = [{ x: 4, y: 4 }];
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'colonne ← 0' },
                    { type: 'while_select', indent: 1, var: 'colonne', operator: '<', options: [3, 4, 5], selected: 3 },
                    { type: 'cmd', indent: 2, val: 'AvancerDroite()' },
                    { type: 'text', indent: 2, val: 'colonne ← colonne + 1' },
                    { type: 'keyword', indent: 1, val: 'FinTantque' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : La condition Tant que doit être EXACTEMENT < 4
            verify: () => robotPos.x === 4 && robotPos.y === 4 && lines[2].selected === 4
        },
        'medium': {
            targetText: "Fais répéter la boucle TANT QUE le compteur d'étoiles est inférieur à la cible pour ramasser exactement <strong>3 ⭐</strong>.",
            setup: () => {
                initialRobotPos = { x: 0, y: 4 };
                initialVariables = { étoiles: 0 };
                initialStars = [{ x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }];
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'étoiles ← 0' },
                    { type: 'while_select', indent: 1, var: 'étoiles', operator: '<', options: [2, 3, 4], selected: 2 },
                    { type: 'cmd', indent: 2, val: 'AvancerDroite()' },
                    { type: 'comment', indent: 2, val: '// incrémenter les étoiles' },
                    { type: 'text', indent: 2, val: 'étoiles ← étoiles + 1' },
                    { type: 'keyword', indent: 1, val: 'FinTantque' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : La condition Tant que doit être EXACTEMENT < 3 pour collecter 3 étoiles
            verify: () => collectedStars === 3 && lines[2].selected === 3
        },
        'hard': {
            targetText: "Trouve la bonne condition d'arrêt sur la variable <strong>X</strong> pour que le calcul final affiche exactement <strong>6</strong>.",
            setup: () => {
                initialVariables = { x: 0, y: 0 };
                lines = [
                    { type: 'keyword', val: 'Début' },
                    { type: 'text', indent: 1, val: 'X ← 0' },
                    { type: 'text', indent: 1, val: 'Y ← 0' },
                    { type: 'while_select', indent: 1, var: 'X', operator: '<', options: [2, 3, 4], selected: 2 },
                    { type: 'text', indent: 2, val: 'X ← X + 1' },
                    { type: 'text', indent: 2, val: 'Y ← Y + 1' },
                    { type: 'keyword', indent: 1, val: 'FinTantque' },
                    { type: 'keyword', indent: 1, val: 'Afficher X + Y' },
                    { type: 'keyword', val: 'Fin' }
                ];
            },
            // Correction pédagogique : La condition Tant que doit être EXACTEMENT < 3
            verify: () => outputs.includes('6') && lines[3].selected === 3
        }
    }
};

// Initialize Level
function initLevel() {
    if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
    }
    // Dynamically configure difficulty buttons and adjust titles for pseudo_bug
    const diffBar = document.querySelector('.difficulty-bar');
    const diffMedium = document.getElementById('diff-medium');
    const diffEasy = document.getElementById('diff-easy');
    const diffHard = document.getElementById('diff-hard');

    if (diffBar) {
        diffBar.style.display = 'flex';
    }

    if (currentMode === 'pseudo_bug') {
        if (diffMedium) diffMedium.style.display = 'none';
        setIconLabel(diffEasy, 'ticket', 'Distributeur de billets');
        setIconLabel(diffHard, 'volume-high', 'Haut-parleur connecté');
        if (currentDifficulty === 'medium') {
            currentDifficulty = 'easy';
        }
    } else {
        if (diffMedium) diffMedium.style.display = '';
        setIconLabel(diffEasy, 'circle', 'Facile', '#2ecc71');
        setIconLabel(diffHard, 'circle', 'Difficile', '#e74c3c');
    }

    document.querySelectorAll('.diff-btn').forEach(b => {
        b.classList.toggle('active', b.id === `diff-${currentDifficulty}`);
    });

    // Update panel titles and console visibility based on mode
    const editorTitle = document.getElementById('editor-title');
    const renderTitle = document.getElementById('render-title');
    const consoleWrapper = document.getElementById('console-wrapper');

    if (currentMode === 'pseudo_bug') {
        setIconLabel(editorTitle, 'code', 'Code du logiciel (software)');
        setIconLabel(renderTitle, 'microchip', 'Appareil (hardware)');
        if (consoleWrapper) consoleWrapper.style.display = 'none';
    } else {
        setIconLabel(editorTitle, 'clipboard', 'Algorithme');
        setIconLabel(renderTitle, 'desktop', 'Résultat');
        if (consoleWrapper) consoleWrapper.style.display = '';
    }
    window.fa?.createIcons?.();

    const mission = MISSIONS[currentMode][currentDifficulty];

    if (currentMode === 'pseudo_bug') {
        hardwareState = {
            screen_text: currentDifficulty === 'easy' ? "CHOISIR TRAJET" : "ÉTEINT",
            sub_text: currentDifficulty === 'easy' ? "" : "Silence",
            montant_introduit: 0,
            selection: null,
            payment_method: null,
            pin_correct: null,
            tickets: [],
            power_on: false,
            bluetooth_searching: false,
            phone_connected: false,
            music_playing: false,
            led_state: 'off'
        };
        activeDropdownIdx = null;
        mission.setup();

        lines = JSON.parse(JSON.stringify(originalLines));

        // Supprime une ligne au hasard (sauf la première)
        removedLineIdx = Math.floor(Math.random() * (lines.length - 1)) + 1;
        removedLine = lines.splice(removedLineIdx, 1)[0];

        // Récupère les autres textes de lignes uniques pour créer les fausses options
        const uniqueTexts = [...new Set(originalLines.map(l => l.val).filter(val => val && val !== removedLine.val))];
        let option2 = uniqueTexts[Math.floor(Math.random() * uniqueTexts.length)] || "terminer le processus";
        let remainingTexts = uniqueTexts.filter(t => t !== option2);
        let option3 = remainingTexts[Math.floor(Math.random() * remainingTexts.length)] || 'afficher "Erreur"';

        choices = [removedLine.val, option2, option3];
        choices.sort(() => Math.random() - 0.5);

        setSafeHtml(document.getElementById('level-target'), mission.targetText);

        renderPseudocode();
        renderVisualizer();
        resetExecution();

        ScoreManager.init('apprendre_pseudocode');
        ScoreManager.checkAdaptiveDifficulty = () => { };
        return;
    }

    // Load variables & structures for the new level first
    mission.setup();

    // Render difficulty badge
    let diffBadge = '';
    if (currentDifficulty === 'easy') {
        diffBadge = '<span class="badge" style="background: #15803d; color: white; margin-bottom: 8px; display: inline-block;">Niveau facile</span><br>';
    } else if (currentDifficulty === 'medium') {
        diffBadge = '<span class="badge" style="background: #b45309; color: white; margin-bottom: 8px; display: inline-block;">Niveau moyen</span><br>';
    } else if (currentDifficulty === 'hard') {
        diffBadge = '<span class="badge" style="background: #b91c1c; color: white; margin-bottom: 8px; display: inline-block;">Niveau difficile</span><br>';
    }
    setSafeHtml(document.getElementById('level-target'), diffBadge + mission.targetText);

    // Correction : Render DOM wrappers FIRST, then call resetExecution() to copy values and synchronize DOM
    renderPseudocode();
    renderVisualizer();

    // Reset execution will now correctly copy the new initial states (variables, robotPos, stars) and synchronize visual elements in DOM
    resetExecution();

    ScoreManager.init('apprendre_pseudocode');
    // Disable the adaptive difficulty nudge popup because this app uses automatic progression
    ScoreManager.checkAdaptiveDifficulty = () => { };
}

// Render code lines dynamically
function renderPseudocode() {
    const container = document.getElementById('editor-lines');
    if (currentMode === 'pseudo_bug') {
        container.replaceChildren();

        lines.forEach((line, idx) => {
            const lineDiv = document.createElement('div');
            lineDiv.className = `code-line code-indent-${line.indent || 0}`;
            if (line.isUserAdded) {
                lineDiv.classList.add('user-added');
            }
            lineDiv.id = `line-${idx}`;

            const numSpan = document.createElement('span');
            numSpan.className = 'line-number';
            numSpan.textContent = idx + 1;
            lineDiv.appendChild(numSpan);

            const span = document.createElement('span');
            if (line.type === 'keyword' || line.type === 'cmd') {
                span.className = line.type === 'keyword' ? 'keyword' : 'variable-name';
            }
            if (line.type === 'wait_input') {
                span.style.color = '#eab308';
                span.style.fontStyle = 'italic';
            }

            span.textContent = (line.type === 'wait_input' ? '⏳ ' : '') + (line.val || '');
            lineDiv.appendChild(span);

            if (line.isUserAdded) {
                const delBtn = document.createElement('span');
                delBtn.className = 'del-btn';
                const trashIcon = document.createElement('i');
                trashIcon.setAttribute('data-fa', 'trash');
                delBtn.appendChild(trashIcon);
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    lines.splice(idx, 1);
                    renderPseudocode();
                    resetExecution();
                });
                lineDiv.appendChild(delBtn);
            }

            container.appendChild(lineDiv);

            // INTERLIGNE TACTILE COMPACT ET BOUTON "+" CIRCULAIRE
            const interline = document.createElement('div');
            interline.className = `interline code-indent-${line.indent || 0}`;
            if (activeDropdownIdx === idx) {
                interline.classList.add('active');
            }

            const interlineBtn = document.createElement('button');
            interlineBtn.className = 'interline-btn';
            interlineBtn.setAttribute('title', 'Insérer une instruction');
            const plusIcon = document.createElement('i');
            plusIcon.setAttribute('data-fa', 'plus');
            interlineBtn.appendChild(plusIcon);
            interline.appendChild(interlineBtn);

            interline.addEventListener('click', (e) => {
                e.stopPropagation();
                if (activeDropdownIdx === idx) {
                    activeDropdownIdx = null;
                } else {
                    activeDropdownIdx = idx;
                }
                renderPseudocode();
            });

            container.appendChild(interline);

            // DROPDOWN INLINE IMMÉDIATEMENT OUVERT
            if (activeDropdownIdx === idx) {
                const dropdown = document.createElement('div');
                dropdown.className = `inline-dropdown code-indent-${line.indent || 0}`;

                const title = document.createElement('div');
                title.className = 'inline-dropdown-title';
                title.textContent = 'Sélectionnez la ligne manquante :';
                dropdown.appendChild(title);

                choices.forEach(choiceText => {
                    const option = document.createElement('button');
                    option.className = 'inline-dropdown-option';
                    option.textContent = choiceText;
                    option.addEventListener('click', (e) => {
                        e.stopPropagation();
                        insertLineAt(idx, choiceText);
                    });
                    dropdown.appendChild(option);
                });

                container.appendChild(dropdown);
            }
        });

        if (window.fa && window.fa.createIcons) {
            window.fa.createIcons(container);
        }
        return;
    }

    container.replaceChildren();

    lines.forEach((line, idx) => {
        const lineDiv = document.createElement('div');
        lineDiv.className = 'code-line';
        lineDiv.id = `line-${idx}`;

        if (line.indent) {
            lineDiv.classList.add(`code-indent-${line.indent}`);
        }

        // Line number
        const numSpan = document.createElement('span');
        numSpan.className = 'line-number';
        numSpan.textContent = idx + 1;
        lineDiv.appendChild(numSpan);

        // Build line contents based on type
        if (line.type === 'keyword') {
            const span = document.createElement('span');
            span.className = 'keyword';
            span.textContent = line.val;
            lineDiv.appendChild(span);
        } else if (line.type === 'comment') {
            const span = document.createElement('span');
            span.className = 'comment';
            span.style.color = '#6b7280';
            span.textContent = line.val;
            lineDiv.appendChild(span);
        } else if (line.type === 'text') {
            const span = document.createElement('span');
            span.textContent = line.val;
            lineDiv.appendChild(span);
        } else if (line.type === 'cmd') {
            const span = document.createElement('span');
            span.className = 'keyword';
            span.textContent = line.val;
            lineDiv.appendChild(span);
        } else if (line.type === 'var_decl') {
            const nameSpan = document.createElement('span');
            nameSpan.className = 'variable-name';
            nameSpan.textContent = line.label || `${line.var} ←`;
            lineDiv.appendChild(nameSpan);

            const select = document.createElement('select');
            select.className = 'code-selector';
            select.setAttribute('aria-label', `Valeur de ${line.var}`);
            line.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (opt === line.selected) option.selected = true;
                select.appendChild(option);
            });

            select.addEventListener('change', (e) => {
                const val = e.target.value;
                line.selected = isNaN(Number(val)) ? val : Number(val);
                resetExecution();
            });

            lineDiv.appendChild(select);
        } else if (line.type === 'var_calc') {
            const nameSpan = document.createElement('span');
            nameSpan.className = 'variable-name';
            nameSpan.textContent = `${line.var} ← ${line.rightVar} ${line.operator}`;
            lineDiv.appendChild(nameSpan);

            const select = document.createElement('select');
            select.className = 'code-selector';
            select.setAttribute('aria-label', `Valeur ajoutée à ${line.rightVar}`);
            line.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (opt === line.selected) option.selected = true;
                select.appendChild(option);
            });

            select.addEventListener('change', (e) => {
                line.selected = Number(e.target.value);
                resetExecution();
            });

            lineDiv.appendChild(select);
        } else if (line.type === 'cond_select') {
            const kw = document.createElement('span');
            kw.className = 'keyword';

            let condLabel = 'Si';
            if (line.label) {
                condLabel = line.label;
            } else {
                condLabel = `Si ${line.var}`;
                if (line.operator && line.operator !== 'op') {
                    condLabel += ` ${line.operator}`;
                }
            }
            kw.textContent = condLabel;
            lineDiv.appendChild(kw);

            const select = document.createElement('select');
            select.className = 'code-selector';
            select.setAttribute('aria-label', `Opérateur de condition`);
            line.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (opt === line.selected) option.selected = true;
                select.appendChild(option);
            });

            select.addEventListener('change', (e) => {
                const val = e.target.value;
                line.selected = isNaN(Number(val)) ? val : Number(val);
                resetExecution();
            });

            lineDiv.appendChild(select);

            if (line.value !== undefined) {
                const endSpan = document.createElement('span');
                endSpan.textContent = ` ${line.value} Alors`;
                lineDiv.appendChild(endSpan);
            } else {
                const endSpan = document.createElement('span');
                endSpan.textContent = ' Alors';
                lineDiv.appendChild(endSpan);
            }
        } else if (line.type === 'loop_select') {
            const kw = document.createElement('span');
            kw.className = 'keyword';
            kw.textContent = `${line.label} `;
            lineDiv.appendChild(kw);

            const select = document.createElement('select');
            select.className = 'code-selector';
            select.setAttribute('aria-label', `Nombre d'itérations`);
            line.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (opt === line.selected) option.selected = true;
                select.appendChild(option);
            });

            select.addEventListener('change', (e) => {
                line.selected = Number(e.target.value);
                resetExecution();
            });

            lineDiv.appendChild(select);

            const endSpan = document.createElement('span');
            endSpan.textContent = ` ${line.suffix}`;
            lineDiv.appendChild(endSpan);
        } else if (line.type === 'while_select') {
            const kw = document.createElement('span');
            kw.className = 'keyword';
            kw.textContent = 'Tant que ';
            lineDiv.appendChild(kw);

            const nameSpan = document.createElement('span');
            nameSpan.className = 'variable-name';
            nameSpan.textContent = `${line.var} ${line.operator} `;
            lineDiv.appendChild(nameSpan);

            const select = document.createElement('select');
            select.className = 'code-selector';
            select.setAttribute('aria-label', `Condition d'arrêt de boucle`);
            line.options.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt;
                option.textContent = opt;
                if (opt === line.selected) option.selected = true;
                select.appendChild(option);
            });

            select.addEventListener('change', (e) => {
                line.selected = Number(e.target.value);
                resetExecution();
            });

            lineDiv.appendChild(select);
        }
        container.appendChild(lineDiv);
    });

    if (window.fa && window.fa.createIcons) {
        window.fa.createIcons(container);
    }
}

// Insert code at index
function insertLineAt(idx, text) {
    const addedLineObj = originalLines.find(l => l.val === text);
    if (!addedLineObj) return;

    const duplicate = { ...addedLineObj, isUserAdded: true };
    lines.splice(idx + 1, 0, duplicate);
    activeDropdownIdx = null;

    renderPseudocode();
    resetExecution();
}

// UI Synchronization helper
function updateHardwareUI() {
    if (currentMode === 'pseudo_bug') {
        const screen = document.getElementById('hw-screen');
        const subtext = document.getElementById('hw-subtext');

        if (screen) {
            screen.textContent = hardwareState.screen_text;
        }
        if (subtext) {
            subtext.textContent = hardwareState.sub_text;
        }

        if (currentDifficulty === 'easy') {
            // Update tickets container
            const ticketSlot = document.getElementById('hw-ticket-slot');
            if (ticketSlot) {
                ticketSlot.querySelectorAll('.ticket-out').forEach(t => t.remove());
                hardwareState.tickets.forEach((tk, idx) => {
                    const tkDiv = document.createElement('div');
                    tkDiv.className = 'ticket-out';
                    tkDiv.textContent = tk;
                    tkDiv.style.bottom = `${15 + idx * 8}px`;
                    tkDiv.style.transform = `rotate(${(idx % 2 === 0 ? 3 : -3) * idx}deg) scale(0.95)`;
                    ticketSlot.appendChild(tkDiv);
                });
            }
        } else {
            // SPEAKER LED update
            const led = document.getElementById('spk-led');
            if (led) {
                led.className = 'speaker-led';
                if (hardwareState.led_state === 'solid_blue') {
                    led.classList.add('led-solid-blue');
                } else if (hardwareState.led_state === 'solid_green') {
                    led.classList.add('led-solid-green');
                } else if (hardwareState.led_state === 'blink_blue') {
                    led.classList.add('led-blink-blue');
                }
            }

            // VIBRATIONS
            const svgSpk = document.querySelector('.distributeur-svg svg');
            if (svgSpk) {
                svgSpk.classList.toggle('vibrating', hardwareState.music_playing);
            }

            // BTN ACTIVE STYLING
            const btnPower = document.getElementById('btn-power');
            const btnBluetooth = document.getElementById('btn-bluetooth');
            const btnPlayHw = document.getElementById('btn-play-hw');
            const btnPauseHw = document.getElementById('btn-pause-hw');

            if (btnPower) {
                btnPower.classList.toggle('active-btn', hardwareState.power_on);
            }
            if (btnBluetooth) {
                btnBluetooth.classList.toggle('active-btn', hardwareState.phone_connected);
            }
            if (btnPlayHw) {
                btnPlayHw.classList.toggle('active-btn', hardwareState.music_playing);
            }
            if (btnPauseHw) {
                btnPauseHw.classList.toggle('active-btn', !hardwareState.music_playing && hardwareState.phone_connected);
            }
        }

        if (window.fa && window.fa.createIcons) {
            window.fa.createIcons(document.getElementById('render-area'));
        }
        return;
    }
}

function renderVisualizer() {
    const area = document.getElementById('render-area');
    const inspector = document.getElementById('memory-inspector');
    area.replaceChildren();

    if (currentMode === 'pseudo_bug') {
        inspector.style.display = 'none';

        if (currentDifficulty === 'easy') {
            // Distributeur de billets
            const machine = document.createElement('div');
            machine.className = 'distributeur-svg';
            setSafeHtml(machine, `
                <div class="dist-screen">
                    <div id="hw-screen">CHOISIR TRAJET</div>
                    <div id="hw-subtext" class="dist-screen-sub"></div>
                </div>
                <div class="dist-btn-group">
                    <button class="dist-btn" id="btn-adulte"><i data-fa="user"></i> Adulte</button>
                    <button class="dist-btn" id="btn-enfant"><i data-fa="children"></i> Enfant</button>
                </div>
                <div class="dist-slots">
                    <div class="ticket-slot" id="hw-ticket-slot"><i data-fa="ticket"></i> Billet</div>
                    <div class="coin-slot" id="btn-coin"><i data-fa="coins"></i> Cash (+2.00)</div>
                </div>
            `);
            area.appendChild(machine);

            document.getElementById('btn-adulte').addEventListener('click', () => triggerHardwareEvent('adulte'));
            document.getElementById('btn-enfant').addEventListener('click', () => triggerHardwareEvent('enfant'));
            document.getElementById('btn-coin').addEventListener('click', () => triggerHardwareEvent('cash'));
        } else {
            // Haut-parleur sans fil
            const speaker = document.createElement('div');
            speaker.className = 'distributeur-svg';
            setSafeHtml(speaker, `
                <div style="display: flex; align-items: center; justify-content: center; padding: 15px;">
                    <svg viewBox="0 0 120 120" width="120" height="120" style="filter: drop-shadow(0 2px 6px rgba(0,0,0,0.3));">
                        <!-- Cabinet box -->
                        <rect x="25" y="10" width="70" height="100" rx="8" fill="#334155" stroke="#1e293b" stroke-width="3"/>
                        <!-- LED on the speaker cabinet -->
                        <circle id="spk-led" class="speaker-led" cx="80" cy="22" r="7" fill="#475569" stroke="#1e293b" stroke-width="1.5"/>
                        <!-- Tweeter cone -->
                        <circle cx="60" cy="40" r="12" fill="#0f172a" stroke="#475569" stroke-width="2"/>
                        <circle cx="60" cy="40" r="4" fill="#475569"/>
                        <!-- Woofer cone -->
                        <circle cx="60" cy="80" r="22" fill="#0f172a" stroke="#475569" stroke-width="3" id="spk-cone-inner"/>
                        <circle cx="60" cy="80" r="8" fill="#475569"/>
                    </svg>
                </div>
                <div class="dist-screen">
                    <div id="hw-screen">ÉTEINT</div>
                    <div id="hw-subtext" class="dist-screen-sub">Silence</div>
                </div>
                <div class="dist-btn-group">
                    <button class="dist-btn" id="btn-power"><i data-fa="power-off"></i> Power</button>
                    <button class="dist-btn" id="btn-bluetooth"><i data-fa="bluetooth"></i> Appairer</button>
                </div>
                <div class="dist-btn-group">
                    <button class="dist-btn" id="btn-play-hw"><i data-fa="play"></i> Play</button>
                    <button class="dist-btn" id="btn-pause-hw"><i data-fa="pause"></i> Pause</button>
                </div>
            `);
            area.appendChild(speaker);

            document.getElementById('btn-power').addEventListener('click', () => triggerHardwareEvent('power'));
            document.getElementById('btn-bluetooth').addEventListener('click', () => triggerHardwareEvent('bluetooth'));
            document.getElementById('btn-play-hw').addEventListener('click', () => triggerHardwareEvent('play'));
            document.getElementById('btn-pause-hw').addEventListener('click', () => triggerHardwareEvent('pause'));
        }

        window.fa?.createIcons?.(area);
        return;
    }

    if (currentMode === 'pseudo_var' || currentMode === 'pseudo_cond') {
        // Calculation Machine
        inspector.style.display = 'none';

        const machine = document.createElement('div');
        machine.className = 'magic-machine';
        machine.id = 'visualizer-machine';

        const header = document.createElement('div');
        header.style.textAlign = 'center';
        header.style.fontWeight = 'bold';
        header.style.color = 'var(--text-secondary)';
        header.style.display = 'flex';
        header.style.alignItems = 'center';
        header.style.justifyContent = 'center';
        header.style.gap = '8px';

        const icon = document.createElement('i');
        icon.setAttribute('data-fa', 'calculator');
        header.appendChild(icon);

        const textSpan = document.createElement('span');
        textSpan.textContent = 'MACHINE À CALCULER';
        header.appendChild(textSpan);

        machine.appendChild(header);

        const desc = document.createElement('p');
        desc.style.textAlign = 'center';
        desc.style.fontSize = '12px';
        desc.style.opacity = '0.7';
        desc.textContent = 'Lance le code pour voir les variables se remplir !';
        machine.appendChild(desc);

        // Create the variables container INSIDE the magic machine!
        const varsContainer = document.createElement('div');
        varsContainer.className = 'memory-slots';
        varsContainer.id = 'vars-container';
        varsContainer.style.marginTop = '10px';
        machine.appendChild(varsContainer);

        area.appendChild(machine);
        window.fa?.createIcons?.();
    } else {
        // Robot grid
        inspector.style.display = 'none';

        const grid = document.createElement('div');
        grid.className = 'sim-grid';
        grid.id = 'visualizer-grid';

        // Generate 5x5 grid cells (y: 0 to 4, x: 0 to 4)
        for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.id = `cell-${c}-${r}`;
                grid.appendChild(cell);
            }
        }

        area.appendChild(grid);
        syncRobotAndStarsUI();
    }
}

// Reset variables inspector state
function updateVariablesInspector() {
    const container = document.getElementById('vars-container');
    if (!container) return;
    container.replaceChildren();

    Object.keys(variables).forEach(k => {
        const slot = document.createElement('div');
        slot.className = 'memory-slot';
        slot.id = `slot-${k}`;

        const name = document.createElement('div');
        name.className = 'slot-name';
        name.textContent = k;
        slot.appendChild(name);

        const val = document.createElement('div');
        val.className = 'slot-val';
        val.textContent = variables[k];
        slot.appendChild(val);

        container.appendChild(slot);
    });
}

// Update single variable inside UI
function setVariable(name, val) {
    variables[name] = val;
    const slot = document.getElementById(`slot-${name}`);
    if (slot) {
        const valDiv = slot.querySelector('.slot-val');
        if (valDiv) valDiv.textContent = val;

        // animation pulse
        slot.classList.remove('updated');
        void slot.offsetWidth; // trigger reflow
        slot.classList.add('updated');
    }
}

// Sync grid UI with variables state
function syncRobotAndStarsUI() {
    if (currentMode !== 'pseudo_loop' && currentMode !== 'pseudo_while') return;

    // Clear old robot / stars
    document.querySelectorAll('.grid-cell').forEach(cell => {
        cell.classList.remove('star-cell');
        const rob = cell.querySelector('.robot-agent');
        if (rob) rob.remove();
    });

    // Set stars
    stars.forEach(s => {
        const cell = document.getElementById(`cell-${s.x}-${s.y}`);
        if (cell) cell.classList.add('star-cell');
    });

    // Set robot
    const robotCell = document.getElementById(`cell-${robotPos.x}-${robotPos.y}`);
    if (robotCell) {
        const robDiv = document.createElement('div');
        robDiv.className = 'robot-agent';

        // Rotate robot according to facing direction (0: Right, 1: Down, 2: Left, 3: Up)
        const degrees = robotDirection * 90;
        robDiv.style.transform = `rotate(${degrees}deg)`;

        // Symmetrical high-tech abstract drone SVG built safely with createElementNS
        const droneSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        droneSvg.setAttribute('viewBox', '0 0 100 100');
        droneSvg.setAttribute('fill', 'currentColor');
        const addSvg = (tag, attrs) => {
            const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
            for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
            droneSvg.appendChild(el);
        };
        addSvg('circle', { cx: '50', cy: '50', r: '42', fill: 'none', stroke: 'currentColor', 'stroke-width': '8' });
        addSvg('circle', { cx: '50', cy: '50', r: '28', fill: 'currentColor', opacity: '0.3' });
        addSvg('circle', { cx: '50', cy: '50', r: '16', fill: 'currentColor' });
        addSvg('line', { x1: '50', y1: '8', x2: '50', y2: '92', stroke: 'currentColor', 'stroke-width': '4', opacity: '0.5' });
        addSvg('line', { x1: '8', y1: '50', x2: '92', y2: '50', stroke: 'currentColor', 'stroke-width': '4', opacity: '0.5' });
        robDiv.replaceChildren(droneSvg);
        robotCell.appendChild(robDiv);
    }
}

// Print to LED screen
function printToConsole(text) {
    outputs.push(String(text));
    const consoleDiv = document.getElementById('console-body');
    const placeholder = consoleDiv.querySelector('div');
    if (placeholder && placeholder.style.fontStyle === 'italic') {
        consoleDiv.replaceChildren();
    }

    const line = document.createElement('div');
    line.className = 'led-line';
    line.textContent = `> ${text}`;
    consoleDiv.appendChild(line);
    consoleDiv.scrollTop = consoleDiv.scrollHeight;
}

// Setup Event Listeners
function setupEventListeners() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentMode = e.currentTarget.id.replace('tab-', '');
            currentDifficulty = 'easy'; // Reset to easy when changing chapters
            initLevel();
        });
    });

    // Difficulty
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');
            currentDifficulty = e.currentTarget.id.replace('diff-', '');
            initLevel();
        });
    });

    // Action Buttons
    document.getElementById('btn-play').addEventListener('click', () => {
        if (executionState === 'running') {
            pauseExecution();
        } else {
            if (executionState === 'finished') {
                resetExecution();
            }
            startExecution();
        }
    });

    document.getElementById('btn-step').addEventListener('click', () => {
        if (executionState === 'idle' || executionState === 'paused') {
            executionState = 'paused';
            const playBtn = document.getElementById('btn-play');
            setIconLabel(playBtn, 'play', 'Reprendre');
            window.fa?.createIcons?.(playBtn);
            runStep();
        }
    });

    document.getElementById('btn-reset').addEventListener('click', () => {
        resetExecution();
    });

    // Listen for global difficulty changes from ScoreManager popup
    window.addEventListener('c2_change_difficulty', (e) => {
        const nextDiff = e.detail.difficulty;
        if (nextDiff === 'easy') document.getElementById('diff-easy')?.click();
        else if (nextDiff === 'medium') document.getElementById('diff-medium')?.click();
        else if (nextDiff === 'hard') document.getElementById('diff-hard')?.click();
    });
}

// Reset Execution variables and restore initial states
function resetExecution() {
    if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
    }
    condBranchTaken = false;
    if (currentMode === 'pseudo_bug') {
        if (executionInterval) {
            clearInterval(executionInterval);
        }
        executionInterval = null;
        executionState = 'idle';
        currentLineIdx = -1;
        isWaitingForInput = false;

        document.querySelectorAll('.code-line').forEach(el => {
            el.classList.remove('active');
        });
        hardwareState = {
            screen_text: currentDifficulty === 'easy' ? "CHOISIR TRAJET" : "ÉTEINT",
            sub_text: currentDifficulty === 'easy' ? "" : "Silence",
            montant_introduit: 0,
            selection: null,
            payment_method: null,
            pin_correct: null,
            tickets: [],
            power_on: false,
            bluetooth_searching: false,
            phone_connected: false,
            music_playing: false,
            led_state: 'off'
        };
        renderVisualizer();

        document.getElementById('execution-msg').textContent = 'Prêt';
        const btnPlay = document.getElementById('btn-play');
        setIconLabel(btnPlay, 'play', 'Lancer');
        btnPlay.className = 'btn btn-success';
        window.fa?.createIcons?.(btnPlay);
        return;
    }

    if (executionInterval) clearInterval(executionInterval);
    executionInterval = null;
    executionState = 'idle';
    currentLineIdx = -1;

    // Highlight reset
    document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active'));

    // Clear Console
    const consoleDiv = document.getElementById('console-body');
    consoleDiv.replaceChildren();
    const placeholder = document.createElement('div');
    placeholder.style.opacity = '0.5';
    placeholder.style.fontStyle = 'italic';
    placeholder.textContent = 'En attente du lancement…';
    consoleDiv.appendChild(placeholder);
    outputs = [];

    // Restore initial variable states
    variables = { ...initialVariables };
    updateVariablesInspector();

    // Restore initial robot / grid state
    robotPos = { ...initialRobotPos };
    robotDirection = 0; // facing right
    stars = JSON.parse(JSON.stringify(initialStars));
    collectedStars = 0;
    syncRobotAndStarsUI();

    // Reset execution status message
    document.getElementById('execution-msg').textContent = 'Prêt à l\'exécution';
    const btnPlay = document.getElementById('btn-play');
    setIconLabel(btnPlay, 'play', 'Lancer');
    btnPlay.className = 'btn btn-success';

    window.fa?.createIcons?.();
}

// Execution Controller loops
function startExecution() {
    executionState = 'running';
    const btnPlay = document.getElementById('btn-play');
    setIconLabel(btnPlay, 'pause', 'Pause');
    btnPlay.className = 'btn btn-clear';
    document.getElementById('execution-msg').textContent = 'Exécution en cours…';
    window.fa?.createIcons?.();

    const speedValue = Number(document.getElementById('speed-slider').value);
    const intervals = { 1: 1200, 2: 700, 3: 300 }; // Speed mapping
    const ms = intervals[speedValue] || 700;

    if (executionInterval) clearInterval(executionInterval);
    executionInterval = setInterval(runStep, ms);
}

// The step-by-step trace machine!
// Loop helpers
let loopCounter = 0;
let loopLimit = 0;
let loopStartLine = -1;

function pauseExecution() {
    executionState = 'paused';
    const btnPlay = document.getElementById('btn-play');
    setIconLabel(btnPlay, 'play', 'Reprendre');
    btnPlay.className = 'btn btn-success';
    document.getElementById('execution-msg').textContent = 'Exécution en pause';
    window.fa?.createIcons?.();
    if (executionInterval) clearInterval(executionInterval);
}

function runStep() {
    if (currentMode === 'pseudo_bug') {
        if (isWaitingForInput) {
            return;
        }

        currentLineIdx++;
        document.querySelectorAll('.code-line').forEach(el => {
            el.classList.remove('active');
        });

        if (currentLineIdx >= lines.length) {
            finishExecution();
            return;
        }

        const line = lines[currentLineIdx];
        const activeLine = document.getElementById(`line-${currentLineIdx}`);
        if (activeLine) {
            activeLine.classList.add('active');
            activeLine.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        const text = line.val || '';
        const indent = line.indent || 0;

        if (currentDifficulty === 'easy') {
            // --- SAUTS DISTRIBUTEUR ---
            if (text.includes('si la touche "adulte" est sélectionnée')) {
                if (hardwareState.selection !== 'adulte') {
                    let nextIdx = lines.findIndex((l, i) => {
                        return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                    });
                    if (nextIdx !== -1) {
                        currentLineIdx = nextIdx - 1;
                    } else {
                        currentLineIdx = lines.length;
                    }
                }
            } else if (text.includes('si la touche "enfant" est sélectionnée')) {
                if (hardwareState.selection !== 'enfant') {
                    let nextIdx = lines.findIndex((l, i) => {
                        return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                    });
                    if (nextIdx !== -1) {
                        currentLineIdx = nextIdx - 1;
                    } else {
                        currentLineIdx = lines.length;
                    }
                }
            } else if (text.includes('si le montant introduit')) {
                if (text.includes('2.30')) {
                    if (hardwareState.montant_introduit < 2.30) {
                        let nextIdx = lines.findIndex((l, i) => {
                            return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                        });
                        if (nextIdx !== -1) {
                            currentLineIdx = nextIdx - 1;
                        } else {
                            currentLineIdx = lines.length;
                        }
                    }
                } else if (text.includes('1.80')) {
                    if (hardwareState.montant_introduit < 1.80) {
                        let nextIdx = lines.findIndex((l, i) => {
                            return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                        });
                        if (nextIdx !== -1) {
                            currentLineIdx = nextIdx - 1;
                        } else {
                            currentLineIdx = lines.length;
                        }
                    }
                }
            }

            // --- ACTIONS ET ATTENTES DISTRIBUTEUR ---
            if (line.type === 'wait_input') {
                isWaitingForInput = true;
                if (line.event === 'selection') {
                    document.getElementById('execution-msg').textContent = '⏳ En attente du choix du passager...';
                } else {
                    document.getElementById('execution-msg').textContent = '⏳ En attente de la monnaie...';
                }

                if (line.event === 'pay_230' && hardwareState.montant_introduit >= 2.30) {
                    isWaitingForInput = false;
                }
                if (line.event === 'pay_180' && hardwareState.montant_introduit >= 1.80) {
                    isWaitingForInput = false;
                }
                if (line.event === 'selection' && hardwareState.selection !== null) {
                    isWaitingForInput = false;
                }
            } else if (line.type === 'cmd') {
                if (text.includes('afficher Fr. 2.30') || text.includes('afficher 2.30')) {
                    hardwareState.screen_text = "PRIX: CHF 2.30";
                } else if (text.includes('afficher Fr. 1.80') || text.includes('afficher 1.80')) {
                    hardwareState.screen_text = "PRIX: CHF 1.80";
                } else if (text.includes('imprimer le billet')) {
                    const ticketType = hardwareState.selection === 'adulte' ? "CFF - ADULTE" : "CFF - ENFANT";
                    hardwareState.tickets.push(ticketType);
                    hardwareState.screen_text = "BON VOYAGE";
                    playSound('click');
                } else if (text.includes('Erreur')) {
                    hardwareState.screen_text = "ERREUR LOGICIELLE";
                }
            }
        } else {
            // --- SAUTS & ACTIONS HAUT-PARLEUR ---
            if (text.includes('si le téléphone est connecté')) {
                if (!hardwareState.phone_connected) {
                    let nextIdx = lines.findIndex((l, i) => {
                        return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                    });
                    if (nextIdx !== -1) {
                        currentLineIdx = nextIdx - 1;
                    } else {
                        currentLineIdx = lines.length;
                    }
                }
            } else if (text.includes('si le bouton "Play" est pressé')) {
                if (!hardwareState.music_playing) {
                    let nextIdx = lines.findIndex((l, i) => {
                        return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                    });
                    if (nextIdx !== -1) {
                        currentLineIdx = nextIdx - 1;
                    } else {
                        currentLineIdx = lines.length;
                    }
                }
            } else if (text.includes('si le bouton "Pause" est pressé')) {
                if (hardwareState.music_playing) {
                    let nextIdx = lines.findIndex((l, i) => {
                        return i > currentLineIdx && l.indent <= indent && l.val !== 'alors';
                    });
                    if (nextIdx !== -1) {
                        currentLineIdx = nextIdx - 1;
                    } else {
                        currentLineIdx = lines.length;
                    }
                }
            }

            if (line.type === 'wait_input') {
                isWaitingForInput = true;
                if (line.event === 'power_btn') {
                    document.getElementById('execution-msg').textContent = "⏳ En attente de l'allumage (bouton Power)...";
                    hardwareState.screen_text = "ÉTEINT";
                    hardwareState.sub_text = "Silence";
                } else if (line.event === 'bluetooth_conn') {
                    document.getElementById('execution-msg').textContent = '⏳ En attente de connexion du téléphone...';
                    hardwareState.screen_text = "CONNEXION...";
                    hardwareState.sub_text = "Attente téléphone";
                } else if (line.event === 'speaker_cmd') {
                    document.getElementById('execution-msg').textContent = '⏳ En attente de commandes (Play, Pause ou Power)...';
                }

                if (line.event === 'power_btn' && hardwareState.power_on) {
                    isWaitingForInput = false;
                }
                if (line.event === 'bluetooth_conn' && hardwareState.phone_connected) {
                    isWaitingForInput = false;
                }
                if (line.event === 'speaker_cmd') {
                    isWaitingForInput = true;
                }
            } else if (line.type === 'cmd') {
                if (text.includes('activer la recherche Bluetooth')) {
                    hardwareState.bluetooth_searching = true;
                    hardwareState.screen_text = "RECHERCHE...";
                } else if (text.includes('faire clignoter la LED en bleu')) {
                    hardwareState.led_state = 'blink_blue';
                } else if (text.includes('allumer la LED en bleu fixe')) {
                    hardwareState.led_state = 'solid_blue';
                    hardwareState.screen_text = "CONNECTÉ";
                    hardwareState.sub_text = "Prêt";
                } else if (text.includes('allumer la LED en vert fixe')) {
                    hardwareState.led_state = 'solid_green';
                    hardwareState.screen_text = "MUSIQUE";
                    hardwareState.sub_text = "Lecture...";
                } else if (text.includes('jouer la musique')) {
                    hardwareState.music_playing = true;
                } else if (text.includes('mettre la musique en pause')) {
                    hardwareState.music_playing = false;
                }
            }
        }

        updateHardwareUI();
        return;
    }

    currentLineIdx++;

    // Highlight line
    document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active'));
    const activeLine = document.getElementById(`line-${currentLineIdx}`);
    if (activeLine) {
        activeLine.classList.add('active');
        activeLine.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // If we've reached the end
    if (currentLineIdx >= lines.length) {
        finishExecution();
        return;
    }

    const currentLine = lines[currentLineIdx];

    // Execution logic of instructions
    if (currentLine.type === 'keyword') {
        if (currentLine.val === 'Début') {
            // Start
        } else if (currentLine.val === 'Fin') {
            finishExecution();
        } else if (currentLine.val.startsWith('Afficher ')) {
            const exp = currentLine.val.replace('Afficher ', '');
            if (exp === 'B') {
                printToConsole(variables.b);
            } else if (exp === 'RÉSOLUTION') {
                printToConsole(variables.resolution);
            } else if (exp === 'X + Y') {
                printToConsole(variables.x + variables.y);
            } else {
                // strip quotes
                printToConsole(exp.replace(/"/g, ''));
            }
        } else if (currentLine.val === 'Sinon') {
            // Skip 'Sinon' branches if condition was met (which is evaluated on 'Si' line)
            // We need to jump past the Sinon block. Let's find 'FinSi' line
            let finSiIdx = lines.findIndex((l, i) => i > currentLineIdx && l.val === 'FinSi');
            if (finSiIdx !== -1) {
                currentLineIdx = finSiIdx - 1; // Subtract 1 because loop will auto increment
            }
        } else if (currentLine.val === 'FinSi') {
            // End condition block
            condBranchTaken = false;
        } else if (currentLine.val === 'FinRépéter') {
            // Loop repeater
            loopCounter++;
            if (loopCounter < loopLimit) {
                currentLineIdx = loopStartLine; // jump back to inside repeat block
            } else {
                // Finished loop
                loopCounter = 0;
                loopLimit = 0;
                loopStartLine = -1;
            }
        } else if (currentLine.val === 'FinTantque') {
            // Tand que loop repeater
            // We must evaluate the Tant que condition again
            let tantQueIdx = lines.findIndex((l, i) => l.type === 'while_select');
            if (tantQueIdx !== -1) {
                const l = lines[tantQueIdx];
                const val = variables[l.var.toLowerCase()];
                if (val < l.selected) {
                    currentLineIdx = tantQueIdx; // Loop again
                }
            }
        }
    } else if (currentLine.type === 'var_decl') {
        // Affectation simple
        const val = currentLine.selected;
        if (typeof val === 'string') {
            // Variables swap reference or dynamic value
            setVariable(currentLine.var.toLowerCase(), variables[val.toLowerCase()]);
        } else {
            setVariable(currentLine.var.toLowerCase(), val);
        }
    } else if (currentLine.type === 'var_calc') {
        // Affectation calculée
        const rightVal = variables[currentLine.rightVar.toLowerCase()];
        const opVal = currentLine.selected;
        const result = rightVal + opVal;
        setVariable(currentLine.var.toLowerCase(), result);
    } else if (currentLine.type === 'text') {
        // Automated execution lines (including TEMP ← A, A ← 3, B ← 8, etc.)
        if (currentLine.val === 'A ← 3') {
            setVariable('a', 3);
        } else if (currentLine.val === 'B ← 8') {
            setVariable('b', 8);
        } else if (currentLine.val === 'B ← 7') {
            setVariable('b', 7);
        } else if (currentLine.val === 'TEMP ← A') {
            setVariable('temp', variables.a);
        } else if (currentLine.val === 'âge ← 20') {
            setVariable('âge', 20);
        } else if (currentLine.val === 'temp ← 32') {
            setVariable('temp', 32);
        } else if (currentLine.val === 'note ← 5') {
            setVariable('note', 5);
        } else if (currentLine.val === 'colonne ← 0') {
            setVariable('colonne', 0);
        } else if (currentLine.val === 'colonne ← colonne + 1') {
            setVariable('colonne', variables.colonne + 1);
        } else if (currentLine.val === 'étoiles ← 0') {
            setVariable('étoiles', 0);
        } else if (currentLine.val === 'étoiles ← étoiles + 1') {
            setVariable('étoiles', variables.étoiles + 1);
        } else if (currentLine.val === 'X ← 0') {
            setVariable('x', 0);
        } else if (currentLine.val === 'Y ← 0') {
            setVariable('y', 0);
        } else if (currentLine.val === 'X ← X + 1') {
            setVariable('x', variables.x + 1);
        } else if (currentLine.val === 'Y ← Y + 1') {
            setVariable('y', variables.y + 1);
        } else if (currentLine.val === 'RÉSOLUTION ← (A + B) * C') {
            const opC = lines[3].selected;
            const result = (variables.a + variables.b) * opC;
            setVariable('resolution', result);
        }
    } else if (currentLine.type === 'cond_select') {
        // If / Sinon Si condition (respecting mutually exclusive branches)
        const isElseIf = Boolean(currentLine.label && currentLine.label.startsWith('Sinon Si'));
        if (isElseIf && condBranchTaken) {
            const finSiIdx = lines.findIndex((l, i) => i > currentLineIdx && l.val === 'FinSi');
            if (finSiIdx !== -1) {
                currentLineIdx = finSiIdx - 1;
            }
            return;
        }

        const val = variables[currentLine.var ? currentLine.var.toLowerCase() : 'âge'];
        let isConditionMet = false;
        if (currentLine.operator === 'op') {
            if (currentLine.selected === '≥') isConditionMet = val >= 18;
            else isConditionMet = val <= 18;
        } else if (currentLine.operator === '>') {
            isConditionMet = val > currentLine.selected;
        } else if (currentLine.label && currentLine.label.includes('note')) {
            isConditionMet = val >= currentLine.selected;
        }

        if (isConditionMet) {
            condBranchTaken = true;
        } else {
            const sinonIdx = lines.findIndex((l, i) => i > currentLineIdx && (l.val === 'Sinon' || (l.label && l.label.startsWith('Sinon Si')) || l.val === 'FinSi'));
            if (sinonIdx !== -1) {
                currentLineIdx = sinonIdx - 1;
            }
        }
    } else if (currentLine.type === 'loop_select') {
        // Enter loop Répéter
        loopCounter = 0;
        loopLimit = currentLine.selected;
        loopStartLine = currentLineIdx; // next line is inside loop
    } else if (currentLine.type === 'while_select') {
        // Enter loop Tant que
        const val = variables[currentLine.var.toLowerCase()];
        const isConditionMet = val < currentLine.selected;
        if (!isConditionMet) {
            // Jump past loop Tant que block. Find 'FinTantque' line
            let finTantqueIdx = lines.findIndex((l, i) => i > currentLineIdx && l.val === 'FinTantque');
            if (finTantqueIdx !== -1) {
                currentLineIdx = finTantqueIdx; // Skip past it
            }
        }
    } else if (currentLine.type === 'cmd') {
        // Command to robot
        if (currentLine.val === 'AvancerDroite()') {
            moveRobot(1, 0, 0); // direction Right
        } else if (currentLine.val === 'AvancerHaut()') {
            moveRobot(0, -1, 3); // direction Up
        }
    }
}

// Helper to update robot state
function moveRobot(dx, dy, dir) {
    robotDirection = dir;
    const nextX = robotPos.x + dx;
    const nextY = robotPos.y + dy;

    if (nextX >= 0 && nextX < 5 && nextY >= 0 && nextY < 5) {
        robotPos.x = nextX;
        robotPos.y = nextY;
        playSound('path'); // step audio

        // Check star collection
        const starIdx = stars.findIndex(s => s.x === robotPos.x && s.y === robotPos.y);
        if (starIdx !== -1) {
            stars.splice(starIdx, 1);
            collectedStars++;
            playSound('success'); // collected sound
        }

        syncRobotAndStarsUI();
    } else {
        playSound('error');
        showToast('Aïe ! Le robot a cogné contre un mur.', 'warn');
    }
}

// Conclude step loops
function finishExecution() {
    if (currentMode === 'pseudo_bug') {
        if (executionInterval) {
            clearInterval(executionInterval);
        }
        executionInterval = null;
        executionState = 'finished';

        document.querySelectorAll('.code-line').forEach(el => {
            el.classList.remove('active');
        });

        const isCodeCorrect = MISSIONS['pseudo_bug'][currentDifficulty].verify();

        if (currentDifficulty === 'easy') {
            if (isCodeCorrect && hardwareState.tickets.length > 0) {
                document.getElementById('execution-msg').textContent = 'Mission accomplie ! Tu as inséré le code au bon endroit. 🎉';
                document.getElementById('btn-play').className = 'btn btn-outline';
                playSound('success');
                updateScore(true);
            } else if (hardwareState.tickets.length > 0) {
                document.getElementById('execution-msg').textContent = 'Le billet est sorti, mais est-ce que tu as vraiment corrigé le bug du logiciel ?';
                document.getElementById('btn-play').className = 'btn btn-outline';
                playSound('warn');
            } else if (hardwareState.montant_introduit > 0 || hardwareState.selection !== null) {
                document.getElementById('execution-msg').textContent = "Aïe ! L'action a été lancée mais le billet n'est pas sorti ! Trouve le bon endroit pour insérer ton code.";
                document.getElementById('btn-play').className = 'btn btn-outline-error';
                playSound('error');
                updateScore(false);
            } else {
                document.getElementById('execution-msg').textContent = 'Programme terminé sans action.';
                document.getElementById('btn-play').className = 'btn btn-outline';
            }
        } else {
            // SPEAKER FINISH
            if (isCodeCorrect && hardwareState.music_playing) {
                document.getElementById('execution-msg').textContent = 'Mission accomplie ! Le haut-parleur fonctionne à merveille. 🎉';
                document.getElementById('btn-play').className = 'btn btn-outline';
                playSound('success');
                updateScore(true);
            } else if (hardwareState.music_playing) {
                document.getElementById('execution-msg').textContent = "La musique joue, mais ton pseudo-code n'est pas tout à fait correct...";
                document.getElementById('btn-play').className = 'btn btn-outline';
                playSound('warn');
            } else if (hardwareState.power_on || hardwareState.phone_connected) {
                document.getElementById('execution-msg').textContent = "L'appareil est connecté mais la musique ne joue pas. Trouve l'instruction manquante.";
                document.getElementById('btn-play').className = 'btn btn-outline-error';
                playSound('error');
                updateScore(false);
            } else {
                document.getElementById('execution-msg').textContent = 'Programme terminé sans action.';
                document.getElementById('btn-play').className = 'btn btn-outline';
            }
        }

        updateHardwareUI();
        return;
    }

    if (executionInterval) clearInterval(executionInterval);
    executionInterval = null;
    executionState = 'finished';

    // Clear highlights
    document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active'));

    // Verification
    const verifySuccess = MISSIONS[currentMode][currentDifficulty].verify();
    const btnPlay = document.getElementById('btn-play');
    setIconLabel(btnPlay, 'play', 'Rejouer');

    if (verifySuccess) {
        document.getElementById('execution-msg').textContent = 'Succès ! Mission accomplie 🎉';
        btnPlay.className = 'btn btn-outline';
        window.fa?.createIcons?.(btnPlay);
        playSound('success');
        updateScore(true);

        // Auto-advance linear progression (Easy -> Medium -> Hard) on victory
        if (currentDifficulty === 'easy' && currentMode !== 'pseudo_bug') {
            autoAdvanceTimer = setTimeout(() => {
                if (executionState === 'finished') {
                    currentDifficulty = 'medium';
                    initLevel();
                    showToast('Niveau suivant : moyen ! 🚀', 'info');
                }
            }, 2500);
        } else if (currentDifficulty === 'medium') {
            autoAdvanceTimer = setTimeout(() => {
                if (executionState === 'finished') {
                    currentDifficulty = 'hard';
                    initLevel();
                    showToast('Niveau suivant : difficile ! 🔥', 'info');
                }
            }, 2500);
        } else if (currentDifficulty === 'hard') {
            document.getElementById('execution-msg').textContent = 'Félicitations ! Chapitre entièrement terminé ! 🏆🎉';
            showToast('Félicitations ! Tu as maîtrisé ce chapitre ! 🏆', 'success');
        }
    } else {
        document.getElementById('execution-msg').textContent = 'Erreur… L\'algorithme n\'a pas rempli la cible.';
        btnPlay.className = 'btn btn-outline-error';
        window.fa?.createIcons?.(btnPlay);
        playSound('error');
        updateScore(false);

        // Friendly custom pedagogical toast
        let tip = 'Essaie de relire ton pseudo-code attentivement.';
        if (currentMode === 'pseudo_var' && currentDifficulty === 'easy') {
            tip = 'Conseil : Calcule 10 - A pour savoir quelle valeur ajouter.';
        } else if (currentMode === 'pseudo_var' && currentDifficulty === 'medium') {
            tip = 'Conseil : Utilise la boîte TEMP pour sauvegarder la valeur de A avant de l\'écraser.';
        } else if (currentMode === 'pseudo_cond') {
            tip = 'Conseil : Regarde le signe de comparaison ou le seuil choisi.';
        } else if (currentMode === 'pseudo_loop') {
            tip = 'Conseil : Ajuste le nombre de répétitions dans la boucle.';
        } else if (currentMode === 'pseudo_while') {
            tip = 'Conseil : Ta boucle doit s\'arrêter exactement au bon moment.';
        }
        showToast(tip, 'info');
    }
}

// Update Score displays & registry
// Victoire et série globale (ScoreManager gère la persistance par mode/difficulté)
function updateScore(correct) {
    if (correct) {
        globalCorrect++;
        globalStreak++;
        const wasNewRecord = true; // simplicité trace
        handleStreakCelebration(globalStreak, false, wasNewRecord);
        ScoreManager.addSuccess(currentMode, currentDifficulty, mistakesInCurrentLevel);
        mistakesInCurrentLevel = 0;
    } else {
        globalStreak = 0;
        mistakesInCurrentLevel++;
        ScoreManager.addMistake(currentMode, currentDifficulty);
    }
    document.getElementById('global-correct').textContent = globalCorrect;
    document.getElementById('global-streak').textContent = globalStreak;
}

// --- GESTION DES EVENEMENTS MATERIELS ---
function triggerHardwareEvent(type) {
    if (currentMode !== 'pseudo_bug') return;

    // Start the code execution automatically if it is idle!
    if (executionState === 'idle') {
        startExecution();
    }

    if (currentDifficulty === 'easy') {
        // Distributeur
        if (type === 'adulte' || type === 'enfant') {
            hardwareState.selection = type;
            hardwareState.screen_text = type === 'adulte' ? "TICKET ADULTE" : "TICKET ENFANT";
            hardwareState.sub_text = type === 'adulte' ? "Fr. 2.30" : "Fr. 1.80";
            playSound('click');
        } else if (type === 'cash') {
            if (hardwareState.selection === null) {
                showToast("Sélectionnez d'abord un type de ticket !", "warn");
                return;
            }
            hardwareState.montant_introduit += 2.00;
            hardwareState.screen_text = `INTRODUIT: Fr. ${hardwareState.montant_introduit.toFixed(2)}`;
            playSound('coins');
        }
    } else {
        // Haut-parleur
        if (type === 'power') {
            hardwareState.power_on = !hardwareState.power_on;
            if (!hardwareState.power_on) {
                // Reset everything when turned off
                hardwareState.power_on = false;
                hardwareState.bluetooth_searching = false;
                hardwareState.phone_connected = false;
                hardwareState.music_playing = false;
                hardwareState.led_state = 'off';
                hardwareState.screen_text = "ÉTEINT";
                hardwareState.sub_text = "Silence";
            } else {
                hardwareState.screen_text = "ALLUMÉ";
                hardwareState.sub_text = "Prêt";
            }
            playSound('click');
        } else if (type === 'bluetooth') {
            if (!hardwareState.power_on) {
                showToast("Allumez d'abord l'appareil (bouton Power) !", "warn");
                return;
            }
            if (hardwareState.bluetooth_searching && !hardwareState.phone_connected) {
                hardwareState.phone_connected = true;
                hardwareState.bluetooth_searching = false;
                hardwareState.screen_text = "CONNECTÉ";
                hardwareState.sub_text = "Prêt";
                playSound('success');
            } else if (!hardwareState.bluetooth_searching && !hardwareState.phone_connected) {
                showToast("Activez la recherche bluetooth sur l'appareil avant !", "warn");
            }
        } else if (type === 'play') {
            if (!hardwareState.power_on || !hardwareState.phone_connected) {
                showToast("L'appareil doit être allumé et connecté par bluetooth !", "warn");
                return;
            }
            hardwareState.music_playing = true;
            playSound('click');
        } else if (type === 'pause') {
            if (!hardwareState.power_on || !hardwareState.phone_connected) {
                showToast("L'appareil doit être allumé et connecté par bluetooth !", "warn");
                return;
            }
            hardwareState.music_playing = false;
            playSound('click');
        }
    }

    // Débloque l'exécution pas-à-pas ou en continu s'il attendait une action valide
    if (isWaitingForInput) {
        const line = lines[currentLineIdx];
        if (line) {
            if (line.event === 'selection' && hardwareState.selection !== null) {
                isWaitingForInput = false;
            } else if (line.event === 'pay_230' && hardwareState.montant_introduit >= 2.30) {
                isWaitingForInput = false;
            } else if (line.event === 'pay_180' && hardwareState.montant_introduit >= 1.80) {
                isWaitingForInput = false;
            } else if (line.event === 'power_btn' && hardwareState.power_on) {
                isWaitingForInput = false;
            } else if (line.event === 'bluetooth_conn' && hardwareState.phone_connected) {
                isWaitingForInput = false;
            } else if (line.event === 'speaker_cmd') {
                isWaitingForInput = false;
            }
        }
    }

    updateHardwareUI();
}

// Page main init logic
function init() {
    setupEventListeners();
    initLevel();
}

window.__onResetApp = function () {
    if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
    }
    if (executionInterval) {
        clearInterval(executionInterval);
        executionInterval = null;
    }
    globalCorrect = 0;
    globalStreak = 0;
    mistakesInCurrentLevel = 0;
    document.getElementById('global-correct').textContent = '0';
    document.getElementById('global-streak').textContent = '0';
    currentMode = 'pseudo_var';
    currentDifficulty = 'easy';
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-pseudo_var')?.classList.add('active');
    initLevel();
    if (typeof showToast === 'function') {
        showToast('Application réinitialisée !', 'info');
    }
};

window.addEventListener('load', init);
    
