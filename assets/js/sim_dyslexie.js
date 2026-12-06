/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */

const DEFAULT_TEXT_FR = "Clique-moi pour éditer le texte ! Cet outil permet d'adapter les textes facilement. Un espacement plus grand, des couleurs pour les sons et une police d'écriture spéciale peuvent faciliter la lecture quand décoder les mots demande beaucoup d'effort.";
const DEFAULT_TEXT_DE = "Klicke hier, um den Text zu bearbeiten! Dieses Werkzeug passt Texte für Schülerinnen und Schüler an. Grössere Abstände, Farben für Laute und eine spezielle Schriftart erleichtern das Lesen, wenn das Entschlüsseln viel Anstrengung erfordert.";

function getDefaultText() {
    return (window.I18N && window.I18N.getLang() === 'de') ? DEFAULT_TEXT_DE : DEFAULT_TEXT_FR;
}

const DEFAULT_TEXT = getDefaultText();

const CONFUSE_CHARS = {
    'b': 'd', 'd': 'b',
    'p': 'q', 'q': 'p',
    'n': 'u', 'u': 'n',
    'm': 'w', 'w': 'm',
    'e': 'c', 'c': 'e',
    'f': 't', 't': 'f',
    'O': 'Q', 'Q': 'O',
    'I': 'l', 'l': 'I',
};

const PRESERVE_CASE = (orig, replacement) => {
    if (orig === orig.toUpperCase() && orig !== orig.toLowerCase()) {
        return replacement.toUpperCase();
    }
    return replacement.toLowerCase();
};

// --- FRENCH SYLLABIFIER (Phonological & Orthographic Engine) ---
function getVocalicNuclei(word) {
    // Mask silent 'u' in 'qu' and 'gu' before e,i,y so it is not treated as a separate vowel
    const masked = word.replace(/qu/gi, m => m[0] + '#')
        .replace(/gu([eéèêëiîïy])/gi, (m, v) => m[0] + '#' + v);

    // Compound vowels and diphthongs in French
    const regex = /(eau|oeu|œu|oin|ien|ian|ieu|ion|ai|aî|ay|ei|eî|ey|au|ou|où|oû|eu|eû|oi|oî|oy|ui|[aàâäeéèêëiîïoôöuûüùyœæ])/gi;
    const nuclei = [];
    let match;
    while ((match = regex.exec(masked)) !== null) {
        if (nuclei.length > 0) {
            const last = nuclei[nuclei.length - 1];
            if (last.end === match.index) {
                const combined = (last.val + match[0]).toLowerCase();
                if (/^(eau|oeu|œu|oin|ien|ian|ieu|ion|ai|aî|ay|ei|eî|ey|au|ou|où|oû|eu|eû|oi|oî|oy|ui|ée|ie)$/.test(combined)) {
                    last.end = match.index + match[0].length;
                    last.val += match[0];
                    last.isDiphthong = true;
                    continue;
                }
            }
        }
        const val = word.slice(match.index, match.index + match[0].length);
        const isDiphthong = val.length > 1;
        nuclei.push({
            start: match.index,
            end: match.index + match[0].length,
            val: val,
            isDiphthong: isDiphthong
        });
    }

    // Silent trailing e / es after vowel (e.g. incendie, distribue, joie, pluie)
    if (nuclei.length >= 2) {
        const last = nuclei[nuclei.length - 1];
        const secondLast = nuclei[nuclei.length - 2];
        if (last.start === secondLast.end && /^(e|es)$/i.test(last.val)) {
            secondLast.end = last.end;
            secondLast.val += last.val;
            nuclei.pop();
        }
    }

    return nuclei;
}

function syllabifyWord(word) {
    if (!word || word.length <= 2) return [word];

    const nuclei = getVocalicNuclei(word);
    if (nuclei.length <= 1) return [word];

    const cuts = [];
    for (let k = 0; k < nuclei.length - 1; k++) {
        const n1 = nuclei[k];
        const n2 = nuclei[k + 1];
        const consonants = word.slice(n1.end, n2.start);
        const cLen = consonants.length;

        if (cLen === 0) {
            // Two consecutive vowel nuclei (hiatus)
            cuts.push(n1.end);
        } else if (cLen === 1) {
            // 1 consonant: goes to second syllable: V-CV
            cuts.push(n1.end);
        } else if (cLen === 2) {
            const pair = consonants.toLowerCase();
            const c1 = pair[0];
            const c2 = pair[1];

            const isDigraph = pair === 'ch' || pair === 'ph' || pair === 'gn' || pair === 'th' || pair === 'qu' || pair === 'gu';
            const isLiquid = 'bcdfgptv'.includes(c1) && 'lr'.includes(c2);

            if (isDigraph || isLiquid) {
                cuts.push(n1.end);
            } else if (c1 === c2) {
                // Twin consonants (ss, ff, tt, mm, nn, ll, rr, pp...)
                if (pair === 'ss' && n1.isDiphthong) {
                    cuts.push(n1.end); // e.g. Lai - ssez, poi - sson
                } else if (pair === 'ff' && n2.isDiphthong) {
                    cuts.push(n1.end + 2); // e.g. aff - ai - res
                } else {
                    cuts.push(n1.end + 1); // e.g. ter - rain, Met - tez, At - ten - dez
                }
            } else {
                // Two distinct consonants: split between them (e.g. res - tez, cal - mes)
                cuts.push(n1.end + 1);
            }
        } else if (cLen >= 3) {
            const pair = consonants.slice(-2).toLowerCase();
            const isDigraph = pair === 'ch' || pair === 'ph' || pair === 'gn' || pair === 'th' || pair === 'qu' || pair === 'gu';
            const isLiquid = 'bcdfgptv'.includes(pair[0]) && 'lr'.includes(pair[1]);

            if (isDigraph || isLiquid) {
                cuts.push(n1.end + (cLen - 2));
            } else {
                cuts.push(n1.end + 1);
            }
        }
    }

    const syllables = [];
    let prev = 0;
    cuts.forEach(cut => {
        syllables.push(word.slice(prev, cut));
        prev = cut;
    });
    syllables.push(word.slice(prev));
    return syllables.filter(Boolean);
}

// --- CONSTANTS & STATE ---
const STORAGE_KEY_PROFILES = 'c2_dys_saved_profiles';

const state = {
    text: DEFAULT_TEXT,
    isInitialPlaceholder: true, // Seul le texte d'exemple initial est effacé au premier clic
    isEditingText: false,
    speed: 5,
    severity: 0.8,
    activeTab: 'adapter', // 'adapter' ou 'simulation'
    mixingStyle: 'all',   // Mode mixte fixé par défaut
    baseTokens: [],
    font: 'outfit',       // 'outfit', 'century-gothic', 'opendyslexic', 'verdana'
    accommodations: {
        zorzi: false,
        pastel: false,
        graphemes: false,
        silentLetters: false,
        syllables: false
    },
    activeProfile: 'custom',
    customProfiles: []
};

let mutationInterval = null;

// --- DOM Elements ---
const els = {
    inputSeverity: document.getElementById('inputSeverity'),
    valSeverity: document.getElementById('valSeverity'),

    // Accommodations
    compZorzi: document.getElementById('compZorzi'),
    compFontSelect: document.getElementById('compFontSelect'),
    compPastel: document.getElementById('compPastel'),
    compGraphemes: document.getElementById('compGraphemes'),
    compSilentLetters: document.getElementById('compSilentLetters'),
    compSyllables: document.getElementById('compSyllables'),
    cerasMiniLegend: document.getElementById('cerasMiniLegend'),
    cerasWorksheetLegend: document.getElementById('cerasWorksheetLegend'),
    sectionAccommodations: document.getElementById('sectionAccommodations'),

    tabBtns: document.querySelectorAll('.tab-btn[data-tab]'),
    viewportTitle: document.getElementById('viewportTitle'),
    viewportSubtitle: document.getElementById('viewportSubtitle'),
    viewSimulation: document.getElementById('viewSimulation'),
    viewAdapter: document.getElementById('viewAdapter'),
    btnEmptyGoAdapter: document.getElementById('btnEmptyGoAdapter'),
    emptyState: document.getElementById('emptyState'),
    dyslexicOutput: document.getElementById('dyslexicOutput'),

    // Adapter view & Profiles
    profilePillsContainer: document.getElementById('profilePillsContainer'),
    customProfilesSlot: document.getElementById('customProfilesSlot'),
    btnSaveProfile: document.getElementById('btnSaveProfile'),
    profileBtns: document.querySelectorAll('.profile-btn[data-profile]'),
    worksheetCard: document.getElementById('worksheetCard'),
    worksheetHeader: document.getElementById('worksheetHeader'),
    worksheetEditStatus: document.getElementById('worksheetEditStatus'),
    btnToggleEdit: document.getElementById('btnToggleEdit'),
    btnToggleEditLabel: document.getElementById('btnToggleEditLabel'),
    worksheetEditor: document.getElementById('worksheetEditor'),
    adapterWorksheetText: document.getElementById('adapterWorksheetText'),
    btnPrintWorksheet: document.getElementById('btnPrintWorksheet'),
    btnExportWord: document.getElementById('btnExportWord'),
    btnTtsAdapter: document.getElementById('btnTtsAdapter'),

    btnShare: document.getElementById('shareBtn'),
    btnReset: document.getElementById('reset-cache-btn'),

    // Modal save profile
    modalSaveProfile: document.getElementById('modalSaveProfile'),
    btnModalCloseProfile: document.getElementById('btnModalCloseProfile'),
    btnModalCancelProfile: document.getElementById('btnModalCancelProfile'),
    btnModalConfirmProfile: document.getElementById('btnModalConfirmProfile'),
    inputProfileName: document.getElementById('inputProfileName'),
    modalSummaryFont: document.getElementById('modalSummaryFont'),
    modalSummaryAccommodations: document.getElementById('modalSummaryAccommodations')
};

