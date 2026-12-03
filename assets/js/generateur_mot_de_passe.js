/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */

(function () {
    'use strict';

    // ==========================================
    // CONSTANTS & WEAK PATTERN DICTIONARIES
    // ==========================================
    const COMMON_WEAK_WORDS = [
        'password', 'motdepasse', 'pass', 'admin', 'login', '123456', '12345678', '123456789',
        'azerty', 'qwerty', 'abcdef', 'iloveyou', 'letmein', 'welcome', 'monkey', 'dragon',
        'master', 'football', 'shadow', 'sunshine', 'princess', 'soleil', 'bonjour', 'chocolat',
        'secret', 'test', 'superman', 'batman', 'pokemon'
    ];

    const COMMON_SEQUENCES = [
        '123', '321', '1234', '2345', '3456', '4567', '5678', '6789', '7890',
        '111', '222', '333', '444', '555', '666', '777', '888', '999', '000',
        'abcd', 'bcde', 'cdef', 'defg', 'efgh', 'fghi', 'ghij', 'hijk', 'ijkl', 'jklm',
        'klmn', 'lmno', 'mnop', 'nopq', 'opqr', 'pqrs', 'qrst', 'rstu', 'stuv', 'tuvw', 'uvwx', 'vwxy', 'wxyz',
        'azer', 'zert', 'erty', 'rtyu', 'tyui', 'yuio', 'uiop',
        'qsdf', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl',
        'wxcv', 'xcvb', 'cvbn',
        'qwer', 'wert', 'asdf', 'zxcv'
    ];

    // ==========================================
    // DOM REFERENCES
    // ==========================================
    // Tabs
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    // Generator inputs (Mode 1 - Créer)
    const elBaseWordInput = document.getElementById('generator-base-word');
    const elNumberInput = document.getElementById('generator-number');
    const elServiceInput = document.getElementById('generator-service');
    const elSpecCharInput = document.getElementById('generator-special-char');
    const elMinLengthSlider = document.getElementById('generator-min-length');
    const elMinLengthVal = document.getElementById('min-length-val');
    const elAutoRepeatCheck = document.getElementById('generator-auto-repeat');
    const elElementsOrderContainer = document.getElementById('elements-order-container');

    // Created password output elements (Mode 1)
    const elCreatedPwInput = document.getElementById('created-password-input');
    const elCreatedPwToggle = document.getElementById('created-password-toggle');
    const elCreatedColoredPreview = document.getElementById('created-colored-preview');
    const elCreatedLengthNotice = document.getElementById('created-length-notice');
    const elCreatedStrengthBar = document.getElementById('created-strength-bar');
    const elCreatedStrengthStatus = document.getElementById('created-strength-status');
    const elCreatedTimeEstimate = document.getElementById('created-time-estimate');

    // Tested password elements (Mode 2 - Tester)
    const elPasswordInput = document.getElementById('password-input');
    const elPasswordToggle = document.getElementById('password-toggle');
    const elPasswordCopy = document.getElementById('password-copy');
    const elStrengthBar = document.getElementById('strength-bar');
    const elStrengthStatus = document.getElementById('strength-status');
    const elColoredPreview = document.getElementById('password-colored-preview');
    const elPatternWarning = document.getElementById('pattern-warning');
    const elGaugeFill = document.getElementById('gauge-fill');
    const elGaugeBadge = document.getElementById('gauge-badge');
    const elTimeEstimate = document.getElementById('time-estimate-text');

    // Projection & Header
    const elProjectionBtn = document.getElementById('projection-toggle-btn');
    const elProjectionText = document.getElementById('projectionToggleText');

    // ==========================================
    // STATE
    // ==========================================
    let passwordUnlockedMode1 = false;
    let passwordUnlockedMode2 = false;
    let elementsOrder = ['word', 'number', 'service'];
    let lastGeneratedParts = null;
    let currentTab = 'create';

    // ==========================================
    // TAB MANAGEMENT
    // ==========================================
    function switchTab(tabId, updateUrl = true) {
        currentTab = tabId;

        tabButtons.forEach(btn => {
            const isSelected = btn.dataset.tab === tabId;
            btn.classList.toggle('active', isSelected);
            btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            btn.setAttribute('tabindex', isSelected ? '0' : '-1');
        });

        tabContents.forEach(content => {
            const matches = content.id === `view-${tabId}`;
            content.classList.toggle('active', matches);
            content.hidden = !matches;
        });

        if (updateUrl) {
            try {
                const url = new URL(window.location.href);
                url.searchParams.set('tab', tabId);
                window.history.replaceState({}, '', url.toString());
            } catch (e) {
                // ignore
            }
        }

        window.fa?.createIcons?.();
    }

    // Keyboard navigation between tabs (ArrowLeft, ArrowRight, Home, End)
    const tabList = document.querySelector('.tabs, .app-tabs-nav');
    if (tabList) {
        tabList.addEventListener('keydown', (e) => {
            const tabsArray = Array.from(tabButtons);
            const index = tabsArray.indexOf(document.activeElement);
            if (index === -1) return;

            let nextIndex = index;
            if (e.key === 'ArrowRight') {
                nextIndex = (index + 1) % tabsArray.length;
            } else if (e.key === 'ArrowLeft') {
                nextIndex = (index - 1 + tabsArray.length) % tabsArray.length;
            } else if (e.key === 'Home') {
                nextIndex = 0;
            } else if (e.key === 'End') {
                nextIndex = tabsArray.length - 1;
            } else {
                return;
            }

            e.preventDefault();
            tabsArray[nextIndex].focus();
            const newTabId = tabsArray[nextIndex].dataset.tab;
            if (typeof playSound === 'function') playSound('click');
            switchTab(newTabId);
        });
    }

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (typeof playSound === 'function') playSound('click');
            switchTab(btn.dataset.tab);
        });
    });

    // ==========================================
    // WEAK PATTERNS DETECTION
    // ==========================================
    const gt = (key, fallback, params) => {
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t(key, fallback, params);
        }
        if (!params || typeof fallback !== 'string') {
            return fallback;
        }
        return fallback.replace(/\{(\w+)\}/g, (match, name) => (Object.prototype.hasOwnProperty.call(params, name) ? params[name] : match));
    };

    function detectWeakPatterns(pw) {
        if (!pw) return [];
        const warnings = [];
        const lower = pw.toLowerCase();

        // 1. Common weak dictionary words
        for (const w of COMMON_WEAK_WORDS) {
            if (lower.includes(w)) {
                warnings.push(gt('generateur_mot_de_passe.warn_dict', 'Contient un mot trop classique ou prévisible (« {word} »).', { word: w }));
                break;
            }
        }

        // 2. Keyboard sequences (4+ keys in sequence)
        for (const seq of COMMON_SEQUENCES) {
            if (lower.includes(seq)) {
                warnings.push(gt('generateur_mot_de_passe.warn_seq', 'Contient une suite de clavier ou de chiffres évidente (« {seq} »).', { seq }));
                break;
            }
        }

        // 3. Repeated characters (3+ identical characters in a row, e.g., 'aaa', '111', '!!!')
        const repeatMatch = pw.match(/(.)\1{2,}/);
        if (repeatMatch) {
            warnings.push(gt('generateur_mot_de_passe.warn_repeat', 'Contient des répétitions de caractères consécutifs (« {rep} »).', { rep: repeatMatch[0] }));
        }

        // 4. Repeated base chunk (e.g., 'ChatChat', 'LapinLapin')
        const chunkRepeatMatch = pw.match(/(.{3,})\1+/i);
        if (chunkRepeatMatch && !repeatMatch) {
            warnings.push(gt('generateur_mot_de_passe.warn_repeat', 'Contient un motif répété (« {rep} »).', { rep: chunkRepeatMatch[1] }));
        }

        return warnings;
    }

    // ==========================================
    // CRACK TIME ESTIMATION
    // ==========================================
    function estimateCrackTime(pw, patterns = []) {
        if (!pw) return gt('generateur_mot_de_passe.time_instant', 'instantané');

        const len = pw.length;
        const hasUpper = /\p{Lu}/u.test(pw);
        const hasLower = /\p{Ll}/u.test(pw);
        const hasNumber = /\p{Nd}/u.test(pw);
        const hasSpecial = /[^\p{L}\p{N}]/u.test(pw);
        const typesCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0);

        let poolSize = 0;
        if (hasLower) poolSize += 26;
        if (hasUpper) poolSize += 26;
        if (hasNumber) poolSize += 10;
        if (hasSpecial) poolSize += 32;
        if (poolSize === 0) poolSize = 1;

        let combinations = Math.pow(poolSize, len);

        // Apply dictionary/pattern discount if it contains repeated sub-strings
        let hasRepeatedPattern = false;
        for (let i = 2; i <= Math.floor(len / 2); i++) {
            let sub = pw.substring(0, i);
            const escaped = sub.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            if (pw.replace(new RegExp(escaped, 'g'), '').length === 0) {
                hasRepeatedPattern = true;
                break;
            }
        }
        if (hasRepeatedPattern) {
            combinations = Math.pow(poolSize, Math.floor(len / 2));
        }

        // Penalty for detected weak patterns
        if (patterns.length > 0) {
            combinations = combinations / Math.pow(1000, patterns.length);
        }

        // Conservative: assume a multi-GPU rig with a fast hash (MD5/NTLM)
        const guessesPerSecond = 1e12; // 1 trillion guesses/sec
        let seconds = combinations / guessesPerSecond;

        // Enforce realistic bounds based on length and types
        if (len < 8 || patterns.length >= 2) {
            seconds = Math.min(seconds, 5);
        } else if (len < 12) {
            if (typesCount < 3 || patterns.length > 0) {
                seconds = Math.min(seconds, 3600);
            } else {
                seconds = Math.min(seconds, 86400 * 7);
            }
        } else { // len >= 12
            if (typesCount < 3) {
                seconds = Math.min(seconds, 86400 * 30);
            } else if (patterns.length > 0) {
                seconds = Math.min(seconds, 86400 * 180);
            }
        }

        if (seconds < 1) {
            return gt('generateur_mot_de_passe.time_instant', 'instantané');
        } else if (seconds < 60) {
            return gt('generateur_mot_de_passe.time_seconds', 'quelques secondes');
        } else if (seconds < 3600) {
            return gt('generateur_mot_de_passe.time_minutes', 'quelques minutes');
        } else if (seconds < 86400) {
            return gt('generateur_mot_de_passe.time_hours', 'quelques heures');
        } else if (seconds < 2592000) {
            return gt('generateur_mot_de_passe.time_days', 'quelques jours');
        } else if (seconds < 31536000) {
            return gt('generateur_mot_de_passe.time_months', 'quelques mois');
        } else if (seconds < 3153600000) {         // < 100 years
            return gt('generateur_mot_de_passe.time_years', 'quelques années');
        } else if (seconds < 3.1536e12) {          // < 100 000 years
            return gt('generateur_mot_de_passe.time_centuries', 'des siècles');
        } else {
            return gt('generateur_mot_de_passe.time_millions', "des millions d'années");
        }
    }

    // ==========================================
    // GENERATOR LOGIC
    // ==========================================
    function generatePedagogicalPassword(word, number, service, specChar, order, minLength = 12, autoRepeat = false) {
        if (!word || word.length < 4) {
            return { password: "", parts: null };
        }

        const parsedMin = Number(minLength);
        const targetLength = Number.isFinite(parsedMin) ? parsedMin : 12;
        const safeNumber = number || "";
        const safeSpec = specChar || "";
        const serviceAbbr = service ? service.substring(0, 3).toLowerCase() : "";
        const serviceBlock = safeSpec + serviceAbbr;

        // Capitalize deterministically for memorability:
        let modifiedBase;
        const isAllLower = word === word.toLowerCase();
        const isAllUpper = word === word.toUpperCase();
        if (isAllLower || isAllUpper) {
            modifiedBase = word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        } else {
            modifiedBase = word;
        }

        const otherLength = safeNumber.length + serviceBlock.length;
        const rawLength = modifiedBase.length + otherLength;
        const neededRepeat = Math.max(1, Math.ceil((targetLength - otherLength) / word.length));
        const repeatCount = autoRepeat ? neededRepeat : 1;
        const modifiedWord = modifiedBase.repeat(repeatCount);

        const parts = {
            word: modifiedWord,
            wordUnit: modifiedBase,
            repeatCount: repeatCount,
            neededRepeat: neededRepeat,
            number: safeNumber,
            service: serviceBlock,
            special: safeSpec
        };

        const pw = order.map(key => parts[key] || '').join('');
        return {
            password: pw,
            parts: parts,
            rawLength: rawLength,
            minLength: targetLength,
            missingChars: Math.max(0, targetLength - pw.length),
            repeatCount: repeatCount
        };
    }

    function appendPreviewChip(containerEl, className, label, text) {
        const span = document.createElement('span');
        span.className = `pw-block ${className}`;
        span.textContent = text;
        span.title = `${label} : ${text}`;
        containerEl.appendChild(span);
    }

    function renderColoredPreviewInto(containerEl, parts, order) {
        if (!containerEl) {
            return;
        }

        const linkedInput = (containerEl === elCreatedColoredPreview)
            ? elCreatedPwInput
            : (containerEl === elColoredPreview ? elPasswordInput : null);

        if (!parts || !parts.word || (linkedInput && linkedInput.type === 'password')) {
            containerEl.replaceChildren();
            containerEl.style.display = 'none';
            return;
        }

        containerEl.replaceChildren();
        const blockConfig = {
            word: { className: 'pw-block-word', label: gt('generateur_mot_de_passe.block_word', 'Mot') },
            number: { className: 'pw-block-number', label: gt('generateur_mot_de_passe.block_number', 'Nombre') },
            service: { className: 'pw-block-service', label: gt('generateur_mot_de_passe.block_service_name', 'Caractère / Site') }
        };

        for (const key of order) {
            const text = parts[key];
            if (!text || !blockConfig[key]) {
                continue;
            }
            if (key === 'word' && parts.repeatCount > 1 && parts.wordUnit) {
                for (let r = 0; r < parts.repeatCount; r++) {
                    appendPreviewChip(containerEl, blockConfig[key].className, blockConfig[key].label, parts.wordUnit);
                }
            } else {
                appendPreviewChip(containerEl, blockConfig[key].className, blockConfig[key].label, text);
            }
        }
        containerEl.style.display = 'flex';
    }

    function renderCreatedLengthNotice(pw, parts, minLength) {
        if (!elCreatedLengthNotice) {
            return;
        }
        if (!pw || !parts) {
            elCreatedLengthNotice.replaceChildren();
            elCreatedLengthNotice.hidden = true;
            return;
        }

        const targetLen = Number.isFinite(minLength) ? minLength : 12;
        const missing = Math.max(0, targetLen - pw.length);
        const textSpan = document.createElement('span');
        textSpan.className = 'created-length-text';
        elCreatedLengthNotice.replaceChildren(textSpan);

        if (missing > 0) {
            elCreatedLengthNotice.className = 'created-length-notice is-short';
            textSpan.textContent = missing === 1
                ? gt('generateur_mot_de_passe.length_short_one', '📏 {len} / {min} caractères (il en manque 1) : rallonge ton mot de base ou indique un site.', { len: pw.length, min: targetLen })
                : gt('generateur_mot_de_passe.length_short_many', '📏 {len} / {min} caractères (il en manque {missing}) : rallonge ton mot de base ou indique un site.', { len: pw.length, min: targetLen, missing });

            if (elAutoRepeatCheck && parts.neededRepeat > 1) {
                const repeatBtn = document.createElement('button');
                repeatBtn.type = 'button';
                repeatBtn.className = 'created-repeat-btn';
                repeatBtn.textContent = gt('generateur_mot_de_passe.repeat_word_btn', 'Répéter ×{count}', { count: parts.neededRepeat });
                repeatBtn.addEventListener('click', () => {
                    elAutoRepeatCheck.checked = true;
                    if (typeof playSound === 'function') {
                        playSound('click');
                    }
                    autoGeneratePassword();
                });
                elCreatedLengthNotice.appendChild(repeatBtn);
            }
        } else if (parts.repeatCount > 1) {
            elCreatedLengthNotice.className = 'created-length-notice is-repeated';
            textSpan.textContent = gt('generateur_mot_de_passe.length_repeated', '🔁 {len} / {min} caractères : mot répété ×{count} pour atteindre le minimum.', { len: pw.length, min: targetLen, count: parts.repeatCount });

            if (elAutoRepeatCheck) {
                const unrepeatBtn = document.createElement('button');
                unrepeatBtn.type = 'button';
                unrepeatBtn.className = 'created-repeat-btn';
                unrepeatBtn.textContent = gt('generateur_mot_de_passe.unrepeat_word_btn', 'Ne pas répéter');
                unrepeatBtn.addEventListener('click', () => {
                    elAutoRepeatCheck.checked = false;
                    if (typeof playSound === 'function') {
                        playSound('click');
                    }
                    autoGeneratePassword();
                });
                elCreatedLengthNotice.appendChild(unrepeatBtn);
            }
        } else {
            elCreatedLengthNotice.className = 'created-length-notice is-ok';
            textSpan.textContent = gt('generateur_mot_de_passe.length_ok', '✅ {len} / {min} caractères — longueur atteinte !', { len: pw.length, min: targetLen });
        }

        elCreatedLengthNotice.hidden = false;
    }

    function autoGeneratePassword() {
        const baseWord = elBaseWordInput.value.trim();
        const numberVal = elNumberInput.value.trim();
        const serviceVal = elServiceInput.value.trim();
        const specChar = elSpecCharInput.value;
        const minLength = parseInt(elMinLengthSlider ? elMinLengthSlider.value : '12', 10);
        const autoRepeat = Boolean(elAutoRepeatCheck && elAutoRepeatCheck.checked);

        if (baseWord.length >= 4 && /^\d{1,4}$/.test(numberVal)) {
            const res = generatePedagogicalPassword(baseWord, numberVal, serviceVal, specChar, elementsOrder, minLength, autoRepeat);
            lastGeneratedParts = res.parts;
            if (elCreatedPwInput) {
                elCreatedPwInput.value = res.password;
            }
            updateCreatedPasswordUI(res.password, res.parts, minLength);
        } else {
            lastGeneratedParts = null;
            if (elCreatedPwInput) {
                elCreatedPwInput.value = '';
            }
            updateCreatedPasswordUI('', null, minLength);
        }
    }

    function updateCreatedPasswordUI(pw, parts, minLength) {
        if (!elCreatedStrengthBar || !elCreatedStrengthStatus) {
            return;
        }
        const targetLength = Number.isFinite(minLength)
            ? minLength
            : parseInt(elMinLengthSlider ? elMinLengthSlider.value : '12', 10);

        if (!pw) {
            elCreatedStrengthBar.style.width = '0%';
            elCreatedStrengthBar.style.backgroundColor = 'var(--error)';
            elCreatedStrengthStatus.textContent = gt('generateur_mot_de_passe.status_waiting', 'En attente');
            if (elCreatedTimeEstimate) {
                elCreatedTimeEstimate.textContent = gt('generateur_mot_de_passe.created_empty_estimate', 'Remplis les 4 blocs pour tester la solidité de ton mot de passe !');
            }
            renderColoredPreviewInto(elCreatedColoredPreview, null, elementsOrder);
            renderCreatedLengthNotice('', null, targetLength);
            return;
        }

        const len = pw.length;
        const hasUpper = /\p{Lu}/u.test(pw);
        const hasLower = /\p{Ll}/u.test(pw);
        const hasNumber = /\p{Nd}/u.test(pw);
        const hasSpecial = /[^\p{L}\p{N}]/u.test(pw);
        const typesCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0);
        const patterns = detectWeakPatterns(pw);

        let score = Math.min(40, Math.floor((len / 12) * 40)) + Math.min(60, typesCount * 15);
        if (patterns.length > 0) score = Math.min(55, Math.max(5, score - (patterns.length * 25)));

        elCreatedStrengthBar.style.width = `${score}%`;

        let color = 'var(--error)';
        let status = gt('generateur_mot_de_passe.strength_weak', 'Faible') + ' ⚠️';

        if (score > 40 && score <= 60) {
            status = gt('generateur_mot_de_passe.strength_medium', 'Moyen') + ' 🔏';
            color = 'var(--warn)';
        } else if (score > 60 && score < 100) {
            status = gt('generateur_mot_de_passe.strength_strong', 'Fort') + ' 👍';
            color = 'var(--accent)';
        } else if (score >= 100) {
            status = gt('generateur_mot_de_passe.strength_very_strong', 'Très fort !') + ' 💪';
            color = 'var(--success)';
        }

        elCreatedStrengthBar.style.backgroundColor = color;
        elCreatedStrengthStatus.textContent = status;

        const timeStr = estimateCrackTime(pw, patterns);
        if (elCreatedTimeEstimate) {
            elCreatedTimeEstimate.replaceChildren();
            elCreatedTimeEstimate.appendChild(document.createTextNode(gt('generateur_mot_de_passe.estimate_prefix', 'Estimation : ')));
            const strongEl = document.createElement('strong');
            strongEl.textContent = timeStr;
            elCreatedTimeEstimate.appendChild(strongEl);
            elCreatedTimeEstimate.appendChild(document.createTextNode(gt('generateur_mot_de_passe.estimate_suffix_created', ' pour pirater ce mot de passe par force brute.')));
        }

        renderColoredPreviewInto(elCreatedColoredPreview, parts, elementsOrder);
        renderCreatedLengthNotice(pw, parts, targetLength);

        const isVeryStrong = score >= 100 && patterns.length === 0;
        if (isVeryStrong && !passwordUnlockedMode1) {
            passwordUnlockedMode1 = true;
            if (typeof playSound === 'function') {
                playSound('success');
            }
            if (typeof launchConfetti === 'function') {
                launchConfetti();
            }
        } else if (!isVeryStrong && passwordUnlockedMode1) {
            passwordUnlockedMode1 = false;
        }
    }

    // ==========================================
    // TESTER MODE UI (Mode 2)
    // ==========================================
    function updateCriterionUI(id, isOk) {
        const item = document.getElementById(id);
        if (!item) return;
        const icon = item.querySelector('.crit-icon');

        if (isOk) {
            item.classList.add('ok');
            if (icon) icon.className = 'crit-icon crit-ok';
        } else {
            item.classList.remove('ok');
            if (icon) icon.className = 'crit-icon crit-ko';
        }
    }

    function updatePasswordChecklist(pw, parts = null) {
        if (!elStrengthBar || !elStrengthStatus) return;

        // Rules
        const hasLength = pw.length >= 12;
        const hasUpper = /\p{Lu}/u.test(pw);
        const hasLower = /\p{Ll}/u.test(pw);
        const hasNumber = /\p{Nd}/u.test(pw);
        const hasSpecial = /[^\p{L}\p{N}]/u.test(pw);

        const typesCount = (hasUpper ? 1 : 0) + (hasLower ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0);
        const hasTypes = typesCount >= 3;

        updateCriterionUI('crit-length', hasLength);
        updateCriterionUI('crit-types', hasTypes);
        updateCriterionUI('crit-upper', hasUpper);
        updateCriterionUI('crit-lower', hasLower);
        updateCriterionUI('crit-number', hasNumber);
        updateCriterionUI('crit-special', hasSpecial);

        // Pattern warnings
        const patterns = detectWeakPatterns(pw);
        if (elPatternWarning) {
            if (patterns.length > 0) {
                elPatternWarning.replaceChildren();
                const titleDiv = document.createElement('div');
                titleDiv.className = 'pattern-warning-title';
                titleDiv.appendChild(document.createTextNode('⚠️ '));
                const titleStrong = document.createElement('strong');
                titleStrong.textContent = gt('generateur_mot_de_passe.pattern_detected', 'Motif détecté :');
                titleDiv.appendChild(titleStrong);
                elPatternWarning.appendChild(titleDiv);

                const ulEl = document.createElement('ul');
                ulEl.className = 'pattern-warning-list';
                patterns.forEach(p => {
                    const li = document.createElement('li');
                    li.textContent = p;
                    ulEl.appendChild(li);
                });
                elPatternWarning.appendChild(ulEl);
                elPatternWarning.style.display = 'block';
            } else {
                elPatternWarning.replaceChildren();
                elPatternWarning.style.display = 'none';
            }
        }

        // Strength calculations
        let score = 0;
        if (pw.length > 0) {
            if (hasLength) {
                score += 40;
            } else {
                score += Math.min(20, Math.floor((pw.length / 12) * 20));
            }

            score += Math.min(60, typesCount * 15);

            if (patterns.length > 0) {
                score = Math.max(5, score - (patterns.length * 15));
            }
        }

        // Adjust fill and labels
        elStrengthBar.style.width = `${score}%`;

        let color = 'var(--error)';
        let status = gt('generateur_mot_de_passe.status_empty', 'Vide');

        if (score === 0 && pw.length > 0) {
            status = gt('generateur_mot_de_passe.strength_very_weak', 'Très faible') + ' ❌';
        } else if (score > 0 && score <= 40) {
            status = gt('generateur_mot_de_passe.strength_weak', 'Faible') + ' ⚠️';
            color = 'var(--error)';
        } else if (score > 40 && score <= 60) {
            status = gt('generateur_mot_de_passe.strength_medium', 'Moyen') + ' 🔏';
            color = 'var(--warn)';
        } else if (score > 60 && score < 100) {
            status = gt('generateur_mot_de_passe.strength_strong', 'Fort') + ' 👍';
            color = 'var(--accent)';
        } else if (score === 100) {
            status = gt('generateur_mot_de_passe.strength_very_strong', 'Très fort !') + ' 💪';
            color = 'var(--success)';
        }

        elStrengthBar.style.backgroundColor = color;
        elStrengthStatus.textContent = status;

        const isSecure = hasLength && hasTypes && patterns.length === 0;

        // Progressive SVG Gauge color & fill
        let gaugeColor = '#ef4444';
        if (score <= 35) {
            gaugeColor = '#ef4444';
        } else if (score <= 65) {
            gaugeColor = '#f59e0b';
        } else if (score <= 85) {
            gaugeColor = '#3b82f6';
        } else if (isSecure) {
            gaugeColor = '#10b981';
        } else {
            gaugeColor = '#f59e0b';
        }

        const fillPercent = isSecure ? 100 : Math.min(85, Math.max(10, Math.floor(score * 0.8)));
        const dashoffset = 251.3 - (251.3 * fillPercent / 100);

        if (elGaugeFill) {
            elGaugeFill.style.strokeDashoffset = dashoffset;
            elGaugeFill.style.stroke = gaugeColor;
        }

        if (elGaugeBadge) {
            if (isSecure) {
                elGaugeBadge.className = 'gauge-badge secure';
                elGaugeBadge.textContent = gt('generateur_mot_de_passe.strength_strong', 'Fort');
            } else {
                elGaugeBadge.className = 'gauge-badge vulnerable';
                elGaugeBadge.textContent = gt('generateur_mot_de_passe.badge_vulnerable', 'Vulnérable');
            }
        }

        // Crack time estimation
        const timeStr = estimateCrackTime(pw, patterns);
        if (elTimeEstimate) {
            elTimeEstimate.replaceChildren();
            const strongEl = document.createElement('strong');
            strongEl.textContent = timeStr;
            elTimeEstimate.appendChild(strongEl);
            elTimeEstimate.appendChild(document.createTextNode(gt('generateur_mot_de_passe.estimate_suffix_test', ' pour pirater ce mot de passe')));
        }

        // Colored preview rendering
        renderColoredPreviewInto(elColoredPreview, parts, elementsOrder);

        // Handle success audio & confetti for Mode 2 (only when robustness is très forte)
        const isVeryStrong = score >= 100 && patterns.length === 0;
        if (isVeryStrong && !passwordUnlockedMode2) {
            passwordUnlockedMode2 = true;
            if (typeof playSound === 'function') {
                playSound('success');
            }
            if (typeof launchConfetti === 'function') {
                launchConfetti();
            }
        } else if (!isVeryStrong && passwordUnlockedMode2) {
            passwordUnlockedMode2 = false;
        }
    }

    // ==========================================
    // ELEMENTS ORDER & KEYBOARD NAVIGATION
    // ==========================================
    function moveElement(index, direction, refocus = false) {
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= elementsOrder.length) return;

        const temp = elementsOrder[index];
        elementsOrder[index] = elementsOrder[targetIndex];
        elementsOrder[targetIndex] = temp;

        renderElementsOrder();
        autoGeneratePassword();

        if (refocus) {
            setTimeout(() => {
                const items = elElementsOrderContainer.querySelectorAll('.order-item');
                if (items[targetIndex]) {
                    items[targetIndex].focus();
                }
            }, 50);
        }
    }

    let draggedIndex = null;

    function renderElementsOrder() {
        if (!elElementsOrderContainer) return;

        elElementsOrderContainer.replaceChildren();
        elElementsOrderContainer.setAttribute('role', 'list');
        elElementsOrderContainer.setAttribute('aria-label', gt('generateur_mot_de_passe.order_aria', 'Ordre des blocs du mot de passe'));

        const labels = {
            word: { text: gt('generateur_mot_de_passe.block_word', 'Mot'), name: gt('generateur_mot_de_passe.block_word', 'Mot') },
            number: { text: gt('generateur_mot_de_passe.block_number', 'Nombre'), name: gt('generateur_mot_de_passe.block_number', 'Nombre') },
            service: { text: gt('generateur_mot_de_passe.block_site_short', 'Site/App'), name: gt('generateur_mot_de_passe.block_service_name', 'Caractère / Site') }
        };

        const specChar = elSpecCharInput ? elSpecCharInput.value : "";
        const serviceVal = elServiceInput ? elServiceInput.value.trim() : "";
        const serviceAbbr = serviceVal ? serviceVal.substring(0, 3).toLowerCase() : "";
        const servicePreviewText = specChar + serviceAbbr;

        let serviceText = "";
        if (serviceVal) {
            serviceText = servicePreviewText;
        } else if (specChar) {
            serviceText = specChar;
        } else {
            serviceText = gt('generateur_mot_de_passe.block_site_short', 'Site/App');
        }
        labels.service.text = serviceText;

        for (let i = 0; i < elementsOrder.length; i++) {
            const key = elementsOrder[i];
            if (!labels[key]) continue;
            const item = document.createElement('div');
            item.className = 'order-item';
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'listitem');
            item.setAttribute('draggable', 'true');
            item.setAttribute('aria-label', `${labels[key].name}, position ${i + 1}/${elementsOrder.length}`);

            // HTML5 Drag and Drop
            item.addEventListener('dragstart', (e) => {
                draggedIndex = i;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', i.toString());
                setTimeout(() => item.classList.add('dragging'), 0);
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
                const allItems = elElementsOrderContainer.querySelectorAll('.order-item');
                allItems.forEach(el => el.classList.remove('drag-over', 'dragging'));
                draggedIndex = null;
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (draggedIndex !== null && draggedIndex !== i) {
                    item.classList.add('drag-over');
                }
            });

            item.addEventListener('dragleave', () => {
                item.classList.remove('drag-over');
            });

            item.addEventListener('drop', (e) => {
                e.preventDefault();
                item.classList.remove('drag-over');
                if (draggedIndex !== null && draggedIndex !== i) {
                    const movedItem = elementsOrder.splice(draggedIndex, 1)[0];
                    elementsOrder.splice(i, 0, movedItem);
                    if (typeof playSound === 'function') playSound('click');
                    renderElementsOrder();
                    autoGeneratePassword();
                }
            });

            // Keyboard navigation (ArrowLeft / ArrowRight)
            item.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowLeft' && i > 0) {
                    e.preventDefault();
                    if (typeof playSound === 'function') playSound('click');
                    moveElement(i, -1, true);
                } else if (e.key === 'ArrowRight' && i < elementsOrder.length - 1) {
                    e.preventDefault();
                    if (typeof playSound === 'function') playSound('click');
                    moveElement(i, 1, true);
                }
            });

            // Left Arrow Button (◀)
            if (i > 0) {
                const leftBtn = document.createElement('button');
                leftBtn.className = 'order-arrow-btn';
                leftBtn.type = 'button';
                leftBtn.setAttribute('draggable', 'false');
                leftBtn.textContent = '◀';
                leftBtn.title = gt('generateur_mot_de_passe.move_left', 'Déplacer à gauche');
                leftBtn.setAttribute('aria-label', `${gt('generateur_mot_de_passe.move_left', 'Déplacer à gauche')} (${labels[key].name})`);
                leftBtn.setAttribute('tabindex', '-1');
                leftBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (typeof playSound === 'function') playSound('click');
                    moveElement(i, -1, false);
                });
                item.appendChild(leftBtn);
            }

            // Text
            const span = document.createElement('span');
            span.textContent = labels[key].text;
            item.appendChild(span);

            // Right Arrow Button (▶)
            if (i < elementsOrder.length - 1) {
                const rightBtn = document.createElement('button');
                rightBtn.className = 'order-arrow-btn';
                rightBtn.type = 'button';
                rightBtn.setAttribute('draggable', 'false');
                rightBtn.textContent = '▶';
                rightBtn.title = gt('generateur_mot_de_passe.move_right', 'Déplacer à droite');
                rightBtn.setAttribute('aria-label', `${gt('generateur_mot_de_passe.move_right', 'Déplacer à droite')} (${labels[key].name})`);
                rightBtn.setAttribute('tabindex', '-1');
                rightBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (typeof playSound === 'function') playSound('click');
                    moveElement(i, 1, false);
                });
                item.appendChild(rightBtn);
            }

            elElementsOrderContainer.appendChild(item);
        }

        window.fa?.createIcons?.();
    }

    // ==========================================
    // PROJECTION / TBI MODE
    // ==========================================
    function setProjectionMode(active) {
        if (active) {
            document.body.classList.add('projection');
            if (elProjectionText) elProjectionText.textContent = gt('common.tbi_exit', 'Quitter mode TNI/TBI');
        } else {
            document.body.classList.remove('projection');
            if (elProjectionText) elProjectionText.textContent = gt('common.tbi_mode', 'Mode TNI/TBI');
        }
        const iconExpand = document.getElementById('icon-proj-expand');
        const iconCompress = document.getElementById('icon-proj-compress');
        if (iconExpand && iconCompress) {
            iconExpand.style.display = active ? 'none' : 'inline-block';
            iconCompress.style.display = active ? 'inline-block' : 'none';
        }
    }

    function toggleProjectionMode() {
        const isProj = document.body.classList.contains('projection');
        setProjectionMode(!isProj);
        if (typeof playSound === 'function') playSound('click');
    }

    if (elProjectionBtn) {
        elProjectionBtn.addEventListener('click', toggleProjectionMode);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.body.classList.contains('projection')) {
            setProjectionMode(false);
        }
    });

    // Helper for clipboard copying
    function setupCopyButton(btnEl, inputEl) {
        if (!btnEl || !inputEl) return;
        btnEl.addEventListener('click', () => {
            const val = inputEl.value;
            if (!val) {
                if (typeof showToast === 'function') {
                    const msg = (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function')
                        ? window.I18N.t('generateur_mot_de_passe.toast_no_password', 'Aucun mot de passe à copier.')
                        : 'Aucun mot de passe à copier.';
                    showToast(msg, 'warn');
                }
                return;
            }
            navigator.clipboard.writeText(val).then(() => {
                const masked = val.length <= 6
                    ? val[0] + '•'.repeat(val.length - 1)
                    : val.substring(0, 3) + '•••' + val.substring(val.length - 2);
                if (typeof showToast === 'function') {
                    const msg = (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function')
                        ? window.I18N.t('generateur_mot_de_passe.toast_copied', `Copié : ${masked}`, { masked })
                        : `Copié : ${masked}`;
                    showToast(msg, 'success');
                }
                if (typeof playSound === 'function') playSound('click');
            }).catch(() => {
                if (typeof showToast === 'function') {
                    const msg = (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function')
                        ? window.I18N.t('generateur_mot_de_passe.toast_copy_error', 'Impossible de copier automatiquement.')
                        : 'Impossible de copier automatiquement.';
                    showToast(msg, 'error');
                }
            });
        });
    }

    // Helper for password visibility toggle
    function setupToggleVisibility(btnEl, inputEl, previewEl, onUnmask) {
        if (!btnEl || !inputEl) return;
        btnEl.addEventListener('click', () => {
            const icon = btnEl.querySelector('[data-fa], svg');
            const isMasking = inputEl.type !== 'password';
            inputEl.type = isMasking ? 'password' : 'text';
            if (previewEl && isMasking) {
                previewEl.replaceChildren();
                previewEl.style.display = 'none';
            } else if (!isMasking && typeof onUnmask === 'function') {
                onUnmask();
            }
            if (icon) {
                icon.setAttribute('data-fa', isMasking ? 'dt-eye' : 'dt-eye-slash');
                window.fa?.createIcons?.();
            }
        });
    }

    // Intercept manual copy on generated password to encourage typing by hand
    if (elCreatedPwInput) {
        elCreatedPwInput.addEventListener('copy', (e) => {
            e.preventDefault();
            if (typeof showToast === 'function') {
                const msg = (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function')
                    ? window.I18N.t('generateur_mot_de_passe.toast_type_by_hand', 'Recopie le mot de passe à la main ! ✍️')
                    : 'Recopie le mot de passe à la main ! ✍️';
                showToast(msg, 'info');
            }
        });
        elCreatedPwInput.addEventListener('cut', (e) => {
            e.preventDefault();
        });
    }

    setupToggleVisibility(elCreatedPwToggle, elCreatedPwInput, elCreatedColoredPreview, autoGeneratePassword);

    setupCopyButton(elPasswordCopy, elPasswordInput);
    setupToggleVisibility(elPasswordToggle, elPasswordInput, elColoredPreview, () => {
        updatePasswordChecklist(elPasswordInput.value, null);
    });

    // Strict input restrictions for block 2 (numbers only) and special character block
    if (elNumberInput) {
        elNumberInput.addEventListener('beforeinput', (e) => {
            if (e.data && /\D/.test(e.data)) {
                e.preventDefault();
            }
        });
        elNumberInput.addEventListener('input', () => {
            const cleaned = elNumberInput.value.replace(/\D/g, '').slice(0, 4);
            if (elNumberInput.value !== cleaned) {
                elNumberInput.value = cleaned;
            }
        });
    }

    if (elSpecCharInput) {
        elSpecCharInput.addEventListener('beforeinput', (e) => {
            if (e.data && /[\p{L}\p{N}\s]/u.test(e.data)) {
                e.preventDefault();
            }
        });
        elSpecCharInput.addEventListener('input', () => {
            const cleaned = elSpecCharInput.value.replace(/[\p{L}\p{N}\s]/gu, '').slice(0, 1);
            if (elSpecCharInput.value !== cleaned) {
                elSpecCharInput.value = cleaned;
            }
        });
    }

    // Generator inputs live reactions
    [elBaseWordInput, elNumberInput, elServiceInput, elSpecCharInput].forEach(input => {
        if (input) {
            input.addEventListener('input', () => {
                renderElementsOrder();
                autoGeneratePassword();
            });
        }
    });

    if (elMinLengthSlider) {
        elMinLengthSlider.addEventListener('input', (e) => {
            if (elMinLengthVal) {
                elMinLengthVal.textContent = e.target.value + ' ' + gt('generateur_mot_de_passe.chars_unit', 'caractères');
            }
            autoGeneratePassword();
        });
    }

    if (elAutoRepeatCheck) {
        elAutoRepeatCheck.addEventListener('change', () => {
            autoGeneratePassword();
        });
    }

    // Manual typing inside test password input (Mode 2)
    if (elPasswordInput) {
        elPasswordInput.addEventListener('input', () => {
            updatePasswordChecklist(elPasswordInput.value, null);
        });
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================
    renderElementsOrder();
    autoGeneratePassword();
    updatePasswordChecklist('', null);

    // URL parameter detection for tab & TBI mode
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const tabParam = urlParams.get('tab');
        if (tabParam && ['create', 'test', 'tips'].includes(tabParam)) {
            switchTab(tabParam, false);
        } else {
            switchTab('create', false);
        }

        if (urlParams.get('mode') === 'tbi' || urlParams.get('tbi') === '1' || urlParams.get('projection') === '1') {
            setProjectionMode(true);
        }
    } catch (e) {
        // ignore
    }

    window.__onResetApp = function () {
        passwordUnlockedMode1 = false;
        passwordUnlockedMode2 = false;
        elementsOrder = ['word', 'number', 'service'];
        lastGeneratedParts = null;
        if (elBaseWordInput) elBaseWordInput.value = '';
        if (elNumberInput) elNumberInput.value = '';
        if (elServiceInput) elServiceInput.value = '';
        if (elSpecCharInput) elSpecCharInput.value = '';
        if (elMinLengthSlider) {
            elMinLengthSlider.value = '12';
        }
        if (elAutoRepeatCheck) {
            elAutoRepeatCheck.checked = false;
        }
        if (elMinLengthVal) {
            elMinLengthVal.textContent = '12 ' + gt('generateur_mot_de_passe.chars_unit', 'caractères');
        }
        if (elPasswordInput) {
            elPasswordInput.value = '';
        }
        renderElementsOrder();
        autoGeneratePassword();
        updatePasswordChecklist('', null);
        switchTab('create', false);
    };

    window.addEventListener('languageChanged', () => {
        if (elMinLengthSlider && elMinLengthVal) {
            elMinLengthVal.textContent = elMinLengthSlider.value + ' ' + gt('generateur_mot_de_passe.chars_unit', 'caractères');
        }
        renderElementsOrder();
        autoGeneratePassword();
        updatePasswordChecklist(elPasswordInput ? elPasswordInput.value : '', null);
    });

})();
