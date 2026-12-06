/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
(function () {
    'use strict';

    const STORAGE_KEY = 'createur_groupes_state';

    // THEMES DE NOMS D'ÉQUIPES VALAISANS & PÉDAGOGIQUES
    const TEAM_THEMES = {
        valais_fauna: [
            "Les Marmottes", "Les Bouquetins", "Les Gypaètes", "Les Lynx",
            "Les Chamois", "Les Loups", "Les Aigles royaux", "Les Renards",
            "Les Hermines", "Les Castors", "Les Grands Tétras", "Les Lièvres variables"
        ],
        valais_peaks: [
            "Le Cervin", "La Dent Blanche", "Le Grand Combin", "Le Dom",
            "Le Weisshorn", "Le Bietschhorn", "Le Mont Vélan", "Le Mont Collon",
            "Les Diablerets", "L'Allalinhorn", "Le Zinalrothorn", "La Dent d'Hérens"
        ],
        colors: [
            "Équipe Rouge", "Équipe Bleue", "Équipe Verte", "Équipe Jaune",
            "Équipe Orange", "Équipe Violette", "Équipe Turquoise", "Équipe Rose",
            "Équipe Indigo", "Équipe Dorée"
        ],
        numbers: [
            "Groupe 1", "Groupe 2", "Groupe 3", "Groupe 4", "Groupe 5",
            "Groupe 6", "Groupe 7", "Groupe 8", "Groupe 9", "Groupe 10",
            "Groupe 11", "Groupe 12", "Groupe 13", "Groupe 14", "Groupe 15"
        ],
        islands: [
            "Îlot 1", "Îlot 2", "Îlot 3", "Îlot 4", "Îlot 5",
            "Îlot 6", "Îlot 7", "Îlot 8", "Îlot 9", "Îlot 10"
        ]
    };

    const ACCENT_COLORS = [
        "#0d9488", "#2563eb", "#d97706", "#db2777",
        "#7c3aed", "#0891b2", "#16a34a", "#dc2626",
        "#4f46e5", "#ca8a04", "#059669", "#9333ea"
    ];

    // ÉCHANTILLON VALAISAN RÉALISTE POUR TEST RAPIDE (20 élèves avec mixité F/M)
    const SAMPLE_STUDENTS = [
        { id: "s1", name: "Chloé Martin", gender: "F" },
        { id: "s2", name: "Noah Fournier", gender: "M" },
        { id: "s3", name: "Léa Bonvin", gender: "F" },
        { id: "s4", name: "Lucas Rey", gender: "M" },
        { id: "s5", name: "Emma Constantin", gender: "F" },
        { id: "s6", name: "Liam Bagnoud", gender: "M" },
        { id: "s7", name: "Mia Roux", gender: "F" },
        { id: "s8", name: "Gabriel Zufferey", gender: "M" },
        { id: "s9", name: "Zoé Favre", gender: "F" },
        { id: "s10", name: "Thomas Clivaz", gender: "M" },
        { id: "s11", name: "Camille Schmid", gender: "F" },
        { id: "s12", name: "Nathan Dubuis", gender: "M" },
        { id: "s13", name: "Sarah Imboden", gender: "F" },
        { id: "s14", name: "Maxime Bumann", gender: "M" },
        { id: "s15", name: "Éléonore Voirol", gender: "F" },
        { id: "s16", name: "Julien Anthamatten", gender: "M" },
        { id: "s17", name: "Alice Morard", gender: "F" },
        { id: "s18", name: "Samuel Sierro", gender: "M" },
        { id: "s19", name: "Clara Germanier", gender: "F" },
        { id: "s20", name: "Ethan Mayor", gender: "M" }
    ];

    // ÉTAT GLOBAL DE L'APPLICATION
    let state = {
        students: [],          // [{ id, name, gender: 'F'|'M'|'U' }]
        mode: 'teamsCount',    // 'teamsCount' | 'teamSize'
        targetCount: 4,        // Nombre d'équipes ou taille selon le mode
        balanceGender: true,
        namingTheme: 'valais_fauna',
        rules: [],             // [{ id, type: 'separate'|'associate', studentAId, studentBId }]
        teams: []              // [{ id, name, color, members: [studentObj, ...] }]
    };

    let transferActiveStudentId = null;

    // DOM ELEMENTS
    const badgeTotalStudents = document.getElementById('badgeTotalStudents');
    const badgeGirlsCount = document.getElementById('badgeGirlsCount');
    const badgeBoysCount = document.getElementById('badgeBoysCount');
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const rosterTextInput = document.getElementById('rosterTextInput');
    const importTextBtn = document.getElementById('importTextBtn');
    const studentsChipsWrapper = document.getElementById('studentsChipsWrapper');
    const chipsCountText = document.getElementById('chipsCountText');
    const loadSampleBtn = document.getElementById('loadSampleBtn');
    const clearAllRosterBtn = document.getElementById('clearAllRosterBtn');

    const modeByCountBtn = document.getElementById('modeByCountBtn');
    const modeBySizeBtn = document.getElementById('modeBySizeBtn');
    const stepperLabel = document.getElementById('stepperLabel');
    const stepperInput = document.getElementById('stepperInput');
    const stepperDecBtn = document.getElementById('stepperDecBtn');
    const stepperIncBtn = document.getElementById('stepperIncBtn');
    const stepperSummaryText = document.getElementById('stepperSummaryText');
    const balanceGenderToggle = document.getElementById('balanceGenderToggle');
    const teamNamingThemeSelect = document.getElementById('teamNamingThemeSelect');

    const rulesAccordionHeader = document.getElementById('rulesAccordionHeader');
    const rulesAccordionBody = document.getElementById('rulesAccordionBody');
    const rulesCountBadge = document.getElementById('rulesCountBadge');
    const ruleStudentASelect = document.getElementById('ruleStudentASelect');
    const ruleStudentBSelect = document.getElementById('ruleStudentBSelect');
    const addSeparateRuleBtn = document.getElementById('addSeparateRuleBtn');
    const addAssocRuleBtn = document.getElementById('addAssocRuleBtn');
    const rulesListWrapper = document.getElementById('rulesListWrapper');

    const generateTeamsBtn = document.getElementById('generateTeamsBtn');
    const resultsSection = document.getElementById('resultsSection');
    const resultsTitleText = document.getElementById('resultsTitleText');
    const teamsGrid = document.getElementById('teamsGrid');
    const shuffleAgainBtn = document.getElementById('shuffleAgainBtn');
    const copyClipboardBtn = document.getElementById('copyClipboardBtn');
    const printCardsBtn = document.getElementById('printCardsBtn');
    const exportCsvBtn = document.getElementById('exportCsvBtn');

    const transferModal = document.getElementById('transferModal');
    const closeTransferModalBtn = document.getElementById('closeTransferModalBtn');
    const transferStudentName = document.getElementById('transferStudentName');
    const modalTeamList = document.getElementById('modalTeamList');

    // ============================================================
    // 1. GESTION DES ÉLÈVES & PARSING DU ROSTER
    // ============================================================

    function createStudent(name, gender = 'U') {
        const cleanedName = String(name || '').trim();
        const id = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
        let g = (gender || '').trim().toUpperCase();
        if (g === 'G' || g === 'GARÇON' || g === 'GARCON' || g === 'MALE' || g === 'BOY') g = 'M';
        else if (g === 'FILLE' || g === 'FEMALE' || g === 'GIRL') g = 'F';
        if (g !== 'F' && g !== 'M') g = 'U';
        return { id, name: cleanedName, gender: g };
    }

    function parseGenderFromNameString(rawString) {
        let name = String(rawString || '').trim();
        let gender = 'U';

        // Détecte les suffixes de genre (F), (G), (M), (Fille), (Garçon), , F, , G, , M, [F], [G], [M]
        const genderRegex = /[\(\[\,\;\s]+(Fille|Gar[çc]on|[FfMmGg])[\)\]\s]*$/i;
        const match = name.match(genderRegex);
        if (match) {
            const token = match[1].toUpperCase();
            gender = (token === 'F' || token === 'FILLE') ? 'F' : 'M';
            name = name.replace(genderRegex, '').trim();
        }
        return { name, gender };
    }

    function addStudentsToList(newItems) {
        let countAdded = 0;
        newItems.forEach(item => {
            const parsed = parseGenderFromNameString(typeof item === 'string' ? item : item.name);
            const finalName = parsed.name;
            const finalGender = (item.gender && item.gender !== 'U') ? item.gender : parsed.gender;

            if (finalName.length >= 2) {
                // Évite les doublons stricts exacts
                const exists = state.students.some(s => s.name.toLowerCase() === finalName.toLowerCase());
                if (!exists) {
                    state.students.push(createStudent(finalName, finalGender));
                    countAdded++;
                }
            }
        });

        updateRosterUI();
        saveState();
        return countAdded;
    }

    function removeStudent(studentId) {
        state.students = state.students.filter(s => s.id !== studentId);
        // Supprimer les règles associées à cet élève
        state.rules = state.rules.filter(r => r.studentAId !== studentId && r.studentBId !== studentId);
        // Mettre à jour les équipes existantes
        state.teams.forEach(t => {
            t.members = t.members.filter(m => m.id !== studentId);
        });
        updateRosterUI();
        renderTeams();
        saveState();
    }

    function toggleStudentGender(studentId) {
        const s = state.students.find(el => el.id === studentId);
        if (!s) return;
        if (s.gender === 'U') s.gender = 'F';
        else if (s.gender === 'F') s.gender = 'M';
        else s.gender = 'U';

        // Synchroniser avec les équipes existantes
        state.teams.forEach(t => {
            const m = t.members.find(mem => mem.id === studentId);
            if (m) m.gender = s.gender;
        });

        updateRosterUI();
        renderTeams();
        saveState();
        if (typeof window.playSound === 'function') window.playSound('click');
    }

    function updateRosterUI() {
        const total = state.students.length;
        const girls = state.students.filter(s => s.gender === 'F').length;
        const boys = state.students.filter(s => s.gender === 'M').length;

        badgeTotalStudents.textContent = total + (total > 1 ? ' élèves' : ' élève');
        badgeGirlsCount.textContent = girls + ' F';
        badgeBoysCount.textContent = boys + ' G';
        chipsCountText.textContent = total;

        // Mettre à jour le résumé du stepper
        updateStepperSummary();

        // Rafraîchir les options des menus de règles
        populateRuleSelects();

        // Vider et réinjecter les chips
        studentsChipsWrapper.replaceChildren();

        if (state.students.length === 0) {
            const emptyMsg = document.createElement('div');
            emptyMsg.style.cssText = 'color: var(--text-muted); font-size: 0.8rem; padding: 10px; text-align: center; width: 100%;';
            emptyMsg.textContent = "Aucun élève dans la classe. Importez un fichier ou collez une liste ci-dessus.";
            studentsChipsWrapper.appendChild(emptyMsg);
            return;
        }

        state.students.forEach(student => {
            const chip = document.createElement('div');
            chip.className = 'student-chip';
            chip.dataset.studentId = student.id;

            const avatar = document.createElement('div');
            avatar.className = 'avatar-circle';
            const initials = student.name.split(/\s+/).map(w => w.charAt(0)).slice(0, 2).join('');
            avatar.textContent = initials || '?';

            const nameSpan = document.createElement('span');
            nameSpan.textContent = student.name;

            const genderBadge = document.createElement('span');
            genderBadge.className = 'gender-badge ' + student.gender.toLowerCase();
            genderBadge.textContent = student.gender === 'F' ? 'F' : (student.gender === 'M' ? 'G' : '–');
            genderBadge.title = "Cliquer pour changer le genre (F / G / Indéfini)";
            genderBadge.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleStudentGender(student.id);
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'chip-delete-btn';
            delBtn.setAttribute('aria-label', 'Supprimer ' + student.name);
            const delIcon = document.createElement('i');
            delIcon.setAttribute('data-fa', 'xmark');
            delIcon.style.cssText = 'width:12px;height:12px;';
            delBtn.appendChild(delIcon);
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeStudent(student.id);
            });

            chip.appendChild(avatar);
            chip.appendChild(nameSpan);
            chip.appendChild(genderBadge);
            chip.appendChild(delBtn);

            studentsChipsWrapper.appendChild(chip);
        });

        if (window.fa && typeof window.fa.createIcons === 'function') {
            window.fa.createIcons();
        }
    }

    function populateRuleSelects() {
        const prevA = ruleStudentASelect.value;
        const prevB = ruleStudentBSelect.value;

        ruleStudentASelect.replaceChildren();
        ruleStudentBSelect.replaceChildren();

        const defOptA = document.createElement('option');
        defOptA.value = '';
        defOptA.textContent = 'Sélectionner élève 1...';
        ruleStudentASelect.appendChild(defOptA);

        const defOptB = document.createElement('option');
        defOptB.value = '';
        defOptB.textContent = 'Sélectionner élève 2...';
        ruleStudentBSelect.appendChild(defOptB);

        const sorted = [...state.students].sort((a, b) => a.name.localeCompare(b.name, 'fr'));

        sorted.forEach(s => {
            const optA = document.createElement('option');
            optA.value = s.id;
            optA.textContent = s.name + (s.gender !== 'U' ? ` (${s.gender})` : '');
            ruleStudentASelect.appendChild(optA);

            const optB = document.createElement('option');
            optB.value = s.id;
            optB.textContent = s.name + (s.gender !== 'U' ? ` (${s.gender})` : '');
            ruleStudentBSelect.appendChild(optB);
        });

        if (prevA && state.students.some(s => s.id === prevA)) ruleStudentASelect.value = prevA;
        if (prevB && state.students.some(s => s.id === prevB)) ruleStudentBSelect.value = prevB;
    }

    // ============================================================
    // 2. GESTION DU FICHIER & IMPORTATION
    // ============================================================

    function processUploadedFile(file) {
        if (!file) return;
        const fileName = file.name || '';
        const isExcel = /\.(xlsx|xls)$/i.test(fileName);

        const reader = new FileReader();

        if (isExcel) {
            reader.onload = function (e) {
                try {
                    const buffer = e.target.result;
                    let extractedStudents = [];
                    if (typeof RosterImport !== 'undefined' && RosterImport.parseRosterWithGender) {
                        extractedStudents = RosterImport.parseRosterWithGender(buffer);
                    } else if (typeof RosterImport !== 'undefined' && RosterImport.parseRosterContent) {
                        extractedStudents = RosterImport.parseRosterContent(buffer);
                    }
                    if (extractedStudents.length > 0) {
                        const added = addStudentsToList(extractedStudents);
                        if (typeof showToast === 'function') {
                            showToast(`${added} élève(s) importé(s) depuis le tableur`, 'success');
                        }
                    } else {
                        if (typeof showToast === 'function') {
                            showToast("Aucun prénom détecté dans le fichier", 'warn');
                        }
                    }
                } catch (err) {
                    console.error('Erreur lecture XLSX:', err);
                    if (typeof showToast === 'function') showToast("Erreur lors de la lecture du fichier Excel", 'error');
                }
            };
            reader.readAsArrayBuffer(file);
        } else {
            reader.onload = function (e) {
                try {
                    const text = e.target.result;
                    let extractedStudents = [];
                    if (typeof RosterImport !== 'undefined' && RosterImport.parseRosterWithGender) {
                        extractedStudents = RosterImport.parseRosterWithGender(text);
                    } else if (typeof RosterImport !== 'undefined' && RosterImport.parseRosterContent) {
                        extractedStudents = RosterImport.parseRosterContent(text);
                    } else {
                        extractedStudents = text.split(/[\r\n,;]+/).map(s => s.trim()).filter(Boolean);
                    }
                    if (extractedStudents.length > 0) {
                        const added = addStudentsToList(extractedStudents);
                        if (typeof showToast === 'function') {
                            showToast(`${added} élève(s) importé(s)`, 'success');
                        }
                    } else {
                        if (typeof showToast === 'function') showToast("Aucun élève trouvé dans le fichier", 'warn');
                    }
                } catch (err) {
                    console.error('Erreur lecture texte:', err);
                    if (typeof showToast === 'function') showToast("Erreur lors de la lecture du fichier", 'error');
                }
            };
            reader.readAsText(file, 'utf-8');
        }
    }

    // Drag and drop events for file dropzone
    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
        }
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
            processUploadedFile(file);
            fileInput.value = '';
        }
    });

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        });
    });

    dropZone.addEventListener('drop', (e) => {
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) {
            processUploadedFile(file);
        }
    });

    // Bouton Importer la saisie texte
    importTextBtn.addEventListener('click', () => {
        const text = rosterTextInput.value;
        if (!text.trim()) {
            if (typeof showToast === 'function') showToast("Veuillez d'abord coller ou écrire des prénoms", 'warn');
            return;
        }
        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        let list = [];
        lines.forEach(line => {
            if (/[,\;]/.test(line)) {
                if (/^[^\,\;]+[,\;]\s*(?:[FfMmGg]|Fille|Gar[çc]on)$/i.test(line)) {
                    list.push(line);
                } else {
                    const parts = line.split(/[,\;]+/).map(s => s.trim()).filter(Boolean);
                    list.push(...parts);
                }
            } else {
                list.push(line);
            }
        });
        const added = addStudentsToList(list);
        rosterTextInput.value = '';
        if (typeof showToast === 'function') {
            showToast(`${added} élève(s) ajouté(s)`, 'success');
        }
        if (typeof window.playSound === 'function') window.playSound('click');
    });

    // Classe exemple rapide
    loadSampleBtn.addEventListener('click', () => {
        state.students = SAMPLE_STUDENTS.map(s => ({ ...s }));
        // Ajout d'une règle d'exemple intelligente
        state.rules = [
            { id: 'r1', type: 'separate', studentAId: 's2', studentBId: 's4' }, // Noah et Lucas séparés
            { id: 'r2', type: 'associate', studentAId: 's1', studentBId: 's9' }  // Chloé et Zoé associées
        ];
        updateRosterUI();
        renderRulesList();
        saveState();
        if (typeof showToast === 'function') {
            showToast("Classe exemple de 20 élèves chargée !", 'success');
        }
        if (typeof window.playSound === 'function') window.playSound('success');
    });

    // Vider toute la classe
    clearAllRosterBtn.addEventListener('click', () => {
        if (state.students.length === 0) return;
        state.students = [];
        state.rules = [];
        state.teams = [];
        updateRosterUI();
        renderRulesList();
        renderTeams();
        saveState();
        if (typeof showToast === 'function') showToast("Liste des élèves vidée", 'info');
        if (typeof window.playSound === 'function') window.playSound('click');
    });

    // ============================================================
    // 3. PARAMÈTRES DE CONSTITUTION & STEPPER
    // ============================================================

    function updateStepperSummary() {
        const total = state.students.length;
        const val = Math.max(1, parseInt(stepperInput.value, 10) || 1);

        if (state.mode === 'teamsCount') {
            stepperLabel.textContent = "Nombre d'équipes souhaité";
            if (total === 0) {
                stepperSummaryText.textContent = `Soit ${val} équipes prévues`;
            } else {
                const effectiveK = Math.min(total, val);
                const approx = Math.max(1, Math.round(total / effectiveK));
                stepperSummaryText.textContent = (val > total)
                    ? `${effectiveK} équipes possibles (~${approx} élève/équipe)`
                    : `Soit ~${approx} élèves par équipe`;
            }
        } else {
            stepperLabel.textContent = "Taille des équipes (élèves par groupe)";
            if (total === 0) {
                stepperSummaryText.textContent = `Équipes de ${val} élèves`;
            } else {
                const numTeams = Math.max(1, Math.round(total / val));
                stepperSummaryText.textContent = `Donnera ~${numTeams} équipe(s)`;
            }
        }
    }

    modeByCountBtn.addEventListener('click', () => {
        state.mode = 'teamsCount';
        modeByCountBtn.classList.add('active');
        modeByCountBtn.setAttribute('aria-selected', 'true');
        modeBySizeBtn.classList.remove('active');
        modeBySizeBtn.setAttribute('aria-selected', 'false');
        if (parseInt(stepperInput.value, 10) > 15) stepperInput.value = 4;
        state.targetCount = parseInt(stepperInput.value, 10) || 4;
        updateStepperSummary();
        saveState();
        if (typeof window.playSound === 'function') window.playSound('click');
    });

    modeBySizeBtn.addEventListener('click', () => {
        state.mode = 'teamSize';
        modeBySizeBtn.classList.add('active');
        modeBySizeBtn.setAttribute('aria-selected', 'true');
        modeByCountBtn.classList.remove('active');
        modeByCountBtn.setAttribute('aria-selected', 'false');
        stepperInput.value = 4;
        state.targetCount = 4;
        updateStepperSummary();
        saveState();
        if (typeof window.playSound === 'function') window.playSound('click');
    });

    stepperIncBtn.addEventListener('click', () => {
        let v = parseInt(stepperInput.value, 10) || 1;
        if (v < 50) {
            stepperInput.value = v + 1;
            state.targetCount = v + 1;
            updateStepperSummary();
            saveState();
            if (typeof window.playSound === 'function') window.playSound('click');
        }
    });

    stepperDecBtn.addEventListener('click', () => {
        let v = parseInt(stepperInput.value, 10) || 1;
        if (v > 1) {
            stepperInput.value = v - 1;
            state.targetCount = v - 1;
            updateStepperSummary();
            saveState();
            if (typeof window.playSound === 'function') window.playSound('click');
        }
    });

    stepperInput.addEventListener('change', () => {
        let v = parseInt(stepperInput.value, 10) || 1;
        if (v < 1) v = 1;
        if (v > 50) v = 50;
        stepperInput.value = v;
        state.targetCount = v;
        updateStepperSummary();
        saveState();
    });

    balanceGenderToggle.addEventListener('change', () => {
        state.balanceGender = balanceGenderToggle.checked;
        saveState();
    });

    teamNamingThemeSelect.addEventListener('change', () => {
        state.namingTheme = teamNamingThemeSelect.value;
        saveState();
    });

    // ============================================================
    // 4. ACCORDÉON & RÈGLES DE SÉPARATION ET D'ASSOCIATION
    // ============================================================

    rulesAccordionHeader.addEventListener('click', () => {
        const isExpanded = rulesAccordionBody.style.display !== 'none';
        rulesAccordionBody.style.display = isExpanded ? 'none' : 'flex';
        rulesAccordionHeader.setAttribute('aria-expanded', String(!isExpanded));
        const arrow = document.getElementById('accordionArrow');
        if (arrow) {
            arrow.setAttribute('data-fa', isExpanded ? 'chevron-down' : 'chevron-up');
            if (window.fa && typeof window.fa.createIcons === 'function') window.fa.createIcons();
        }
    });

    function addRule(type) {
        const idA = ruleStudentASelect.value;
        const idB = ruleStudentBSelect.value;

        if (!idA || !idB) {
            if (typeof showToast === 'function') showToast("Veuillez sélectionner deux élèves", 'warn');
            return;
        }
        if (idA === idB) {
            if (typeof showToast === 'function') showToast("Veuillez choisir deux élèves différents", 'warn');
            return;
        }

        // Vérifier si cette règle existe déjà
        const exists = state.rules.some(r =>
            (r.studentAId === idA && r.studentBId === idB) ||
            (r.studentAId === idB && r.studentBId === idA)
        );
        if (exists) {
            if (typeof showToast === 'function') showToast("Une règle existe déjà pour ce binôme", 'info');
            return;
        }

        const newRule = {
            id: 'r_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5),
            type,
            studentAId: idA,
            studentBId: idB
        };

        state.rules.push(newRule);
        renderRulesList();
        saveState();

        if (typeof showToast === 'function') {
            showToast(type === 'separate' ? "Règle de séparation ajoutée" : "Règle d'association ajoutée", 'success');
        }
        if (typeof window.playSound === 'function') window.playSound('click');
    }

    addSeparateRuleBtn.addEventListener('click', () => addRule('separate'));
    addAssocRuleBtn.addEventListener('click', () => addRule('associate'));

    function removeRule(ruleId) {
        state.rules = state.rules.filter(r => r.id !== ruleId);
        renderRulesList();
        saveState();
    }

    function renderRulesList() {
        rulesCountBadge.textContent = state.rules.length;
        rulesListWrapper.replaceChildren();

        if (state.rules.length === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'font-size: 0.78rem; color: var(--text-muted); width: 100%;';
            empty.textContent = "Aucune règle définie pour l'instant.";
            rulesListWrapper.appendChild(empty);
            return;
        }

        state.rules.forEach(rule => {
            const studentA = state.students.find(s => s.id === rule.studentAId);
            const studentB = state.students.find(s => s.id === rule.studentBId);
            if (!studentA || !studentB) return;

            const chip = document.createElement('div');
            chip.className = `rule-chip ${rule.type}`;

            const icon = document.createElement('i');
            icon.setAttribute('data-fa', rule.type === 'separate' ? 'ban' : 'hand-holding-heart');
            icon.style.cssText = 'width: 11px; height: 11px;';

            const textSpan = document.createElement('span');
            if (rule.type === 'separate') {
                textSpan.textContent = `Séparer : ${studentA.name} ✕ ${studentB.name}`;
            } else {
                textSpan.textContent = `Associer : ${studentA.name} + ${studentB.name}`;
            }

            const delBtn = document.createElement('button');
            delBtn.className = 'chip-delete-btn';
            delBtn.setAttribute('aria-label', 'Supprimer cette règle');
            const delIcon = document.createElement('i');
            delIcon.setAttribute('data-fa', 'xmark');
            delIcon.style.cssText = 'width:11px;height:11px;';
            delBtn.appendChild(delIcon);
            delBtn.addEventListener('click', () => removeRule(rule.id));

            chip.appendChild(icon);
            chip.appendChild(textSpan);
            chip.appendChild(delBtn);

            rulesListWrapper.appendChild(chip);
        });

        if (window.fa && typeof window.fa.createIcons === 'function') {
            window.fa.createIcons();
        }
    }

    // ============================================================
    // 5. MOTEUR INTELLIGENT DE GÉNÉRATION D'ÉQUIPES
    // ============================================================

    function shuffleArray(arr) {
        const res = [...arr];
        for (let i = res.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [res[i], res[j]] = [res[j], res[i]];
        }
        return res;
    }

    function generateTeamsAlgorithm() {
        const totalStudents = state.students.length;
        if (totalStudents === 0) {
            if (typeof showToast === 'function') showToast("Veuillez d'abord ajouter des élèves dans la classe", 'warn');
            return false;
        }

        // 1. Calculer le nombre cible d'équipes k
        let k = 1;
        const target = parseInt(stepperInput.value, 10) || 1;
        if (state.mode === 'teamsCount') {
            k = Math.max(1, Math.min(totalStudents, target));
        } else {
            // Mode taille d'équipe
            const teamSize = Math.max(1, target);
            k = Math.max(1, Math.round(totalStudents / teamSize));
            if (k > totalStudents) k = totalStudents;
        }

        // 2. Fusionner les élèves ayant des règles d'association (Composantes connexes)
        const parent = {};
        state.students.forEach(s => { parent[s.id] = s.id; });
        function find(i) {
            if (parent[i] === i) return i;
            return parent[i] = find(parent[i]);
        }
        function union(i, j) {
            const rootI = find(i);
            const rootJ = find(j);
            if (rootI !== rootJ) parent[rootI] = rootJ;
        }

        state.rules.filter(r => r.type === 'associate').forEach(r => {
            if (parent[r.studentAId] && parent[r.studentBId]) {
                union(r.studentAId, r.studentBId);
            }
        });

        // Regrouper par clusters associés
        const clustersMap = {};
        state.students.forEach(s => {
            const root = find(s.id);
            if (!clustersMap[root]) clustersMap[root] = [];
            clustersMap[root].push(s);
        });
        const clusters = Object.values(clustersMap);

        // 3. Matrice de séparation
        const separationMatrix = new Set();
        state.rules.filter(r => r.type === 'separate').forEach(r => {
            separationMatrix.add(`${r.studentAId}|${r.studentBId}`);
            separationMatrix.add(`${r.studentBId}|${r.studentAId}`);
        });

        // Vérifier si une séparation est violée à l'intérieur d'un même groupe associé
        let internalConflict = false;
        for (const cluster of clusters) {
            for (let i = 0; i < cluster.length; i++) {
                for (let j = i + 1; j < cluster.length; j++) {
                    if (separationMatrix.has(`${cluster[i].id}|${cluster[j].id}`)) {
                        internalConflict = true;
                        break;
                    }
                }
            }
        }
        if (internalConflict) {
            if (typeof showToast === 'function') {
                showToast("Attention : une règle d'association entre en conflit direct avec une règle de séparation.", 'warn');
            }
        }

        // 4. Calcul des capacités & proportions de genre idéales de la classe
        const baseCapacity = Math.floor(totalStudents / k);
        const extraStudents = totalStudents % k; // Les 'extraStudents' premières équipes ont baseCapacity + 1
        const totalGirls = state.students.filter(s => s.gender === 'F').length;
        const totalBoys = state.students.filter(s => s.gender === 'M').length;
        const targetGirlsPerTeam = totalGirls / k;
        const targetBoysPerTeam = totalBoys / k;

        // 5. Recherche heuristique avec plusieurs permutations aléatoires
        const NUM_ATTEMPTS = 120;
        let bestAssignment = null;
        let bestScore = Infinity;

        for (let attempt = 0; attempt < NUM_ATTEMPTS; attempt++) {
            const currentTeams = Array.from({ length: k }, () => []);
            let shuffledClusters = shuffleArray(clusters);

            // Si la parité de genre est requise, placer d'abord les plus gros clusters
            if (state.balanceGender) {
                shuffledClusters.sort((a, b) => b.length - a.length);
            }

            // Distribution gloutonne avec pénalités
            for (const cluster of shuffledClusters) {
                let bestTeamIdx = 0;
                let bestTeamPenalty = Infinity;

                for (let t = 0; t < k; t++) {
                    const team = currentTeams[t];
                    let penalty = 0;

                    // Pénalité de taille (dépasser la taille moyenne)
                    const maxAllowed = (t < extraStudents) ? baseCapacity + 1 : baseCapacity;
                    if (team.length + cluster.length > maxAllowed) {
                        penalty += (team.length + cluster.length - maxAllowed) * 80;
                    }

                    // Pénalité de séparation (interdiction stricte)
                    for (const member of cluster) {
                        for (const existing of team) {
                            if (separationMatrix.has(`${member.id}|${existing.id}`)) {
                                penalty += 5000;
                            }
                        }
                    }

                    // Pénalité d'équilibre de genre proportionnel à l'effectif réel F/G de la classe
                    if (state.balanceGender) {
                        const newGirls = team.filter(m => m.gender === 'F').length + cluster.filter(c => c.gender === 'F').length;
                        const newBoys = team.filter(m => m.gender === 'M').length + cluster.filter(c => c.gender === 'M').length;
                        penalty += (Math.abs(newGirls - targetGirlsPerTeam) + Math.abs(newBoys - targetBoysPerTeam)) * 12;
                    }

                    if (penalty < bestTeamPenalty) {
                        bestTeamPenalty = penalty;
                        bestTeamIdx = t;
                    }
                }

                // Assigner le cluster à la meilleure équipe
                currentTeams[bestTeamIdx].push(...cluster);
            }

            // Évaluer le score global de cette tentative
            let totalScore = 0;
            for (let t = 0; t < k; t++) {
                const team = currentTeams[t];
                for (let i = 0; i < team.length; i++) {
                    for (let j = i + 1; j < team.length; j++) {
                        if (separationMatrix.has(`${team[i].id}|${team[j].id}`)) {
                            totalScore += 10000;
                        }
                    }
                }
                const idealSize = (t < extraStudents) ? baseCapacity + 1 : baseCapacity;
                totalScore += Math.abs(team.length - idealSize) * 200;

                if (state.balanceGender) {
                    const gCount = team.filter(m => m.gender === 'F').length;
                    const bCount = team.filter(m => m.gender === 'M').length;
                    totalScore += (Math.abs(gCount - targetGirlsPerTeam) + Math.abs(bCount - targetBoysPerTeam)) * 15;
                }
            }

            if (totalScore < bestScore) {
                bestScore = totalScore;
                bestAssignment = currentTeams;
                if (bestScore < 0.01) break; // Solution optimale trouvée
            }
        }

        // 6. Attribution des noms d'équipes uniques et couleurs
        const themeNames = TEAM_THEMES[state.namingTheme] || TEAM_THEMES.valais_fauna;
        const newTeams = [];

        for (let i = 0; i < k; i++) {
            let teamName;
            if (state.namingTheme === 'numbers') {
                teamName = `Groupe ${i + 1}`;
            } else if (state.namingTheme === 'islands') {
                teamName = `Îlot ${i + 1}`;
            } else if (i < themeNames.length) {
                teamName = themeNames[i];
            } else {
                const base = themeNames[i % themeNames.length] || `Équipe`;
                teamName = `${base} #${Math.floor(i / themeNames.length) + 1}`;
            }
            const color = ACCENT_COLORS[i % ACCENT_COLORS.length];
            const members = bestAssignment[i] || [];

            newTeams.push({
                id: 'team_' + (i + 1),
                name: teamName,
                color,
                members
            });
        }

        state.teams = newTeams;
        renderTeams();
        saveState();

        const hasSeparationConflict = internalConflict || bestScore >= 10000;
        const hasEmptyTeam = newTeams.some(t => t.members.length === 0);

        if (hasSeparationConflict || hasEmptyTeam) {
            if (typeof window.playSound === 'function') window.playSound('error');
            if (typeof showToast === 'function') {
                const msg = hasSeparationConflict
                    ? "Attention : impossible de satisfaire toutes les règles de séparation avec ce nombre d'équipes."
                    : "Attention : certaines équipes sont vides en raison d'associations trop larges.";
                showToast(msg, 'warn');
            }
        } else {
            if (typeof window.playSound === 'function') window.playSound('success');
            if (typeof launchConfetti === 'function') {
                launchConfetti();
            } else if (typeof window.confetti === 'function') {
                window.confetti();
            }
            if (typeof showToast === 'function') {
                showToast(`${k} équipes générées avec succès !`, 'success');
            }
        }
        return true;
    }

    generateTeamsBtn.addEventListener('click', generateTeamsAlgorithm);
    shuffleAgainBtn.addEventListener('click', generateTeamsAlgorithm);

    // ============================================================
    // 6. AFFICHAGE DES ÉQUIPES & GLISSER-DÉPOSER
    // ============================================================

    function renderTeams() {
        if (!state.teams || state.teams.length === 0) {
            resultsSection.style.display = 'none';
            return;
        }

        resultsSection.style.display = 'flex';
        resultsTitleText.textContent = `Équipes constituées (${state.teams.length})`;
        teamsGrid.replaceChildren();

        state.teams.forEach((team, teamIndex) => {
            const card = document.createElement('div');
            card.className = 'team-card';
            card.dataset.teamIndex = teamIndex;
            card.style.borderColor = team.color + '40';

            // Drag & drop dropzone
            card.addEventListener('dragover', (e) => {
                e.preventDefault();
                card.classList.add('drag-over');
            });
            card.addEventListener('dragleave', () => {
                card.classList.remove('drag-over');
            });
            card.addEventListener('drop', (e) => {
                e.preventDefault();
                card.classList.remove('drag-over');
                const studentId = e.dataTransfer.getData('text/plain');
                if (studentId) {
                    moveStudentToTeam(studentId, teamIndex);
                }
            });

            // HEADER DE L'ÉQUIPE
            const header = document.createElement('div');
            header.className = 'team-header';

            const titleGroup = document.createElement('div');
            titleGroup.className = 'team-title-group';

            const dot = document.createElement('div');
            dot.className = 'team-color-dot';
            dot.style.background = team.color;

            const titleSpan = document.createElement('span');
            titleSpan.className = 'team-title';
            titleSpan.contentEditable = 'true';
            titleSpan.spellcheck = false;
            titleSpan.textContent = team.name;
            titleSpan.title = "Cliquer pour renommer l'équipe";
            titleSpan.addEventListener('blur', () => {
                team.name = titleSpan.textContent.trim() || `Équipe ${teamIndex + 1}`;
                saveState();
            });
            titleSpan.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    titleSpan.blur();
                }
            });

            titleGroup.appendChild(dot);
            titleGroup.appendChild(titleSpan);

            const metaGroup = document.createElement('div');
            metaGroup.className = 'team-meta-badges';

            const girls = team.members.filter(m => m.gender === 'F').length;
            const boys = team.members.filter(m => m.gender === 'M').length;

            const countBadge = document.createElement('span');
            countBadge.textContent = `${team.members.length} élève${team.members.length > 1 ? 's' : ''}`;
            metaGroup.appendChild(countBadge);

            if (girls > 0 || boys > 0) {
                const genderBadge = document.createElement('span');
                genderBadge.textContent = `· ${girls}F / ${boys}G`;
                metaGroup.appendChild(genderBadge);
            }

            header.appendChild(titleGroup);
            header.appendChild(metaGroup);

            // CORPS AVEC ÉLÈVES
            const body = document.createElement('div');
            body.className = 'team-body';

            if (team.members.length === 0) {
                const empty = document.createElement('div');
                empty.style.cssText = 'color: var(--text-muted); font-size: 0.8rem; text-align: center; padding: 20px;';
                empty.textContent = "Aucun élève (glissez un élève ici)";
                body.appendChild(empty);
            } else {
                team.members.forEach(member => {
                    const item = document.createElement('div');
                    item.className = 'team-member-item';
                    item.draggable = true;
                    item.dataset.studentId = member.id;

                    item.addEventListener('dragstart', (e) => {
                        item.classList.add('dragging');
                        e.dataTransfer.setData('text/plain', member.id);
                    });

                    item.addEventListener('dragend', () => {
                        item.classList.remove('dragging');
                    });

                    const left = document.createElement('div');
                    left.className = 'member-left';

                    const handle = document.createElement('span');
                    handle.className = 'member-drag-handle';
                    const handleIcon = document.createElement('i');
                    handleIcon.setAttribute('data-fa', 'arrows-up-down-left-right');
                    handle.appendChild(handleIcon);

                    const avatar = document.createElement('div');
                    avatar.className = 'avatar-circle';
                    avatar.style.background = team.color;
                    const inits = member.name.split(/\s+/).map(w => w.charAt(0)).slice(0, 2).join('');
                    avatar.textContent = inits || '?';

                    const name = document.createElement('span');
                    name.className = 'member-name';
                    name.textContent = member.name;

                    left.appendChild(handle);
                    left.appendChild(avatar);
                    left.appendChild(name);

                    const right = document.createElement('div');
                    right.className = 'member-right';

                    if (member.gender && member.gender !== 'U') {
                        const gb = document.createElement('span');
                        gb.className = 'gender-badge ' + member.gender.toLowerCase();
                        gb.textContent = member.gender === 'F' ? 'F' : 'G';
                        right.appendChild(gb);
                    }

                    // Bouton transfert sur tablette / mobile
                    const transBtn = document.createElement('button');
                    transBtn.className = 'transfer-btn';
                    transBtn.setAttribute('aria-label', `Déplacer ${member.name}`);
                    transBtn.title = "Déplacer vers une autre équipe";
                    const transIcon = document.createElement('i');
                    transIcon.setAttribute('data-fa', 'arrow-right-arrow-left');
                    transBtn.appendChild(transIcon);
                    transBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        openTransferModal(member.id, member.name);
                    });
                    right.appendChild(transBtn);

                    item.appendChild(left);
                    item.appendChild(right);
                    body.appendChild(item);
                });
            }

            // ZONE D'ÉTIQUETTES DE RÔLES À L'IMPRESSION
            const printBox = document.createElement('div');
            printBox.className = 'print-roles-box';
            const rolesTitle = document.createElement('strong');
            rolesTitle.textContent = "Rôles dans l'îlot :";
            const rolesGrid = document.createElement('div');
            rolesGrid.className = 'print-roles-grid';
            ['[ ] Porte-parole', '[ ] Gardien du temps', '[ ] Secrétaire', '[ ] Matériel'].forEach(label => {
                const s = document.createElement('span');
                s.textContent = label;
                rolesGrid.appendChild(s);
            });
            printBox.appendChild(rolesTitle);
            printBox.appendChild(rolesGrid);
            body.appendChild(printBox);

            card.appendChild(header);
            card.appendChild(body);
            teamsGrid.appendChild(card);
        });

        if (window.fa && typeof window.fa.createIcons === 'function') {
            window.fa.createIcons();
        }
    }

    function moveStudentToTeam(studentId, targetTeamIndex) {
        let movedStudent = null;

        // Trouver et retirer l'élève de son équipe actuelle
        state.teams.forEach(t => {
            const idx = t.members.findIndex(m => m.id === studentId);
            if (idx !== -1) {
                movedStudent = t.members.splice(idx, 1)[0];
            }
        });

        // Si pas trouvé dans les équipes, chercher dans la liste de classe
        if (!movedStudent) {
            movedStudent = state.students.find(s => s.id === studentId);
        }

        if (movedStudent && state.teams[targetTeamIndex]) {
            // Vérifier si déjà présent
            if (!state.teams[targetTeamIndex].members.some(m => m.id === studentId)) {
                state.teams[targetTeamIndex].members.push(movedStudent);
            }
            renderTeams();
            saveState();
            if (typeof window.playSound === 'function') window.playSound('click');
        }
    }

    // ============================================================
    // 7. MODAL DE TRANSFERT (TABLETTE / TBI)
    // ============================================================

    function openTransferModal(studentId, studentName) {
        transferActiveStudentId = studentId;
        transferStudentName.textContent = `Élève sélectionné(e) : ${studentName}`;
        modalTeamList.replaceChildren();

        state.teams.forEach((team, idx) => {
            const isCurrent = team.members.some(m => m.id === studentId);
            const btn = document.createElement('button');
            btn.className = 'modal-team-btn';
            const leftSpan = document.createElement('span');
            leftSpan.style.cssText = 'display:flex;align-items:center;gap:8px;';
            const colorDot = document.createElement('span');
            colorDot.style.cssText = 'width:10px;height:10px;border-radius:50%;display:inline-block;';
            colorDot.style.background = team.color;
            leftSpan.appendChild(colorDot);
            leftSpan.appendChild(document.createTextNode(team.name));
            const countSpan = document.createElement('span');
            countSpan.style.cssText = 'font-size:0.75rem;color:var(--text-muted);';
            countSpan.textContent = `${team.members.length} élève${team.members.length > 1 ? 's' : ''}${isCurrent ? ' (actuelle)' : ''}`;
            btn.appendChild(leftSpan);
            btn.appendChild(countSpan);
            if (isCurrent) {
                btn.style.opacity = '0.5';
                btn.disabled = true;
            } else {
                btn.addEventListener('click', () => {
                    moveStudentToTeam(studentId, idx);
                    closeTransferModal();
                });
            }
            modalTeamList.appendChild(btn);
        });

        transferModal.style.display = 'flex';
    }

    function closeTransferModal() {
        transferModal.style.display = 'none';
        transferActiveStudentId = null;
    }

    closeTransferModalBtn.addEventListener('click', closeTransferModal);
    transferModal.addEventListener('click', (e) => {
        if (e.target === transferModal) closeTransferModal();
    });

    // ============================================================
    // 8. ACTIONS D'EXPLOITATION (COPIER, IMPRIMER, CSV)
    // ============================================================

    copyClipboardBtn.addEventListener('click', () => {
        if (!state.teams || state.teams.length === 0) return;

        let text = `📋 COMPOSITION DES ÉQUIPES (${state.students.length} élèves — ${state.teams.length} équipes)\n\n`;

        state.teams.forEach((team, i) => {
            const girls = team.members.filter(m => m.gender === 'F').length;
            const boys = team.members.filter(m => m.gender === 'M').length;
            text += `🏆 ${team.name} (${team.members.length} élèves — ${girls}F, ${boys}G) :\n`;
            team.members.forEach(m => {
                const g = (m.gender && m.gender !== 'U') ? ` (${m.gender})` : '';
                text += `  • ${m.name}${g}\n`;
            });
            text += `\n`;
        });

        navigator.clipboard.writeText(text).then(() => {
            if (typeof showToast === 'function') {
                showToast("Composition des équipes copiée dans le presse-papier !", 'success');
            }
            if (typeof window.playSound === 'function') window.playSound('click');
        }).catch(() => {
            if (typeof showToast === 'function') showToast("Erreur lors de la copie", 'error');
        });
    });

    printCardsBtn.addEventListener('click', () => {
        if (typeof window.playSound === 'function') window.playSound('click');
        window.print();
    });

    exportCsvBtn.addEventListener('click', () => {
        if (!state.teams || state.teams.length === 0) return;

        let csv = '\uFEFFÉquipe;Nom de l\'élève;Genre\r\n';
        state.teams.forEach(team => {
            team.members.forEach(m => {
                const safeTeam = team.name.replace(/"/g, '""');
                const safeName = m.name.replace(/"/g, '""');
                csv += `"${safeTeam}";"${safeName}";"${m.gender || 'U'}"\r\n`;
            });
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Equipes_Classe_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (typeof showToast === 'function') {
            showToast("Fichier CSV téléchargé avec succès !", 'success');
        }
    });

    // ============================================================
    // 9. PERSISTANCE & CYCLE DE VIE (window.__onResetApp)
    // ============================================================

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.warn('Impossible de sauvegarder dans localStorage:', e);
        }
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.students)) {
                    state = {
                        students: parsed.students || [],
                        mode: parsed.mode || 'teamsCount',
                        targetCount: parsed.targetCount || 4,
                        balanceGender: parsed.balanceGender !== false,
                        namingTheme: parsed.namingTheme || 'valais_fauna',
                        rules: parsed.rules || [],
                        teams: parsed.teams || []
                    };

                    // Sync controls UI
                    stepperInput.value = state.targetCount;
                    balanceGenderToggle.checked = state.balanceGender;
                    teamNamingThemeSelect.value = state.namingTheme;

                    if (state.mode === 'teamsCount') {
                        modeByCountBtn.classList.add('active');
                        modeBySizeBtn.classList.remove('active');
                    } else {
                        modeBySizeBtn.classList.add('active');
                        modeByCountBtn.classList.remove('active');
                    }

                    updateRosterUI();
                    renderRulesList();
                    renderTeams();
                    return;
                }
            }
        } catch (e) {
            console.warn('Erreur lecture localStorage:', e);
        }

        // Initialisation par défaut si premier lancement
        updateRosterUI();
        renderRulesList();
    }

    // Universal App Reset hook for theme.js
    window.__onResetApp = function () {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) { }

        state.students.length = 0;
        state.rules.length = 0;
        state.teams.length = 0;
        state.mode = 'teamsCount';
        state.targetCount = 4;
        state.balanceGender = true;
        state.namingTheme = 'valais_fauna';

        stepperInput.value = 4;
        balanceGenderToggle.checked = true;
        teamNamingThemeSelect.value = 'valais_fauna';
        modeByCountBtn.classList.add('active');
        modeBySizeBtn.classList.remove('active');
        rosterTextInput.value = '';

        updateRosterUI();
        renderRulesList();
        renderTeams();

        if (typeof showToast === 'function') {
            showToast("Créateur d'équipes réinitialisé", "info");
        }
        if (typeof window.playSound === 'function') window.playSound('click');
    };

    // Mode TNI / Projection
    const projToggleBtn = document.getElementById('projection-toggle-btn');
    function setProjectionMode(active) {
        const isProj = document.body.classList.toggle('projection', active);
        if (projToggleBtn) {
            projToggleBtn.setAttribute('title', isProj ? 'Quitter le mode TNI (Échap)' : 'Mode TNI / Projection');
            projToggleBtn.setAttribute('aria-label', isProj ? 'Quitter le mode TNI' : 'Mode TNI / Projection');
        }
        const iconExpand = document.getElementById('icon-proj-expand');
        const iconCompress = document.getElementById('icon-proj-compress');
        if (iconExpand && iconCompress) {
            iconExpand.style.display = isProj ? 'none' : 'inline-block';
            iconCompress.style.display = isProj ? 'inline-block' : 'none';
        }
        if (isProj && !document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => { });
        } else if (!isProj && document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => { });
        }
    }
    if (projToggleBtn) {
        projToggleBtn.addEventListener('click', () => {
            setProjectionMode(!document.body.classList.contains('projection'));
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('projection')) {
            setProjectionMode(false);
        }
    });
    document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && document.body.classList.contains('projection')) {
            setProjectionMode(false);
        }
    });

    // Initialiser au chargement
    loadState();

    // Exportation pour les tests unitaires
    window.GroupCreatorEngine = {
        get state() { return state; },
        createStudent,
        addStudentsToList,
        removeStudent,
        toggleStudentGender,
        generateTeamsAlgorithm,
        moveStudentToTeam,
        TEAM_THEMES
    };

})();
    