const FONT_LABELS = {
    'outfit': 'Outfit',
    'century-gothic': 'Century Gothic',
    'opendyslexic': 'OpenDyslexic',
    'verdana': 'Verdana'
};

function createFaIcon(name, styleText = '') {
    const icon = document.createElement('i');
    icon.setAttribute('data-fa', name);
    if (styleText) {
        icon.setAttribute('style', styleText);
    }
    return icon;
}

// --- GESTION DES PROFILS D'AMÉNAGEMENT ---
function loadSavedProfiles() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_PROFILES);
        state.customProfiles = raw ? JSON.parse(raw) : [];
    } catch (e) {
        state.customProfiles = [];
    }
}

function persistSavedProfiles() {
    try {
        localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(state.customProfiles));
    } catch (e) {
        console.warn('Impossible de sauvegarder les profils', e);
    }
}

function openSaveProfileModal() {
    if (!els.modalSaveProfile) return;
    const defaultName = 'Profil ' + (state.customProfiles.length + 1);
    if (els.inputProfileName) {
        els.inputProfileName.value = defaultName;
    }
    if (els.modalSummaryFont) {
        els.modalSummaryFont.textContent = FONT_LABELS[state.font] || state.font;
    }
    if (els.modalSummaryAccommodations) {
        const activeChipSpecs = [
            [state.accommodations.zorzi, 'profile-summary-chip chip-zorzi', 'Espacement Zorzi'],
            [state.accommodations.pastel, 'profile-summary-chip chip-pastel', 'Fond pastel'],
            [state.accommodations.graphemes, 'profile-summary-chip chip-graphemes', 'Graphèmes CERAS'],
            [state.accommodations.silentLetters, 'profile-summary-chip chip-silent', 'Lettres muettes'],
            [state.accommodations.syllables, 'profile-summary-chip chip-syllables', 'Syllabes bicolores']
        ];
        const nodes = [];
        activeChipSpecs.forEach(([enabled, className, label]) => {
            if (!enabled) {
                return;
            }
            if (nodes.length > 0) {
                nodes.push(document.createTextNode(' '));
            }
            const chip = document.createElement('span');
            chip.className = className;
            chip.textContent = label;
            nodes.push(chip);
        });
        if (nodes.length === 0) {
            const empty = document.createElement('span');
            empty.style.fontSize = '0.78rem';
            empty.style.color = 'var(--text-muted)';
            empty.style.fontStyle = 'italic';
            empty.textContent = 'Aucun aménagement actif';
            nodes.push(empty);
        }
        els.modalSummaryAccommodations.replaceChildren(...nodes);
    }
    els.modalSaveProfile.style.display = 'flex';
    if (window.fa?.createIcons) {
        window.fa.createIcons(els.modalSaveProfile);
    }
    setTimeout(() => {
        if (els.inputProfileName) {
            els.inputProfileName.focus();
            els.inputProfileName.select();
        }
    }, 60);
}

function closeSaveProfileModal() {
    if (els.modalSaveProfile) {
        els.modalSaveProfile.style.display = 'none';
    }
}

function confirmSaveProfileModal() {
    const raw = els.inputProfileName ? els.inputProfileName.value : '';
    const trimmed = (raw || '').trim();
    if (!trimmed) {
        if (typeof showToast === 'function') {
            showToast("Veuillez indiquer un nom pour ce profil.", "warn");
        }
        if (els.inputProfileName) els.inputProfileName.focus();
        return;
    }

    const newProfile = {
        id: 'prof_' + Date.now(),
        name: trimmed,
        font: state.font,
        accommodations: { ...state.accommodations }
    };

    state.customProfiles.push(newProfile);
    persistSavedProfiles();
    state.activeProfile = newProfile.id;
    renderProfilePills();
    closeSaveProfileModal();
    if (typeof showToast === 'function') {
        const fontName = FONT_LABELS[state.font] || state.font;
        const toastMsg = window.I18N ? window.I18N.t('sim_dyslexie.toast_profile_saved', `Profil "${trimmed}" enregistré (police: ${fontName}) !`) : `Profil "${trimmed}" enregistré (police: ${fontName}) !`;
        showToast(toastMsg, 'success');
    }
}

function saveCurrentProfile() {
    openSaveProfileModal();
}

function deleteCustomProfile(id, event) {
    if (event) event.stopPropagation();
    const p = state.customProfiles.find(x => x.id === id);
    const pName = p ? p.name : 'le profil';
    if (!window.confirm(`Supprimer le profil "${pName}" ?`)) return;

    state.customProfiles = state.customProfiles.filter(x => x.id !== id);
    persistSavedProfiles();

    if (state.activeProfile === id) {
        state.activeProfile = 'custom';
    }
    renderProfilePills();
    if (typeof showToast === 'function') {
        showToast(`Profil "${pName}" supprimé`, 'info');
    }
}

function renderProfilePills() {
    if (!els.customProfilesSlot) return;

    const pills = state.customProfiles.map(p => {
        const btn = document.createElement('button');
        btn.className = `profile-btn${state.activeProfile === p.id ? ' active' : ''}`;
        btn.dataset.profile = p.id;
        btn.title = `Profil personnalisé : ${p.name}`;

        const iconEl = document.createElement('i');
        iconEl.setAttribute('data-fa', 'user');

        const nameSpan = document.createElement('span');
        nameSpan.textContent = p.name;

        const delSpan = document.createElement('span');
        delSpan.className = 'profile-btn-del';
        delSpan.dataset.delId = p.id;
        delSpan.title = 'Supprimer ce profil';
        delSpan.textContent = '\u00d7';

        btn.append(iconEl, nameSpan, delSpan);
        btn.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.profile-btn-del');
            if (delBtn) {
                deleteCustomProfile(delBtn.dataset.delId, e);
                return;
            }
            applyProfile(btn.dataset.profile);
        });
        return btn;
    });

    els.customProfilesSlot.replaceChildren(...pills);

    // Mise à jour de l'état actif sur tous les boutons de profil
    document.querySelectorAll('.profile-btn[data-profile]').forEach(btn => {
        const prof = btn.dataset.profile;
        btn.classList.toggle('active', state.activeProfile === prof);
    });

    if (window.fa?.createIcons) {
        window.fa.createIcons();
    }
}

// --- ÉDITION DIRECTE IN-SITU DANS LA FICHE ---
function setEditingMode(editing) {
    state.isEditingText = editing;
    if (editing) {
        // Si c'est le texte d'exemple par défaut initial, effacer complètement pour collage/écriture directe !
        if (state.isInitialPlaceholder) {
            state.text = '';
            els.worksheetEditor.value = '';
            state.isInitialPlaceholder = false;
        } else {
            els.worksheetEditor.value = state.text;
        }

        els.adapterWorksheetText.style.display = 'none';
        els.worksheetEditor.style.display = 'block';
        els.worksheetEditor.focus();
        if (els.btnToggleEditLabel) els.btnToggleEditLabel.textContent = 'Appliquer';
        if (els.worksheetEditStatus) {
            els.worksheetEditStatus.replaceChildren(
                createFaIcon('check', 'margin-right:4px;'),
                document.createTextNode(' Tapez ou collez votre texte, puis cliquez à côté pour adapter')
            );
        }
    } else {
        const val = els.worksheetEditor.value;
        state.text = val;
        state.baseTokens = tokenize(val);
        els.worksheetEditor.style.display = 'none';
        els.adapterWorksheetText.style.display = 'block';
        if (els.btnToggleEditLabel) els.btnToggleEditLabel.textContent = 'Modifier le texte';
        if (els.worksheetEditStatus) {
            const labelSpan = document.createElement('span');
            labelSpan.setAttribute('data-i18n', 'sim_dyslexie.click_to_edit');
            labelSpan.textContent = window.I18N ? window.I18N.t('sim_dyslexie.click_to_edit', "Cliquez sur le texte pour l'éditer") : "Cliquez sur le texte pour l'éditer";
            els.worksheetEditStatus.replaceChildren(
                createFaIcon('pen', 'margin-right:4px;'),
                document.createTextNode(' '),
                labelSpan
            );
        }
        renderAdapter();
    }
    if (window.fa?.createIcons && els.worksheetCard) {
        window.fa.createIcons(els.worksheetCard);
    }
}

// --- LOGIC ---

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function getPrevWord(tokens, currentIndex) {
    for (let k = currentIndex - 1; k >= 0; k--) {
        if (tokens[k].isWord) {
            return tokens[k].original.toLowerCase();
        }
    }
    return '';
}

function tokenize(text) {
    const regex = /([a-zA-ZÀ-ÿœŒæÆ]+)|([^a-zA-ZÀ-ÿœŒæÆ]+)/g;
    const tokens = [];
    let match;
    let idx = 0;
    while ((match = regex.exec(text)) !== null) {
        const t = match[0];
        tokens.push({
            original: t,
            isWord: /^[a-zA-ZÀ-ÿœŒæÆ]+$/.test(t),
            id: idx++
        });
    }
    return tokens;
}

function mutateToken(token) {
    if (!/^[a-zA-ZÀ-ÿœŒæÆ]+$/.test(token)) return token;

    let chars = token.split('');
    const len = chars.length;

    if (state.mixingStyle === 'invert' || state.mixingStyle === 'all') {
        for (let i = 0; i < len; i++) {
            if (Math.random() < state.severity * 0.3) {
                const lowerChar = chars[i].toLowerCase();
                if (CONFUSE_CHARS[lowerChar]) {
                    chars[i] = PRESERVE_CASE(chars[i], CONFUSE_CHARS[lowerChar]);
                }
            }
        }
    }

    if (state.mixingStyle === 'scramble' || state.mixingStyle === 'all') {
        if (len > 3 && Math.random() < state.severity * 0.6) {
            const numSwaps = Math.max(1, Math.floor(len * state.severity * 0.6));
            for (let s = 0; s < numSwaps; s++) {
                const idx1 = Math.floor(Math.random() * (len - 2)) + 1;
                const idx2 = Math.floor(Math.random() * (len - 2)) + 1;
                const temp = chars[idx1];
                chars[idx1] = chars[idx2];
                chars[idx2] = temp;
            }
        }
    }

    if (state.mixingStyle === 'offset' || state.mixingStyle === 'all') {
        if (len > 3 && Math.random() < state.severity * 0.5) {
            const numSwaps = Math.max(1, Math.floor(len * state.severity * 0.4));
            for (let s = 0; s < numSwaps; s++) {
                // Preserves index 0 so the first letter remains anchored
                const idx = Math.floor(Math.random() * (len - 2)) + 1;
                const temp = chars[idx];
                chars[idx] = chars[idx + 1];
                chars[idx + 1] = temp;
            }
        }
    }

    return chars.join('');
}

// Common French words ending in -er pronounced with open /ɛʁ/ instead of closed /e/
const OPEN_ER_WORDS = new Set([
    'mer', 'mers', 'fer', 'fers', 'ver', 'vers', 'hier', 'hiver', 'chou-fleur',
    'cher', 'chers', 'chère', 'chères', 'fier', 'fiers', 'super', 'hyper',
    'enfer', 'cancer', 'cancers', 'leader', 'bunker', 'master', 'scooter', 'starter',
    'éclair', 'cuiller'
]);

// --- CERAS GRAPHÈMES (SONS-COULEURS - api.ceras.ch) ---
function findGraphemes(word) {
    const len = word.length;
    const claimed = new Array(len).fill(false);
    const matches = [];

    function tryMatch(regex, className) {
        regex.lastIndex = 0;
        let m;
        while ((m = regex.exec(word)) !== null) {
            const start = m.index;
            const matchLen = m[0].length;
            const end = start + matchLen;
            let isAvailable = true;
            for (let i = start; i < end; i++) {
                if (claimed[i]) {
                    isAvailable = false;
                    break;
                }
            }
            if (isAvailable) {
                for (let i = start; i < end; i++) {
                    claimed[i] = true;
                }
                matches.push({ start, end, className });
            }
        }
    }

    // 1. Voyelles composées longues
    tryMatch(/eau/gi, 'graph-o');
    tryMatch(/(oeu|œu)/gi, 'graph-eu');

    // 2. ain / ein / aim / ien (nasal)
    tryMatch(/(ain|ein|aim)(?=[^aeiouyéèêëàâäîïôöùûüÿ]|$)/gi, 'graph-in');
    tryMatch(/ien(?=[^aeiouyéèêëàâäîïôöùûüÿmn]|$)/gi, 'graph-in');

    // 3. Déterminants monosyllabiques _es
    if (/^(les|des|mes|tes|ses|ces)$/i.test(word)) {
        tryMatch(/es$/gi, 'graph-e-closed');
    }

    // 4. Terminaisons de mots : conjonction "et" (bleu foncé /e/), _et (violet /ɛ/), _er (bleu foncé si fermé /e/, violet si ouvert /ɛʁ/), _ez (bleu foncé)
    if (word.toLowerCase() === 'et') {
        tryMatch(/^et$/gi, 'graph-e-closed');
    } else {
        tryMatch(/et$/gi, 'graph-e-open');
    }
    if (!OPEN_ER_WORDS.has(word.toLowerCase())) {
        tryMatch(/er$/gi, 'graph-e-closed');
    } else {
        tryMatch(/e(?=rs?$)/gi, 'graph-e-open');
    }
    tryMatch(/ez$/gi, 'graph-e-closed');

    // 5. Diphtongues et graphèmes doubles
    tryMatch(/au/gi, 'graph-o');
    tryMatch(/(ou|où|oû)/gi, 'graph-ou');
    tryMatch(/(oi|oî)/gi, 'graph-oi');
    tryMatch(/(eu|eû)/gi, 'graph-eu');
    tryMatch(/(ai|aî|ei|eî)/gi, 'graph-e-open');

    // 6. Voyelles nasales (suivies de consonne autre que m/n et sans h devant voyelle ex: bonheur, ou fin de mot)
    const nasalNext = '(?!h[aeiouyéèêëàâäîïôöùûüÿœæ])(?=[^aeiouyéèêëàâäîïôöùûüÿmn]|$)';
    tryMatch(new RegExp(`(in|im|yn|ym)${nasalNext}`, 'gi'), 'graph-in');
    tryMatch(new RegExp(`(on|om)${nasalNext}`, 'gi'), 'graph-on');
    tryMatch(new RegExp(`(an|am|en|em)${nasalNext}`, 'gi'), 'graph-an');
    tryMatch(new RegExp(`(un|um)${nasalNext}`, 'gi'), 'graph-un');

    // 7. Voyelles simples avec accents et o
    tryMatch(/é/gi, 'graph-e-closed');
    tryMatch(/[èêë]/gi, 'graph-e-open');
    tryMatch(/[oô]/gi, 'graph-o');

    matches.sort((a, b) => a.start - b.start);
    return matches;
}

// --- SONS & LETTRES MUETTES DU FRANÇAIS ---
function findSilentLetters(word, prevWord = '') {
    const w = word.toLowerCase();
    const len = w.length;
    const silent = new Set();
    if (len === 0) return silent;

    // 1. Initial 'h' is silent in French
    if (w[0] === 'h') {
        silent.add(0);
    }
    // Medial 'h' not preceded by 'c' or 'p' (théâtre, cahier, souhait...)
    for (let i = 1; i < len; i++) {
        if (w[i] === 'h' && w[i - 1] !== 'c' && w[i - 1] !== 'p') {
            silent.add(i);
        }
    }

    // 2. 'u' after 'q' (everywhere: qui, que, quand, quoi, chaque, claque, quel...)
    for (let i = 0; i < len - 1; i++) {
        if (w[i] === 'q' && w[i + 1] === 'u') {
            silent.add(i + 1);
        }
    }

    // 'u' after 'g' followed by e, é, è, ê, i, î, y (guitare, bague, vague, guide, guépard...)
    for (let i = 0; i < len - 2; i++) {
        if (w[i] === 'g' && w[i + 1] === 'u' && /[eéèêëiîïy]/.test(w[i + 2])) {
            silent.add(i + 1);
        }
    }

    // 3. Specific known words / numbers / irregulars
    if (w === 'est') { // verbe être
        silent.add(1);
        silent.add(2);
        return silent;
    }
    if (w === 'et') { // conjonction
        silent.add(1);
        return silent;
    }
    if (w === 'sept') { // p muet, t prononcé
        silent.add(2);
        return silent;
    }
    if (w === 'fils') { // l muet, s prononcé
        silent.add(2);
        return silent;
    }
    if (w === 'vingt') { // g et t muets
        silent.add(3);
        silent.add(4);
        return silent;
    }
    if (/^(doigt|doigts)$/.test(w)) {
        silent.add(3); // g
        silent.add(4); // t
        if (len === 6) silent.add(5); // s
        return silent;
    }
    if (/^(temps|printemps)$/.test(w)) {
        silent.add(len - 2); // p
        silent.add(len - 1); // s
        return silent;
    }
    if (/^(corps|poids|puits)$/.test(w)) {
        silent.add(len - 2);
        silent.add(len - 1);
        return silent;
    }
    if (/^(champ|champs|camp|camps|drap|draps|loup|loups|trop|coup|coups|sirop|sirops|galop|galops)$/.test(w)) {
        if (w.endsWith('s')) {
            silent.add(len - 2);
            silent.add(len - 1);
        } else {
            silent.add(len - 1);
        }
        return silent;
    }
    if (/^(long|longs|sang|sangs|rang|rangs|poing|poings|bourg|bourgs)$/.test(w)) {
        if (w.endsWith('s')) {
            silent.add(len - 2);
            silent.add(len - 1);
        } else {
            silent.add(len - 1);
        }
        return silent;
    }
    if (/^(banc|bancs|blanc|blancs|franc|francs|flanc|flancs|tronc|troncs|porc|porcs|estomac|tabac|caoutchouc)$/.test(w)) {
        if (w.endsWith('s')) {
            silent.add(len - 2);
            silent.add(len - 1);
        } else {
            silent.add(len - 1);
        }
        return silent;
    }
    if (/^(deux|trois|prix|yeux|voix|paix|faux|choix|croix|noix|doux|vieux|mieux)$/.test(w)) {
        silent.add(len - 1);
        return silent;
    }

    // Silent internal 'p' in compter, dompter, sculpter, baptême, prompt
    const pMatch = w.match(/(compt|dompt|sculpt|baptêm|prompt)/);
    if (pMatch) {
        const pIdx = w.indexOf('p', pMatch.index);
        if (pIdx !== -1) silent.add(pIdx);
    }

    // 4. Verbal ending '-ent' (3e pers. pluriel : jouent, parlent, dorment, étaient, doivent...)
    // vs nouns/adjectives/adverbs in -ent / -ment (moment, souvent, enfant, dent, vent, etc.)
    if (w.endsWith('ent') && len >= 4) {
        const prev = (prevWord || '').toLowerCase();
        const isPrecededBySubjectPlural = /^(ils|elles)$/.test(prev);
        const isPrecededByDeterminer = /^(le|la|l|un|une|des|ce|cet|cette|ces|mon|ton|son|mes|tes|ses|notre|votre|leur|leurs|chaque|aucun|aucune|plusieurs|quelques|du|au|aux|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|cent|mille|petit|petits|petite|petites|grand|grands|grande|grandes|bon|bons|bonne|bonnes|beau|beaux|belle|belles|vieux|vieil|vieille|nouveau|nouvel|nouvelle|nouveaux|autre|autres|joli|jolis|quel|quels|quelle|quelles|premier|premiers|dernier|derniers|tel|tels|telle|telles|gros|grosse|vrai|faux)$/.test(prev);
        const isPrecededByCopula = /^(est|sont|était|étaient|semble|semblent|paraît|paraissent|devient|deviennent)$/.test(prev);

        const explicitNounAdj = /^(souvent|moment|patient|impatient|content|lent|vent|dent|cent|enfant|client|parent|serpent|argent|agent|absent|récent|présent|accident|talent|élément|torrent|comment|vraiment|autrement|seulement|bâtiment|vêtement|mouvement|document|instrument|sentiment|gouvernement|président|violent|excellent|urgent|intelligent|prudent|différent|compétent|transparent|continent|incident|ingrédient|équivalent|évident|permanent|département|complément|appartement|événement|médicament|monument|ciment|serment|froment|sarment|firmament|testament|tourment|ferment|ardent|innocent|indigent|impertinent|orient|occident|adolescent|convalescent|fluorescent|phosphorescent|conscient|inconscient|coefficient|quotient|récipient|onguent|affluent|confluent|insolent|opulent|corpulent|succulent|turbulent|virulent|indolent|somnolent|polyvalent)$/.test(w) || /ement$/.test(w);

        let isVerb = false;
        if (isPrecededBySubjectPlural) {
            isVerb = true;
        } else if (isPrecededByDeterminer || isPrecededByCopula) {
            isVerb = false;
        } else if (explicitNounAdj) {
            isVerb = false;
        } else {
            isVerb = true;
        }

        if (isVerb) {
            // Verb 3rd plural: 'ent' is completely silent
            silent.add(len - 3);
            silent.add(len - 2);
            silent.add(len - 1);
            return silent;
        } else {
            // Noun/adj/adv: only final 't' is silent, 'en' is nasal
            silent.add(len - 1);
            return silent;
        }
    }

    // 5. Polysyllabic trailing 'e' and 'es'
    // Monosyllables where e/es is pronounced: le, de, me, te, se, ce, ne, que, les, des, mes, tes, ses, ces
    const isMonosyllableFunc = /^(le|de|me|te|se|ce|ne|que|les|des|mes|tes|ses|ces)$/.test(w);
    if (!isMonosyllableFunc && len >= 3) {
        if (w.endsWith('es')) {
            // e.g. tables, portes, petites, clôtures, mètres, oreilles, affaires
            silent.add(len - 2);
            silent.add(len - 1);
            return silent;
        } else if (w.endsWith('e') && !/[éèêë]e$/.test(w.slice(-2))) {
            // e.g. table, porte, petite, clôture, large, réveille
            silent.add(len - 1);
            return silent;
        } else if (w.endsWith('ée') || w.endsWith('ées')) {
            // e.g. entrée -> second e is silent
            silent.add(len - (w.endsWith('ées') ? 2 : 1));
            if (w.endsWith('ées')) silent.add(len - 1);
            return silent;
        }
    }

    // 6. Exceptions: final consonants that are pronounced
    const pronouncedFinalExceptions = new Set([
        'bus', 'plus', 'os', 'mars', 'ours', 'lys', 'tennis', 'oasis', 'cactus', 'virus', 'sens', 'as', 'vis', 'maïs', 'tous', 'chaos', 'hélas', 'ananas', 'iris',
        'huit', 'net', 'brut', 'dot', 'but', 'août', 'luth', 'mat', 'kit', 'chut', 'contact', 'correct', 'direct', 'exact', 'strict', 'tact', 'test', 'toast', 'ouest',
        'sud', 'round', 'stand', 'bled', 'week-end',
        'cap', 'slip', 'stop', 'top', 'bip', 'clap',
        'six', 'dix', 'index', 'lynx', 'box', 'fax',
        'gaz', 'jazz', 'quartz', 'merguez',
        'sac', 'lac', 'bac', 'bec', 'sec', 'choc', 'bloc', 'parc', 'arc', 'duc', 'clic', 'pic', 'flic', 'avec', 'échec', 'public', 'trafic'
    ]);

    if (pronouncedFinalExceptions.has(w)) {
        return silent;
    }

    // 7. Compound final consonant clusters: ds$, ts$, ps$, cs$, gs$
    if (len >= 3 && /(ds|ts|ps|cs|gs)$/.test(w)) {
        silent.add(len - 2);
        silent.add(len - 1);
        return silent;
    }

    // 8. Single final silent consonants: d, p, s, t, x, z, g, b
    if (len >= 2 && /[dpstxzgb]$/.test(w)) {
        silent.add(len - 1);
        return silent;
    }

    return silent;
}

function renderTokenParts(tokenText, isWord, prevWord, appendText, wrapSpan) {
    if (!isWord) {
        return appendText(tokenText);
    }

    const isDe = typeof window !== 'undefined' && window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang() === 'de';
    const useSyllables = state.accommodations.syllables;
    const useGraphemes = !isDe && state.accommodations.graphemes;
    const useSilent = !isDe && state.accommodations.silentLetters;

    if (!useSyllables && !useGraphemes && !useSilent) {
        return appendText(tokenText);
    }

    const graphemeMatches = useGraphemes ? findGraphemes(tokenText) : [];
    const rawSilent = useSilent ? findSilentLetters(tokenText, prevWord) : new Set();

    // Collision prevention: pronounced graphemes are never silent letters
    graphemeMatches.forEach(m => {
        for (let k = m.start; k < m.end; k++) {
            rawSilent.delete(k);
        }
    });

    function renderSubstr(text, offset, len) {
        const items = [];
        let i = 0;
        while (i < len) {
            const charIdx = offset + i;
            // Check if starts a grapheme
            const gm = graphemeMatches.find(m => m.start === charIdx);
            if (gm && gm.end <= offset + len) {
                const gLen = gm.end - gm.start;
                items.push(wrapSpan(gm.className, appendText(text.slice(i, i + gLen))));
                i += gLen;
                continue;
            }
            // Check if silent letter
            if (rawSilent.has(charIdx)) {
                let sLen = 1;
                while (i + sLen < len && rawSilent.has(offset + i + sLen)) {
                    sLen++;
                }
                items.push(wrapSpan('silent-letter', appendText(text.slice(i, i + sLen))));
                i += sLen;
                continue;
            }
            items.push(appendText(text[i]));
            i++;
        }
        return items;
    }

    if (!useSyllables) {
        return renderSubstr(tokenText, 0, tokenText.length);
    }

    const syllables = syllabifyWord(tokenText);
    let charOffset = 0;
    return syllables.map((syl, idx) => {
        const sylItems = renderSubstr(syl, charOffset, syl.length);
        charOffset += syl.length;
        return wrapSpan(`syl-${idx % 2 === 0 ? 'even' : 'odd'}`, sylItems);
    });
}

function buildTokenFragment(tokenText, isWord, prevWord = '') {
    const frag = document.createDocumentFragment();
    const appendText = (txt) => document.createTextNode(txt);
    const wrapSpan = (className, children) => {
        const span = document.createElement('span');
        span.className = className;
        if (Array.isArray(children)) {
            span.append(...children);
        } else {
            span.append(children);
        }
        return span;
    };
    const result = renderTokenParts(tokenText, isWord, prevWord, appendText, wrapSpan);
    if (Array.isArray(result)) {
        frag.append(...result);
    } else {
        frag.append(result);
    }
    return frag;
}

function formatTokenText(tokenText, isWord, prevWord = '') {
    const appendText = (txt) => escapeHtml(txt);
    const wrapSpan = (className, children) => {
        const inner = Array.isArray(children) ? children.join('') : children;
        return `<span class="${className}">${inner}</span>`;
    };
    const result = renderTokenParts(tokenText, isWord, prevWord, appendText, wrapSpan);
    return Array.isArray(result) ? result.join('') : result;
}

function applyAccommodationClasses(el) {
    if (!el) return;
    el.classList.toggle('comp-zorzi', state.accommodations.zorzi);
    el.classList.toggle('comp-pastel', state.accommodations.pastel);
    el.classList.remove('font-outfit', 'font-century-gothic', 'font-opendyslexic', 'font-arial', 'font-verdana', 'comp-font-dys');
    el.classList.add(`font-${state.font}`);
    if (state.font === 'opendyslexic') {
        el.classList.add('comp-font-dys');
    }
}

function renderOutput() {
    if (state.text.trim() === '') {
        els.emptyState.style.display = 'flex';
        els.dyslexicOutput.style.display = 'none';
        return;
    }

    els.emptyState.style.display = 'none';
    els.dyslexicOutput.style.display = 'block';

    applyAccommodationClasses(els.dyslexicOutput);

    const accSignature = `${state.accommodations.syllables ? 1 : 0}${state.accommodations.graphemes ? 1 : 0}${state.accommodations.silentLetters ? 1 : 0}`;

    if (els.dyslexicOutput.children.length !== state.baseTokens.length) {
        const tokenSpans = state.baseTokens.map((t, idx) => {
            const prev = getPrevWord(state.baseTokens, idx);
            const span = document.createElement('span');
            span.id = `tok-${t.id}`;
            span.dataset.renderedText = t.original;
            span.dataset.accSig = accSignature;
            span.replaceChildren(buildTokenFragment(t.original, t.isWord, prev));
            return span;
        });
        els.dyslexicOutput.replaceChildren(...tokenSpans);
    }

    state.baseTokens.forEach((t, idx) => {
        const span = document.getElementById(`tok-${t.id}`);
        if (!span) {
            return;
        }

        const prev = getPrevWord(state.baseTokens, idx);
        const mutatedText = t.isWord ? mutateToken(t.original) : t.original;

        if (span.dataset.renderedText !== mutatedText || span.dataset.accSig !== accSignature) {
            span.dataset.renderedText = mutatedText;
            span.dataset.accSig = accSignature;
            span.replaceChildren(buildTokenFragment(mutatedText, t.isWord, prev));
        }
    });
}

function renderAdapter() {
    if (state.text.trim() === '') {
        const emptySpan = document.createElement('span');
        emptySpan.style.color = 'var(--text-muted)';
        emptySpan.style.fontStyle = 'italic';
        emptySpan.textContent = 'Aucun texte saisi. Cliquez ici pour taper ou coller votre consigne...';
        els.adapterWorksheetText.replaceChildren(emptySpan);
        return;
    }

    // Pastel background applies to the card container
    els.worksheetCard.classList.toggle('comp-pastel', state.accommodations.pastel);
    // Zorzi and font apply to both header and text!
    if (els.worksheetHeader) {
        applyAccommodationClasses(els.worksheetHeader);
    }
    if (els.worksheetEditor) {
        applyAccommodationClasses(els.worksheetEditor);
    }
    applyAccommodationClasses(els.adapterWorksheetText);

    if (els.cerasWorksheetLegend) {
        els.cerasWorksheetLegend.style.display = state.accommodations.graphemes ? 'block' : 'none';
    }

    const tokens = tokenize(state.text);
    const frag = document.createDocumentFragment();
    tokens.forEach((t, idx) => {
        const prev = getPrevWord(tokens, idx);
        frag.appendChild(buildTokenFragment(t.original, t.isWord, prev));
    });

    els.adapterWorksheetText.replaceChildren(frag);
}

function updateText(newText) {
    stopTts();
    state.text = newText;
    if (els.worksheetEditor && !state.isEditingText) {
        els.worksheetEditor.value = newText;
    }
    state.baseTokens = tokenize(newText);

    if (state.activeTab === 'simulation') {
        renderOutput();
    } else if (state.activeTab === 'adapter') {
        renderAdapter();
    }
}

function startMutationInterval() {
    clearInterval(mutationInterval);
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (state.speed === 0 || state.severity === 0 || state.activeTab !== 'simulation') return;

    const intervalTime = 2000 / Math.max(0.1, state.speed);
    mutationInterval = setInterval(() => {
        renderOutput();
    }, intervalTime);
}

function switchTab(tab) {
    state.activeTab = tab;

    els.tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'adapter') {
        els.viewportTitle.textContent = window.I18N ? window.I18N.t('sim_dyslexie.results_title', 'Adaptateur de texte pour fiches DYS') : 'Adaptateur de texte pour fiches DYS';
        els.viewportSubtitle.textContent = window.I18N ? window.I18N.t('sim_dyslexie.results_subtitle', 'Générez des consignes ou lectures adaptées prêtes pour la classe') : 'Générez des consignes ou lectures adaptées prêtes pour la classe';
        els.viewSimulation.style.display = 'none';
        els.viewAdapter.style.display = 'flex';
        if (els.sectionAccommodations) els.sectionAccommodations.style.display = 'block';

        if (state.isEditingText) {
            setEditingMode(false);
        }

        clearInterval(mutationInterval);
        renderAdapter();
    } else if (tab === 'simulation') {
        els.viewportTitle.textContent = 'Visualisation en temps réel';
        els.viewportSubtitle.textContent = "Observez les effets de la dyslexie et l'effet des aménagements";
        els.viewAdapter.style.display = 'none';
        els.viewSimulation.style.display = 'flex';
        if (els.sectionAccommodations) els.sectionAccommodations.style.display = 'block';

        if (state.isEditingText) {
            setEditingMode(false);
        }

        updateText(state.text);
        startMutationInterval();
    }
}

// --- ACCOMMODATIONS STATE MANAGEMENT ---
function syncAccommodationInputs() {
    els.compZorzi.checked = state.accommodations.zorzi;
    if (els.compFontSelect) els.compFontSelect.value = state.font;
    els.compPastel.checked = state.accommodations.pastel;
    els.compGraphemes.checked = state.accommodations.graphemes;
    if (els.compSilentLetters) els.compSilentLetters.checked = state.accommodations.silentLetters;
    els.compSyllables.checked = state.accommodations.syllables;

    if (els.cerasMiniLegend) {
        els.cerasMiniLegend.style.display = state.accommodations.graphemes ? 'flex' : 'none';
    }
    if (els.cerasWorksheetLegend) {
        els.cerasWorksheetLegend.style.display = state.accommodations.graphemes ? 'block' : 'none';
    }

    // Refresh UI views
    if (state.activeTab === 'simulation') {
        els.dyslexicOutput.replaceChildren();
        renderOutput();
    } else if (state.activeTab === 'adapter') {
        renderAdapter();
    }
}

function applyProfile(profileName) {
    state.activeProfile = profileName;

    if (profileName === 'visuo') {
        state.accommodations.zorzi = true;
        state.font = 'opendyslexic';
        state.accommodations.pastel = true;
        state.accommodations.graphemes = false;
        state.accommodations.silentLetters = false;
        state.accommodations.syllables = false;
    } else if (profileName === 'debut') {
        state.accommodations.zorzi = true;
        state.font = 'century-gothic';
        state.accommodations.pastel = false;
        state.accommodations.graphemes = true;
        state.accommodations.silentLetters = true;
        state.accommodations.syllables = false;
    } else {
        // Recherche dans les profils personnalisés enregistrés
        const customP = state.customProfiles.find(x => x.id === profileName);
        if (customP) {
            state.font = customP.font || 'outfit';
            state.accommodations = { ...customP.accommodations };
        }
    }

    renderProfilePills();
    syncAccommodationInputs();
}

// Accommodations checkboxes event listeners
[
    { el: els.compZorzi, key: 'zorzi' },
    { el: els.compPastel, key: 'pastel' },
    { el: els.compGraphemes, key: 'graphemes' },
    { el: els.compSilentLetters, key: 'silentLetters' },
    { el: els.compSyllables, key: 'syllables' }
].forEach(({ el, key }) => {
    if (!el) return;
    el.addEventListener('change', (e) => {
        state.accommodations[key] = e.target.checked;
        state.activeProfile = 'custom';
        renderProfilePills();
        syncAccommodationInputs();
    });
});

if (els.compFontSelect) {
    els.compFontSelect.addEventListener('change', (e) => {
        state.font = e.target.value;
        state.activeProfile = 'custom';
        renderProfilePills();
        syncAccommodationInputs();
    });
}

// Profile buttons intégrés
els.profileBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        applyProfile(e.currentTarget.dataset.profile);
    });
});

if (els.btnSaveProfile) {
    els.btnSaveProfile.addEventListener('click', saveCurrentProfile);
}

if (els.btnModalCloseProfile) {
    els.btnModalCloseProfile.addEventListener('click', closeSaveProfileModal);
}
if (els.btnModalCancelProfile) {
    els.btnModalCancelProfile.addEventListener('click', closeSaveProfileModal);
}
if (els.btnModalConfirmProfile) {
    els.btnModalConfirmProfile.addEventListener('click', confirmSaveProfileModal);
}
if (els.inputProfileName) {
    els.inputProfileName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            confirmSaveProfileModal();
        } else if (e.key === 'Escape') {
            closeSaveProfileModal();
        }
    });
}
if (els.modalSaveProfile) {
    els.modalSaveProfile.addEventListener('click', (e) => {
        if (e.target === els.modalSaveProfile) {
            closeSaveProfileModal();
        }
    });
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.modalSaveProfile && els.modalSaveProfile.style.display !== 'none') {
        closeSaveProfileModal();
    }
});

// Intensity slider dans la barre supérieure du simulateur
if (els.inputSeverity) {
    els.inputSeverity.addEventListener('input', (e) => {
        state.severity = parseFloat(e.target.value);
        if (els.valSeverity) els.valSeverity.textContent = Math.round(state.severity * 100) + '%';
        if (state.activeTab === 'simulation') {
            startMutationInterval();
            renderOutput();
        }
    });
}

// Tabs
els.tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => switchTab(e.currentTarget.dataset.tab));
});

if (els.btnEmptyGoAdapter) {
    els.btnEmptyGoAdapter.addEventListener('click', () => switchTab('adapter'));
}

// Édition in-situ dans la fiche adaptée
if (els.adapterWorksheetText) {
    els.adapterWorksheetText.addEventListener('click', () => {
        setEditingMode(true);
    });
}
if (els.btnToggleEdit) {
    els.btnToggleEdit.addEventListener('click', () => {
        setEditingMode(!state.isEditingText);
    });
}
if (els.worksheetEditor) {
    els.worksheetEditor.addEventListener('input', (e) => {
        state.text = e.target.value;
        state.baseTokens = tokenize(e.target.value);
    });
    els.worksheetEditor.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setEditingMode(false);
        }
    });
    els.worksheetEditor.addEventListener('blur', () => {
        setTimeout(() => {
            if (state.isEditingText && document.activeElement !== els.worksheetEditor) {
                setEditingMode(false);
            }
        }, 120);
    });
}

// Clic à côté du textarea : validation et application automatique des aménagements
document.addEventListener('pointerdown', (e) => {
    if (!state.isEditingText) return;
    if (e.target.closest('#worksheetEditor') || e.target.closest('#btnToggleEdit')) {
        return;
    }
    setEditingMode(false);
});

// Actions: Print
if (els.btnPrintWorksheet) {
    els.btnPrintWorksheet.addEventListener('click', () => {
        if (state.isEditingText) setEditingMode(false);
        window.print();
    });
}

// --- EXPORT WORD (.DOCX) NATIF CLIENT-SIDE ---
const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c;
    }
    return table;
})();

function getCrc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc = (crc >>> 8) ^ CRC32_TABLE[(crc ^ bytes[i]) & 0xFF];
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function buildZip(files) {
    const encoder = new TextEncoder();
    const entries = files.map(f => {
        const data = typeof f.data === 'string' ? encoder.encode(f.data) : f.data;
        const nameBytes = encoder.encode(f.name);
        return { name: f.name, nameBytes, data, size: data.length, crc: getCrc32(data) };
    });

    let localSize = 0;
    entries.forEach(e => {
        localSize += 30 + e.nameBytes.length + e.size;
    });

    let cdSize = 0;
    entries.forEach(e => {
        cdSize += 46 + e.nameBytes.length;
    });

    const buf = new Uint8Array(localSize + cdSize + 22);
    const view = new DataView(buf.buffer);
    let offset = 0;
    const cdEntries = [];

    entries.forEach(e => {
        const localOffset = offset;
        cdEntries.push({ ...e, offset: localOffset });

        view.setUint32(offset, 0x04034b50, true);
        view.setUint16(offset + 4, 20, true);
        view.setUint16(offset + 6, 0, true);
        view.setUint16(offset + 8, 0, true); // compression: store (0)
        view.setUint16(offset + 10, 0, true);
        view.setUint16(offset + 12, 0, true);
        view.setUint32(offset + 14, e.crc, true);
        view.setUint32(offset + 18, e.size, true);
        view.setUint32(offset + 22, e.size, true);
        view.setUint16(offset + 26, e.nameBytes.length, true);
        view.setUint16(offset + 28, 0, true);
        offset += 30;

        buf.set(e.nameBytes, offset);
        offset += e.nameBytes.length;

        buf.set(e.data, offset);
        offset += e.size;
    });

    const cdStart = offset;

    cdEntries.forEach(e => {
        view.setUint32(offset, 0x02014b50, true);
        view.setUint16(offset + 4, 20, true);       // version made by
        view.setUint16(offset + 6, 20, true);       // version needed to extract
        view.setUint16(offset + 8, 0, true);        // general purpose bit flag
        view.setUint16(offset + 10, 0, true);       // compression method (0 = stored)
        view.setUint16(offset + 12, 0, true);       // last mod file time
        view.setUint16(offset + 14, 0, true);       // last mod file date (2 bytes)
        view.setUint32(offset + 16, e.crc, true);   // crc-32 (offset + 16)
        view.setUint32(offset + 20, e.size, true);  // compressed size (offset + 20)
        view.setUint32(offset + 24, e.size, true);  // uncompressed size (offset + 24)
        view.setUint16(offset + 28, e.nameBytes.length, true); // file name length (offset + 28)
        view.setUint16(offset + 30, 0, true);       // extra field length
        view.setUint16(offset + 32, 0, true);       // file comment length
        view.setUint16(offset + 34, 0, true);       // disk number start
        view.setUint16(offset + 36, 0, true);       // internal file attributes
        view.setUint32(offset + 38, 0, true);       // external file attributes
        view.setUint32(offset + 42, e.offset, true);// relative offset of local header
        offset += 46;

        buf.set(e.nameBytes, offset);
        offset += e.nameBytes.length;
    });

    view.setUint32(offset, 0x06054b50, true);
    view.setUint16(offset + 4, 0, true);
    view.setUint16(offset + 6, 0, true);
    view.setUint16(offset + 8, entries.length, true);
    view.setUint16(offset + 10, entries.length, true);
    view.setUint32(offset + 12, offset - cdStart, true);
    view.setUint32(offset + 16, cdStart, true);
    view.setUint16(offset + 20, 0, true);

    return buf;
}

function xmlEscape(str) {
    return (str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function getWordFontName(fontKey) {
    switch (fontKey) {
        case 'century-gothic': return 'Century Gothic';
        case 'opendyslexic': return 'OpenDyslexic';
        case 'verdana': return 'Verdana';
        default: return 'Outfit';
    }
}

function generateDocxBlob() {
    const fontName = getWordFontName(state.font);
    const isZorzi = state.accommodations.zorzi;
    const isPastel = state.accommodations.pastel;
    const isGraphemes = state.accommodations.graphemes;
    const isSilent = state.accommodations.silentLetters;
    const isSyllables = state.accommodations.syllables;

    const fontXml = `<w:rFonts w:ascii="${xmlEscape(fontName)}" w:hAnsi="${xmlEscape(fontName)}" w:cs="${xmlEscape(fontName)}"/>`;

    const CERAS_COLOR_MAP = {
        'graph-o': 'CA8A04',
        'graph-an': 'EA580C',
        'graph-in': '15803D',
        'graph-e-open': '9333EA',
        'graph-e-closed': '1D4ED8',
        'graph-ou': 'DC2626',
        'graph-on': '854D0E',
        'graph-eu': '0284C7',
        'graph-un': '334155'
    };

    // Schema-compliant ISO/IEC 29500-1 element order for w:rPr:
    // w:rFonts -> w:b -> w:color -> w:spacing -> w:sz -> w:szCs -> w:u -> w:shd
    function formatRunXml(text, options = {}) {
        if (!text) return '';
        let rPr = fontXml;
        if (options.bold) rPr += `<w:b/>`;
        if (options.color) rPr += `<w:color w:val="${options.color}"/>`;
        if (options.spacing !== undefined) {
            if (options.spacing) rPr += `<w:spacing w:val="${options.spacing}"/>`;
        } else if (isZorzi) {
            rPr += `<w:spacing w:val="50"/>`;
        }
        const szVal = options.sz || (isZorzi ? 30 : 28);
        rPr += `<w:sz w:val="${szVal}"/><w:szCs w:val="${szVal}"/>`;
        if (options.underline) rPr += `<w:u w:val="single"/>`;
        if (options.shd) rPr += `<w:shd w:val="clear" w:color="auto" w:fill="${options.shd}"/>`;
        return `<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r>`;
    }

    function formatTokenDocxRuns(tokenText, isWord, prevWord = '') {
        const isDeDocx = typeof window !== 'undefined' && window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang() === 'de';
        const applyFrGraphemes = !isDeDocx && isGraphemes;
        const applyFrSilent = !isDeDocx && isSilent;
        if (!isWord || (!isSyllables && !applyFrGraphemes && !applyFrSilent)) {
            return formatRunXml(tokenText);
        }

        const graphemeMatches = applyFrGraphemes ? findGraphemes(tokenText) : [];
        const rawSilent = applyFrSilent ? findSilentLetters(tokenText, prevWord) : new Set();

        graphemeMatches.forEach(m => {
            for (let k = m.start; k < m.end; k++) {
                rawSilent.delete(k);
            }
        });

        function renderSubstrRuns(text, offset, len, sylClass) {
            let out = '';
            let i = 0;
            const sylColor = sylClass === 'syl-even' ? '1D4ED8' : (sylClass === 'syl-odd' ? 'DC2626' : null);

            while (i < len) {
                const charIdx = offset + i;
                const gm = graphemeMatches.find(m => m.start === charIdx);
                if (gm && gm.end <= offset + len) {
                    const gLen = gm.end - gm.start;
                    const chunk = text.slice(i, i + gLen);
                    if (gm.className === 'graph-oi') {
                        out += formatRunXml(chunk, { color: 'FFFFFF', shd: '0F172A', bold: true });
                    } else if (gm.className === 'graph-un') {
                        out += formatRunXml(chunk, { color: '334155', underline: true, bold: true });
                    } else {
                        const col = CERAS_COLOR_MAP[gm.className] || '000000';
                        out += formatRunXml(chunk, { color: col, bold: true });
                    }
                    i += gLen;
                    continue;
                }
                if (rawSilent.has(charIdx)) {
                    let sLen = 1;
                    while (i + sLen < len && rawSilent.has(offset + i + sLen)) {
                        sLen++;
                    }
                    const chunk = text.slice(i, i + sLen);
                    out += formatRunXml(chunk, { color: '94A3B8' });
                    i += sLen;
                    continue;
                }
                out += formatRunXml(text[i], { color: sylColor, bold: !!sylColor });
                i++;
            }
            return out;
        }

        if (!isSyllables) {
            return renderSubstrRuns(tokenText, 0, tokenText.length, null);
        }

        const syllables = syllabifyWord(tokenText);
        let charOffset = 0;
        let sylRuns = '';
        syllables.forEach((syl, idx) => {
            const sylClass = idx % 2 === 0 ? 'syl-even' : 'syl-odd';
            sylRuns += renderSubstrRuns(syl, charOffset, syl.length, sylClass);
            charOffset += syl.length;
        });
        return sylRuns;
    }

    const rawParagraphs = (state.text || '').split('\n');
    const pPrSpacing = isZorzi
        ? `<w:spacing w:line="528" w:lineRule="auto" w:after="240"/>`
        : `<w:spacing w:line="360" w:lineRule="auto" w:after="160"/>`;
    const pastelShd = isPastel ? `<w:shd w:val="clear" w:color="auto" w:fill="FAF7EE"/>` : '';

    let paragraphsXml = '';
    rawParagraphs.forEach(pText => {
        if (!pText.trim()) {
            paragraphsXml += `<w:p><w:pPr>${pastelShd}${pPrSpacing}</w:pPr></w:p>`;
            return;
        }
        const tokens = tokenize(pText);
        let pRunsXml = '';
        tokens.forEach((t, idx) => {
            const prev = getPrevWord(tokens, idx);
            pRunsXml += formatTokenDocxRuns(t.original, t.isWord, prev);
        });
        paragraphsXml += `<w:p><w:pPr>${pastelShd}${pPrSpacing}</w:pPr>${pRunsXml}</w:p>`;
    });

    let legendXml = '';
    if (isGraphemes) {
        const lPpr = `
          <w:pPr>
            <w:pBdr>
              <w:top w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/>
              <w:left w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/>
              <w:bottom w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/>
              <w:right w:val="single" w:sz="4" w:space="4" w:color="CBD5E1"/>
            </w:pBdr>
            <w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/>
            <w:spacing w:after="240" w:before="60"/>
          </w:pPr>`;

        const lRuns = [
            formatRunXml("RÉFÉRENTIEL CERAS : ", { bold: true, color: "64748B", sz: 18, spacing: 0 }),
            formatRunXml("o/au/eau  ", { bold: true, color: "CA8A04", sz: 18, spacing: 0 }),
            formatRunXml("an/en  ", { bold: true, color: "EA580C", sz: 18, spacing: 0 }),
            formatRunXml("in/ain  ", { bold: true, color: "15803D", sz: 18, spacing: 0 }),
            formatRunXml("è/ê/ai  ", { bold: true, color: "9333EA", sz: 18, spacing: 0 }),
            formatRunXml("é/er/ez  ", { bold: true, color: "1D4ED8", sz: 18, spacing: 0 }),
            formatRunXml("ou  ", { bold: true, color: "DC2626", sz: 18, spacing: 0 }),
            formatRunXml("oi", { bold: true, color: "FFFFFF", shd: "0F172A", sz: 18, spacing: 0 }),
            formatRunXml("  ", { sz: 18, spacing: 0 }),
            formatRunXml("on/om  ", { bold: true, color: "854D0E", sz: 18, spacing: 0 }),
            formatRunXml("eu/oeu  ", { bold: true, color: "0284C7", sz: 18, spacing: 0 }),
            formatRunXml("un (1)", { bold: true, color: "334155", underline: true, sz: 18, spacing: 0 })
        ].join('');

        legendXml = `<w:p>${lPpr}${lRuns}</w:p>`;
    }

    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>
<w:p>
<w:pPr>
<w:pBdr>
  <w:bottom w:val="dashed" w:sz="6" w:space="8" w:color="94A3B8"/>
</w:pBdr>
<w:tabs>
  <w:tab w:val="right" w:pos="9072"/>
</w:tabs>
<w:spacing w:after="240"/>
</w:pPr>
${formatRunXml("Prénom : ", { bold: true, sz: 22, spacing: 0 })}
${formatRunXml("                          ", { underline: true, sz: 22, spacing: 0 })}
<w:r><w:tab/></w:r>
${formatRunXml("Date : ", { bold: true, sz: 22, spacing: 0 })}
${formatRunXml("                  ", { underline: true, sz: 22, spacing: 0 })}
</w:p>
${legendXml}
${paragraphsXml}
<w:sectPr>
<w:pgSz w:w="11906" w:h="16838"/>
<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
</w:sectPr>
</w:body>
</w:document>`;

    const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;

    const zipBytes = buildZip([
        { name: '[Content_Types].xml', data: contentTypesXml },
        { name: '_rels/.rels', data: relsXml },
        { name: 'word/_rels/document.xml.rels', data: docRelsXml },
        { name: 'word/document.xml', data: docXml }
    ]);

    return new Blob([zipBytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

function exportWord() {
    try {
        if (state.isEditingText) setEditingMode(false);
        const clean = (state.text || '').trim();
        if (!clean) {
            if (typeof showToast === 'function') {
                showToast("Veuillez entrer du texte avant d'exporter en Word.", "warn");
            }
            return;
        }

        const blob = generateDocxBlob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        a.download = `fiche_adaptee_${state.font}_${dateStr}.docx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        if (typeof showToast === 'function') {
            showToast("Fiche Word (.docx) exportée avec succès !", "success");
        }
    } catch (err) {
        console.error("Erreur lors de l'export Word:", err);
        if (typeof showToast === 'function') {
            showToast("Une erreur est survenue lors de l'export Word.", "error");
        }
    }
}

if (els.btnExportWord) {
    els.btnExportWord.addEventListener('click', exportWord);
}

// --- PARTAGE PAR URL AVEC PROFIL D'AMÉNAGEMENT ---
function getShareUrl() {
    const params = new URLSearchParams();
    params.set('z', state.accommodations.zorzi ? '1' : '0');
    params.set('font', state.font);
    params.set('p', state.accommodations.pastel ? '1' : '0');
    params.set('g', state.accommodations.graphemes ? '1' : '0');
    params.set('s', state.accommodations.silentLetters ? '1' : '0');
    params.set('syl', state.accommodations.syllables ? '1' : '0');
    if (state.activeProfile && state.activeProfile !== 'custom') {
        params.set('prof', state.activeProfile);
    }
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}

let shareResetTimer = null;

async function shareApp() {
    const shareUrl = getShareUrl();
    try {
        window.history.replaceState(null, '', shareUrl);
        await navigator.clipboard.writeText(shareUrl);
        const copiedSpan = document.createElement('span');
        copiedSpan.className = 'hidden-mobile';
        copiedSpan.textContent = 'Lien copié !';
        els.btnShare.replaceChildren(
            createFaIcon('check'),
            document.createTextNode(' '),
            copiedSpan
        );
        window.fa?.createIcons?.(els.btnShare);
        if (typeof showToast === 'function') {
            const toastMsg = window.I18N ? window.I18N.t('sim_dyslexie.toast_copied', "Lien copié avec votre profil d'aménagement !") : "Lien copié avec votre profil d'aménagement !";
            showToast(toastMsg, "success");
        }
        clearTimeout(shareResetTimer);
        shareResetTimer = setTimeout(() => {
            const shareSpan = document.createElement('span');
            shareSpan.className = 'hidden-mobile';
            shareSpan.setAttribute('data-i18n', 'url_params.share');
            shareSpan.textContent = window.I18N ? window.I18N.t('url_params.share', 'Partager') : 'Partager';
            els.btnShare.replaceChildren(
                createFaIcon('share-nodes', 'width:16px;height:16px;'),
                document.createTextNode(' '),
                shareSpan
            );
            window.fa?.createIcons?.(els.btnShare);
        }, 2000);
    } catch (err) {
        console.error('Failed to copy', err);
        if (typeof showToast === 'function') {
            showToast("Impossible de copier le lien dans le presse-papiers.", "error");
        }
    }
}

if (els.btnShare) {
    els.btnShare.addEventListener('click', shareApp);
}

function applyUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    if (!urlParams.toString()) return false;

    let hasParam = false;
    if (urlParams.has('z')) {
        state.accommodations.zorzi = urlParams.get('z') === '1';
        hasParam = true;
    }
    if (urlParams.has('font')) {
        const f = urlParams.get('font');
        if (['outfit', 'century-gothic', 'opendyslexic', 'verdana'].includes(f)) {
            state.font = f;
            hasParam = true;
        }
    }
    if (urlParams.has('p')) {
        state.accommodations.pastel = urlParams.get('p') === '1';
        hasParam = true;
    }
    if (urlParams.has('g')) {
        state.accommodations.graphemes = urlParams.get('g') === '1';
        hasParam = true;
    }
    if (urlParams.has('s')) {
        state.accommodations.silentLetters = urlParams.get('s') === '1';
        hasParam = true;
    }
    if (urlParams.has('syl')) {
        state.accommodations.syllables = urlParams.get('syl') === '1';
        hasParam = true;
    }
    if (urlParams.has('prof')) {
        state.activeProfile = urlParams.get('prof');
        hasParam = true;
    } else if (hasParam) {
        state.activeProfile = 'custom';
    }

    return hasParam;
}

// --- TEXT-TO-SPEECH (TTS) ---
const tts = {
    isSpeaking: false,
    utterance: null,
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
};

function getPreferredVoice(langPrefix = 'fr') {
    if (!tts.supported) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const target = langPrefix === 'de' ? 'de-CH' : 'fr-FR';
    const fallbackPrefix = langPrefix === 'de' ? 'de' : 'fr';
    return voices.find(v => v.lang === target && !v.name.includes('Compact')) ||
        voices.find(v => v.lang && (v.lang === target || v.lang.startsWith(fallbackPrefix) || v.lang.startsWith(fallbackPrefix + '_'))) ||
        null;
}

function getFrenchVoice() {
    return getPreferredVoice('fr');
}

if (tts.supported && 'onvoiceschanged' in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {
        const langPrefix = (window.I18N && window.I18N.getLang() === 'de') ? 'de' : 'fr';
        getPreferredVoice(langPrefix);
    };
}

function updateTtsUI(speaking) {
    tts.isSpeaking = speaking;
    const btn = els.btnTtsAdapter;
    if (!btn) {
        return;
    }

    const labelSpan = document.createElement('span');
    labelSpan.className = 'tts-btn-label';

    if (speaking) {
        btn.classList.add('tts-active');
        labelSpan.textContent = 'Arrêter';
        btn.replaceChildren(
            createFaIcon('stop', 'width:16px;height:16px;'),
            document.createTextNode(' '),
            labelSpan
        );
        btn.title = 'Arrêter la lecture audio';
    } else {
        btn.classList.remove('tts-active');
        labelSpan.setAttribute('data-i18n', 'sim_dyslexie.btn_audio');
        labelSpan.textContent = window.I18N ? window.I18N.t('sim_dyslexie.btn_audio', 'Lecture audio') : 'Lecture audio';
        btn.replaceChildren(
            createFaIcon('volume-high', 'width:16px;height:16px;'),
            document.createTextNode(' '),
            labelSpan
        );
        btn.title = 'Écouter le texte à voix haute (synthèse vocale)';
    }
    if (window.fa?.createIcons) {
        window.fa.createIcons();
    }
}

function stopTts() {
    if (!tts.supported) return;
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending || tts.isSpeaking) {
        window.speechSynthesis.cancel();
    }
    updateTtsUI(false);
}

function toggleTts() {
    if (!tts.supported) {
        if (typeof showToast === 'function') {
            showToast("La synthèse vocale n'est pas supportée par ce navigateur.", "warning");
        }
        return;
    }

    if (tts.isSpeaking || window.speechSynthesis.speaking) {
        stopTts();
        return;
    }

    const cleanText = (state.text || '').trim();
    if (!cleanText) {
        if (typeof showToast === 'function') {
            showToast("Veuillez entrer du texte pour lancer la lecture audio.", "info");
        }
        return;
    }

    window.speechSynthesis.cancel();

    const isDeTts = window.I18N && typeof window.I18N.getLang === 'function' && window.I18N.getLang() === 'de';
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = isDeTts ? 'de-CH' : 'fr-FR';
    utterance.rate = 0.92;
    const prefVoice = getPreferredVoice(isDeTts ? 'de' : 'fr');
    if (prefVoice) {
        utterance.voice = prefVoice;
    }

    utterance.onstart = () => {
        updateTtsUI(true);
    };

    utterance.onend = () => {
        updateTtsUI(false);
    };

    utterance.onerror = (e) => {
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
            console.warn('SpeechSynthesis error:', e);
        }
        updateTtsUI(false);
    };

    tts.utterance = utterance;
    window.speechSynthesis.speak(utterance);
}

if (els.btnTtsAdapter) els.btnTtsAdapter.addEventListener('click', toggleTts);
window.addEventListener('beforeunload', stopTts);
window.addEventListener('pagehide', stopTts);

function resetSimulator() {
    state.severity = 0.8;
    state.speed = 5;
    if (els.inputSeverity) els.inputSeverity.value = 0.8;
    if (els.valSeverity) els.valSeverity.textContent = '80%';
    state.font = 'outfit';
    state.accommodations = { zorzi: false, pastel: false, graphemes: false, silentLetters: false, syllables: false };
    state.activeProfile = 'custom';
    state.isInitialPlaceholder = true;
    syncAccommodationInputs();
    renderProfilePills();
    updateText(DEFAULT_TEXT);
    switchTab('adapter');
    if (typeof showToast === 'function') {
        showToast("Application réinitialisée", "info");
    }
}
window.__onResetApp = resetSimulator;

function init() {
    loadSavedProfiles();
    const hasUrlConfig = applyUrlParams();
    updateText(state.text);
    syncAccommodationInputs();
    renderProfilePills();
    switchTab('adapter');

    if (hasUrlConfig && typeof showToast === 'function') {
        showToast("Profil d'aménagement chargé depuis le lien !", "info");
    }
    window.fa?.createIcons?.(document.body);
}

// Export for headless automated tests
if (typeof window !== 'undefined') {
    window.SimDyslexieEngine = {
        state,
        tokenize,
        mutateToken,
        findGraphemes,
        findSilentLetters,
        formatTokenText,
        getPrevWord,
        startMutationInterval,
        renderOutput,
        renderAdapter,
        updateText,
        OPEN_ER_WORDS
    };
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        tokenize,
        mutateToken,
        findGraphemes,
        findSilentLetters,
        formatTokenText,
        getPrevWord,
        OPEN_ER_WORDS
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
