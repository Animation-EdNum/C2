/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/**
 * Cherche et trouve — Moteur de jeu (Mode 1 : Lis et trouve ; Mode 2 : 1 image -> 3 mots).
 * Fonctionne 100% hors-ligne sans innerHTML, en FR et de-CH.
 */
(function (root) {
    'use strict';

    const STORAGE_TYPO_KEY = 'c2_cherche_trouve_typo';
    const STORAGE_TIMER_KEY = 'c2_cherche_trouve_timer';
    const STORAGE_BEST_KEY = 'c2_cherche_trouve_best_times';

    const BOARD_SIZES = {
        easy: 15,
        medium: 30,
        hard: 50
    };

    const REVERSE_SIZES = {
        easy: 10,
        medium: 15,
        hard: 20
    };

    const MAX_TIER_BY_DIFF = {
        easy: 1,
        medium: 2,
        hard: 3
    };

    const STREAK_MILESTONES = new Set([5, 10, 15, 25, 50]);
    const ERROR_COOLDOWN_SECONDS = 3;

    const state = {
        mode: 'find_image',
        difficulty: 'easy',
        typo: 'script',
        timerVisible: true,
        boardItems: [],
        activeTargets: [null, null, null],
        remainingQueue: [],
        foundIds: new Set(),
        focusedSlot: null,
        reverseQueue: [],
        reverseIndex: 0,
        reverseChoices: [],
        reverseLocked: false,
        errorCooldownActive: false,
        cooldownSecondsLeft: 0,
        roundComplete: false,
        foundCount: 0,
        totalCount: 15,
        roundMistakes: 0,
        itemMistakes: 0,
        streak: 0,
        timerStarted: false,
        timerRunning: false,
        elapsedMs: 0,
        lastTickAt: 0
    };

    let timerIntervalId = null;
    let reverseAdvanceTimer = null;
    let cooldownIntervalId = null;
    let cooldownTimeoutId = null;
    const pendingTileTimers = new Set();

    function t(key, fallback, vars) {
        if (root.I18N && typeof root.I18N.t === 'function') {
            return root.I18N.t(key, fallback, vars);
        }
        if (!vars) {
            return fallback;
        }
        let text = String(fallback);
        const keys = Object.keys(vars);
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
        }
        return text;
    }

    function getLocale() {
        if (root.I18N && root.I18N.locale === 'de') {
            return 'de';
        }
        return 'fr';
    }

    function getItemLabel(item) {
        if (!item) {
            return '';
        }
        return getLocale() === 'de' ? item.de : item.fr;
    }

    function getItemDistractors(item) {
        if (!item) {
            return [];
        }
        return getLocale() === 'de' ? item.distractorsDe : item.distractorsFr;
    }

    function isReducedMotion() {
        return typeof root.matchMedia === 'function' &&
            root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function shuffleArray(list) {
        const arr = list.slice();
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    }

    function scheduleTileTimer(fn, delay) {
        const id = setTimeout(() => {
            pendingTileTimers.delete(id);
            fn();
        }, delay);
        pendingTileTimers.add(id);
        return id;
    }

    function renderCooldownState() {
        const stage = document.getElementById('game-stage');
        const banner = document.getElementById('cooldown-banner');
        const bannerText = document.getElementById('cooldown-banner-text');
        const grid = document.getElementById('chercher-grid');
        const choices = document.getElementById('reverse-choices');
        const active = state.errorCooldownActive;

        if (stage) {
            stage.classList.toggle('is-cooldown', active);
        }
        if (grid) {
            grid.setAttribute('aria-busy', active ? 'true' : 'false');
        }
        if (choices) {
            choices.setAttribute('aria-busy', active ? 'true' : 'false');
        }
        if (banner) {
            banner.hidden = !active;
        }
        if (bannerText && active) {
            bannerText.textContent = t('cherche_et_trouve.cooldown_wait', '⏳ Attends {sec} s…', {
                sec: state.cooldownSecondsLeft
            });
        }
    }

    function clearErrorCooldown() {
        if (cooldownIntervalId) {
            clearInterval(cooldownIntervalId);
            cooldownIntervalId = null;
        }
        if (cooldownTimeoutId) {
            clearTimeout(cooldownTimeoutId);
            cooldownTimeoutId = null;
        }
        state.errorCooldownActive = false;
        state.cooldownSecondsLeft = 0;
        renderCooldownState();
    }

    function applyErrorCooldown() {
        clearErrorCooldown();
        state.errorCooldownActive = true;
        state.cooldownSecondsLeft = ERROR_COOLDOWN_SECONDS;
        renderCooldownState();

        cooldownIntervalId = setInterval(() => {
            state.cooldownSecondsLeft--;
            if (state.cooldownSecondsLeft > 0) {
                renderCooldownState();
            }
        }, 1000);

        cooldownTimeoutId = setTimeout(() => {
            clearErrorCooldown();
        }, ERROR_COOLDOWN_SECONDS * 1000);
    }

    function clearPendingTimers() {
        if (reverseAdvanceTimer) {
            clearTimeout(reverseAdvanceTimer);
            reverseAdvanceTimer = null;
        }
        clearErrorCooldown();
        pendingTileTimers.forEach((id) => {
            clearTimeout(id);
        });
        pendingTileTimers.clear();
    }

    function stopTimer() {
        if (state.timerRunning && state.lastTickAt > 0) {
            state.elapsedMs += Math.max(0, Date.now() - state.lastTickAt);
        }
        state.timerRunning = false;
        state.lastTickAt = 0;
        if (timerIntervalId) {
            clearInterval(timerIntervalId);
            timerIntervalId = null;
        }
    }

    function formatTime(ms) {
        const totalSec = Math.max(0, Math.floor(ms / 1000));
        const min = Math.floor(totalSec / 60);
        const sec = totalSec % 60;
        return String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
    }

    function renderTimer() {
        const timerEl = document.getElementById('hud-timer');
        const toggleBtn = document.getElementById('timer-toggle-btn');
        const showIcon = document.getElementById('timer-icon-show');
        const hideIcon = document.getElementById('timer-icon-hide');
        const currentMs = state.timerRunning && state.lastTickAt > 0
            ? state.elapsedMs + Math.max(0, Date.now() - state.lastTickAt)
            : state.elapsedMs;

        if (timerEl) {
            timerEl.textContent = state.timerVisible
                ? formatTime(currentMs)
                : t('cherche_et_trouve.timer_hidden', 'Masqué');
        }
        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', state.timerVisible ? 'true' : 'false');
            toggleBtn.classList.toggle('timer-hidden', !state.timerVisible);
        }
        if (showIcon && hideIcon) {
            showIcon.style.display = state.timerVisible ? '' : 'none';
            hideIcon.style.display = state.timerVisible ? 'none' : '';
        }
    }

    function startTimerIfNeeded() {
        if (state.roundComplete) {
            return;
        }
        if (!state.timerStarted) {
            state.timerStarted = true;
            state.elapsedMs = 0;
        }
        if (!state.timerRunning) {
            state.timerRunning = true;
            state.lastTickAt = Date.now();
            if (timerIntervalId) {
                clearInterval(timerIntervalId);
            }
            timerIntervalId = setInterval(renderTimer, 500);
        }
    }

    function announce(msg) {
        const zone = document.getElementById('live-announce');
        if (zone) {
            zone.textContent = msg;
        }
    }

    function updateDifficultyButtons() {
        const diffBtns = document.querySelectorAll('.diff-pill');
        const isReverse = state.mode === 'find_word';
        const labelKeys = isReverse
            ? {
                easy: ['cherche_et_trouve.diff_easy_cards', 'Facile · 10'],
                medium: ['cherche_et_trouve.diff_medium_cards', 'Moyen · 15'],
                hard: ['cherche_et_trouve.diff_hard_cards', 'Difficile · 20']
            }
            : {
                easy: ['cherche_et_trouve.diff_easy', 'Facile · 15'],
                medium: ['cherche_et_trouve.diff_medium', 'Moyen · 30'],
                hard: ['cherche_et_trouve.diff_hard', 'Difficile · 50']
            };

        for (let i = 0; i < diffBtns.length; i++) {
            const btn = diffBtns[i];
            const diff = btn.getAttribute('data-diff');
            const isActive = diff === state.difficulty;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            const span = btn.querySelector('span');
            if (span && labelKeys[diff]) {
                span.textContent = t(labelKeys[diff][0], labelKeys[diff][1]);
            }
        }
    }

    function updateHud() {
        const progressLabelEl = document.getElementById('hud-progress-label');
        const progressEl = document.getElementById('hud-progress');
        const fillEl = document.getElementById('hud-progress-fill');
        const accEl = document.getElementById('hud-accuracy');
        const streakPill = document.getElementById('hud-streak-pill');
        const streakEl = document.getElementById('hud-streak');

        if (progressLabelEl) {
            progressLabelEl.textContent = state.mode === 'find_word'
                ? t('cherche_et_trouve.hud_cards', 'Cartes')
                : t('cherche_et_trouve.hud_images', 'Images');
        }
        if (progressEl) {
            progressEl.textContent = state.foundCount + ' / ' + state.totalCount;
        }
        if (fillEl) {
            const pct = state.totalCount > 0
                ? Math.round((state.foundCount / state.totalCount) * 100)
                : 0;
            fillEl.style.width = pct + '%';
        }
        if (accEl) {
            const totalAttempts = state.foundCount + state.roundMistakes;
            const acc = totalAttempts > 0
                ? Math.round((state.foundCount / totalAttempts) * 100)
                : 100;
            accEl.textContent = acc + ' %';
        }
        if (streakPill && streakEl) {
            if (state.streak >= 2) {
                streakPill.style.display = 'inline-flex';
                streakEl.textContent = '×' + state.streak;
            } else {
                streakPill.style.display = 'none';
            }
        }
        renderTimer();
    }

    function getPoolForDifficulty(difficulty, requiredCount) {
        const allItems = Array.isArray(root.CHERCHE_TROUVE_ITEMS) ? root.CHERCHE_TROUVE_ITEMS : [];
        const maxTier = MAX_TIER_BY_DIFF[difficulty] || 3;
        const primary = shuffleArray(allItems.filter((item) => item.tier <= maxTier));
        if (primary.length >= requiredCount) {
            return primary.slice(0, requiredCount);
        }
        const usedIds = new Set(primary.map((item) => item.id));
        const extra = shuffleArray(allItems.filter((item) => !usedIds.has(item.id)));
        return primary.concat(extra).slice(0, requiredCount);
    }

    function createTileElement(item) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'board-tile';
        btn.setAttribute('data-item-id', item.id);
        btn.setAttribute('aria-label', getItemLabel(item));

        const svg = root.buildChercheTrouveSvg(document, item.shapes);
        btn.appendChild(svg);

        const sparkles = document.createElement('span');
        sparkles.className = 'tile-sparkles';
        sparkles.setAttribute('aria-hidden', 'true');
        for (let i = 1; i <= 4; i++) {
            const dot = document.createElement('span');
            dot.className = 'tile-spark s' + i;
            sparkles.appendChild(dot);
        }
        btn.appendChild(sparkles);

        const marker = document.createElement('span');
        marker.className = 'found-marker';
        marker.setAttribute('aria-hidden', 'true');
        const checkIcon = document.createElement('i');
        checkIcon.setAttribute('data-fa', 'check');
        marker.appendChild(checkIcon);
        btn.appendChild(marker);

        return btn;
    }

    function renderWordDock() {
        for (let slot = 0; slot < 3; slot++) {
            const pill = document.getElementById('word-pill-' + slot);
            if (!pill) {
                continue;
            }
            const item = state.activeTargets[slot];
            if (!item) {
                pill.textContent = '✓';
                pill.disabled = true;
                pill.removeAttribute('data-item-id');
                pill.classList.add('is-done');
                pill.classList.remove('is-focused');
                pill.setAttribute('aria-pressed', 'false');
            } else {
                const label = getItemLabel(item);
                pill.textContent = label;
                pill.disabled = false;
                pill.setAttribute('data-item-id', item.id);
                pill.classList.remove('is-done');
                const isFocused = state.focusedSlot === slot;
                pill.classList.toggle('is-focused', isFocused);
                pill.setAttribute('aria-pressed', isFocused ? 'true' : 'false');
            }
        }
    }

    function renderBoard() {
        const grid = document.getElementById('chercher-grid');
        if (!grid) {
            return;
        }
        grid.setAttribute('data-grid-size', String(state.boardItems.length));
        grid.replaceChildren();
        for (let i = 0; i < state.boardItems.length; i++) {
            const tile = createTileElement(state.boardItems[i]);
            grid.appendChild(tile);
        }
        root.fa?.createIcons?.(grid);
        renderWordDock();
    }

    function getBestTimes() {
        try {
            const raw = root.localStorage?.getItem(STORAGE_BEST_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveBestTimes(map) {
        try {
            root.localStorage?.setItem(STORAGE_BEST_KEY, JSON.stringify(map));
        } catch (e) { }
    }

    function getNextDiffInfo() {
        const nextDiff = state.difficulty === 'easy'
            ? 'medium'
            : (state.difficulty === 'medium' ? 'hard' : null);
        if (!nextDiff) {
            return null;
        }
        const isReverse = state.mode === 'find_word';
        const label = nextDiff === 'medium'
            ? (isReverse ? t('cherche_et_trouve.diff_medium_cards', 'Moyen · 15') : t('cherche_et_trouve.diff_medium', 'Moyen · 30'))
            : (isReverse ? t('cherche_et_trouve.diff_hard_cards', 'Difficile · 20') : t('cherche_et_trouve.diff_hard', 'Difficile · 50'));
        return { diff: nextDiff, label: label };
    }

    function showVictoryPanel() {
        stopTimer();
        renderTimer();

        const panelFindImage = document.getElementById('panel-find-image');
        const panelFindWord = document.getElementById('panel-find-word');
        const victoryPanel = document.getElementById('victory-panel');
        const foundChip = document.getElementById('victory-found');
        const accChip = document.getElementById('victory-accuracy');
        const timeChip = document.getElementById('victory-time');
        const timeTextEl = document.getElementById('victory-time-text');
        const bestChip = document.getElementById('victory-best-time');
        const bestTextEl = document.getElementById('victory-best-time-text');
        const nextBtn = document.getElementById('victory-next-diff-btn');
        const nextTextEl = document.getElementById('victory-next-diff-text');

        const totalAttempts = state.foundCount + state.roundMistakes;
        const acc = totalAttempts > 0
            ? Math.round((state.foundCount / totalAttempts) * 100)
            : 100;

        const key = state.mode + '_' + state.difficulty;
        const bestMap = getBestTimes();
        const prevBest = typeof bestMap[key] === 'number' ? bestMap[key] : null;
        const isNewRecord = prevBest === null || state.elapsedMs <= prevBest;
        if (isNewRecord) {
            bestMap[key] = state.elapsedMs;
            saveBestTimes(bestMap);
        }
        const bestMs = bestMap[key];

        if (panelFindImage) {
            panelFindImage.classList.remove('active');
        }
        if (panelFindWord) {
            panelFindWord.classList.remove('active');
        }
        if (victoryPanel) {
            victoryPanel.classList.add('active');
        }
        if (foundChip) {
            foundChip.textContent = t('cherche_et_trouve.victory_found', 'Trouvées : {done} / {total}', {
                done: state.foundCount,
                total: state.totalCount
            });
        }
        if (accChip) {
            accChip.textContent = t('cherche_et_trouve.victory_accuracy', 'Précision : {pct} %', { pct: acc });
        }
        if (timeChip && timeTextEl) {
            timeTextEl.textContent = t('cherche_et_trouve.victory_time', 'Temps réalisé : {time}', {
                time: formatTime(state.elapsedMs)
            });
            timeChip.style.display = state.timerVisible ? 'inline-flex' : 'none';
        }
        if (bestChip && bestTextEl) {
            const bestStr = formatTime(bestMs);
            bestTextEl.textContent = isNewRecord
                ? t('cherche_et_trouve.victory_new_record', 'Nouveau record ! ({time})', { time: bestStr })
                : t('cherche_et_trouve.victory_best_time', 'Record : {time}', { time: bestStr });
            bestChip.style.display = state.timerVisible ? 'inline-flex' : 'none';
        }
        if (nextBtn && nextTextEl) {
            const nextInfo = getNextDiffInfo();
            if (nextInfo) {
                nextTextEl.textContent = t('cherche_et_trouve.next_level', 'Niveau suivant ({label})', {
                    label: nextInfo.label
                });
                nextBtn.setAttribute('data-next-diff', nextInfo.diff);
                nextBtn.style.display = 'inline-flex';
            } else {
                nextBtn.style.display = 'none';
            }
        }

        announce(t('cherche_et_trouve.victory_title', 'Bravo, tu as tout trouvé !'));
        root.playSound?.('win');
        root.launchConfetti?.();
    }

    function handleBoardTileClick(tileBtn) {
        if (!tileBtn || tileBtn.disabled || state.roundComplete || state.mode !== 'find_image' || state.errorCooldownActive) {
            return;
        }
        const itemId = tileBtn.getAttribute('data-item-id');
        if (!itemId || state.foundIds.has(itemId)) {
            return;
        }

        startTimerIfNeeded();

        let matchedSlot = -1;
        for (let slot = 0; slot < state.activeTargets.length; slot++) {
            if (state.activeTargets[slot] && state.activeTargets[slot].id === itemId) {
                matchedSlot = slot;
                break;
            }
        }

        if (matchedSlot !== -1) {
            const matchedItem = state.activeTargets[matchedSlot];
            state.foundIds.add(itemId);
            state.foundCount++;
            state.streak++;

            root.playSound?.('success');
            if (root.ScoreManager) {
                root.ScoreManager.addSuccess('find_image', state.difficulty, state.itemMistakes);
            }
            state.itemMistakes = 0;

            if (STREAK_MILESTONES.has(state.streak) && typeof root.handleStreakCelebration === 'function') {
                root.handleStreakCelebration(state.streak, false, state.foundCount);
            }

            tileBtn.disabled = true;
            if (isReducedMotion()) {
                tileBtn.classList.add('is-found');
            } else {
                tileBtn.classList.add('is-popping');
                scheduleTileTimer(() => {
                    tileBtn.classList.remove('is-popping');
                    tileBtn.classList.add('is-found');
                }, 320);
            }

            state.activeTargets[matchedSlot] = state.remainingQueue.shift() || null;
            if (state.focusedSlot === matchedSlot) {
                state.focusedSlot = null;
            }
            renderWordDock();
            updateHud();

            announce(t('cherche_et_trouve.announce_found', '{word} trouvé ! {done} sur {total}', {
                word: getItemLabel(matchedItem),
                done: state.foundCount,
                total: state.totalCount
            }));

            if (state.foundCount >= state.totalCount) {
                state.roundComplete = true;
                stopTimer();
                renderTimer();
                if (isReducedMotion()) {
                    showVictoryPanel();
                } else {
                    scheduleTileTimer(() => {
                        showVictoryPanel();
                    }, 340);
                }
            }
            return;
        }

        // Erreur de case
        state.roundMistakes++;
        state.itemMistakes++;
        state.streak = 0;
        root.playSound?.('error');
        if (root.ScoreManager) {
            root.ScoreManager.addMistake('find_image', state.difficulty);
        }
        tileBtn.classList.remove('is-wrong');
        void tileBtn.offsetWidth;
        tileBtn.classList.add('is-wrong');
        scheduleTileTimer(() => {
            tileBtn.classList.remove('is-wrong');
        }, 380);
        applyErrorCooldown();
        updateHud();
        announce(t('cherche_et_trouve.announce_cooldown', 'Essaie encore dans {sec} secondes !', {
            sec: ERROR_COOLDOWN_SECONDS
        }));
    }

    function renderReverseCard() {
        const illuEl = document.getElementById('reverse-illustration');
        const item = state.reverseQueue[state.reverseIndex];
        if (!item) {
            return;
        }
        state.reverseLocked = false;

        if (illuEl) {
            illuEl.replaceChildren(root.buildChercheTrouveSvg(document, item.shapes));
        }

        const correctLabel = getItemLabel(item);
        const distractorPool = shuffleArray(getItemDistractors(item) || []);
        const selectedLabels = [correctLabel];
        for (let i = 0; i < distractorPool.length && selectedLabels.length < 3; i++) {
            const candidate = distractorPool[i];
            if (candidate && selectedLabels.indexOf(candidate) === -1) {
                selectedLabels.push(candidate);
            }
        }
        // Sécurité au cas où la liste d'un item manquerait d'éléments uniques
        if (selectedLabels.length < 3) {
            const allItems = Array.isArray(root.CHERCHE_TROUVE_ITEMS) ? root.CHERCHE_TROUVE_ITEMS : [];
            for (let i = 0; i < allItems.length && selectedLabels.length < 3; i++) {
                const fallbackWord = getItemLabel(allItems[i]);
                if (fallbackWord && selectedLabels.indexOf(fallbackWord) === -1) {
                    selectedLabels.push(fallbackWord);
                }
            }
        }

        const options = shuffleArray(selectedLabels.map((label) => ({
            label: label,
            isCorrect: label === correctLabel
        })));
        state.reverseChoices = options;

        for (let i = 0; i < 3; i++) {
            const btn = document.getElementById('choice-btn-' + i);
            if (!btn) {
                continue;
            }
            const opt = options[i];
            btn.disabled = false;
            btn.classList.remove('is-correct', 'is-wrong');
            btn.setAttribute('data-correct', opt && opt.isCorrect ? '1' : '0');
            const labelEl = btn.querySelector('.choice-label');
            if (labelEl) {
                labelEl.textContent = opt ? opt.label : '';
            }
        }
    }

    function handleReverseChoice(index) {
        if (state.mode !== 'find_word' || state.roundComplete || state.reverseLocked || state.errorCooldownActive) {
            return;
        }
        const btn = document.getElementById('choice-btn-' + index);
        if (!btn || btn.disabled) {
            return;
        }
        const opt = state.reverseChoices[index];
        if (!opt) {
            return;
        }

        startTimerIfNeeded();

        if (opt.isCorrect) {
            state.reverseLocked = true;
            state.foundCount++;
            state.streak++;
            btn.classList.add('is-correct');
            root.playSound?.('success');

            if (root.ScoreManager) {
                root.ScoreManager.addSuccess('find_word', state.difficulty, state.itemMistakes);
            }
            state.itemMistakes = 0;

            if (STREAK_MILESTONES.has(state.streak) && typeof root.handleStreakCelebration === 'function') {
                root.handleStreakCelebration(state.streak, false, state.foundCount);
            }

            for (let i = 0; i < 3; i++) {
                const b = document.getElementById('choice-btn-' + i);
                if (b) {
                    b.disabled = true;
                }
            }
            updateHud();

            const nextIndex = state.reverseIndex + 1;
            const isRoundDone = nextIndex >= state.reverseQueue.length;
            if (isRoundDone) {
                stopTimer();
                renderTimer();
            }
            const delay = isReducedMotion() ? 60 : 480;
            reverseAdvanceTimer = setTimeout(() => {
                reverseAdvanceTimer = null;
                if (isRoundDone) {
                    state.roundComplete = true;
                    showVictoryPanel();
                } else {
                    state.reverseIndex = nextIndex;
                    renderReverseCard();
                }
            }, delay);
            return;
        }

        // Mauvais mot choisi
        state.roundMistakes++;
        state.itemMistakes++;
        state.streak = 0;
        root.playSound?.('error');
        if (root.ScoreManager) {
            root.ScoreManager.addMistake('find_word', state.difficulty);
        }
        btn.disabled = true;
        btn.classList.add('is-wrong');
        applyErrorCooldown();
        updateHud();
        announce(t('cherche_et_trouve.announce_cooldown', 'Essaie encore dans {sec} secondes !', {
            sec: ERROR_COOLDOWN_SECONDS
        }));
    }

    function startRound() {
        clearPendingTimers();
        stopTimer();

        state.foundIds = new Set();
        state.focusedSlot = null;
        state.foundCount = 0;
        state.roundMistakes = 0;
        state.itemMistakes = 0;
        state.streak = 0;
        state.roundComplete = false;
        state.timerStarted = false;
        state.elapsedMs = 0;
        state.reverseIndex = 0;
        state.reverseLocked = false;

        const victoryPanel = document.getElementById('victory-panel');
        const panelFindImage = document.getElementById('panel-find-image');
        const panelFindWord = document.getElementById('panel-find-word');

        if (victoryPanel) {
            victoryPanel.classList.remove('active');
        }

        if (state.mode === 'find_word') {
            if (panelFindImage) {
                panelFindImage.classList.remove('active');
            }
            if (panelFindWord) {
                panelFindWord.classList.add('active');
            }
            const count = REVERSE_SIZES[state.difficulty] || 10;
            state.totalCount = count;
            state.reverseQueue = getPoolForDifficulty(state.difficulty, count);
            renderReverseCard();
        } else {
            if (panelFindWord) {
                panelFindWord.classList.remove('active');
            }
            if (panelFindImage) {
                panelFindImage.classList.add('active');
            }
            const count = BOARD_SIZES[state.difficulty] || 15;
            state.totalCount = count;
            const picked = getPoolForDifficulty(state.difficulty, count);
            state.boardItems = shuffleArray(picked);
            const targetOrder = shuffleArray(picked);
            state.activeTargets = [
                targetOrder[0] || null,
                targetOrder[1] || null,
                targetOrder[2] || null
            ];
            state.remainingQueue = targetOrder.slice(3);
            renderBoard();
        }

        updateDifficultyButtons();
        startTimerIfNeeded();
        updateHud();
    }

    function setMode(nextMode) {
        if (nextMode !== 'find_image' && nextMode !== 'find_word') {
            return;
        }
        state.mode = nextMode;
        const tabImg = document.getElementById('tab-find-image');
        const tabWord = document.getElementById('tab-find-word');
        if (tabImg) {
            tabImg.classList.toggle('active', nextMode === 'find_image');
            tabImg.setAttribute('aria-selected', nextMode === 'find_image' ? 'true' : 'false');
        }
        if (tabWord) {
            tabWord.classList.toggle('active', nextMode === 'find_word');
            tabWord.setAttribute('aria-selected', nextMode === 'find_word' ? 'true' : 'false');
        }
        startRound();
    }

    function setDifficulty(nextDiff) {
        if (!BOARD_SIZES[nextDiff]) {
            return;
        }
        state.difficulty = nextDiff;
        startRound();
    }

    function setTypography(nextTypo, skipSave) {
        if (nextTypo !== 'script' && nextTypo !== 'upper' && nextTypo !== 'dys') {
            return;
        }
        state.typo = nextTypo;
        const stage = document.getElementById('game-stage');
        if (stage) {
            stage.classList.remove('typo-script', 'typo-upper', 'typo-dys');
            stage.classList.add('typo-' + nextTypo);
        }
        const typoBtns = document.querySelectorAll('.segmented-control [data-typo]');
        for (let i = 0; i < typoBtns.length; i++) {
            const btn = typoBtns[i];
            const active = btn.getAttribute('data-typo') === nextTypo;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        if (!skipSave) {
            try {
                root.localStorage?.setItem(STORAGE_TYPO_KEY, nextTypo);
            } catch (e) { }
        }
    }

    function toggleTimer(forceVisible, skipSave) {
        state.timerVisible = typeof forceVisible === 'boolean' ? forceVisible : !state.timerVisible;
        renderTimer();
        if (state.roundComplete) {
            const timeChip = document.getElementById('victory-time');
            const bestChip = document.getElementById('victory-best-time');
            if (timeChip) {
                timeChip.style.display = state.timerVisible ? 'inline-flex' : 'none';
            }
            if (bestChip) {
                bestChip.style.display = state.timerVisible ? 'inline-flex' : 'none';
            }
        }
        if (!skipSave) {
            try {
                root.localStorage?.setItem(STORAGE_TIMER_KEY, state.timerVisible ? '1' : '0');
            } catch (e) { }
        }
    }

    function loadPreferences() {
        try {
            const savedTypo = root.localStorage?.getItem(STORAGE_TYPO_KEY);
            if (savedTypo === 'script' || savedTypo === 'upper' || savedTypo === 'dys') {
                setTypography(savedTypo, true);
            } else {
                setTypography('script', true);
            }
            const savedTimer = root.localStorage?.getItem(STORAGE_TIMER_KEY);
            if (savedTimer === '0') {
                toggleTimer(false, true);
            } else {
                toggleTimer(true, true);
            }
        } catch (e) {
            setTypography('script', true);
            toggleTimer(true, true);
        }
    }

    function bindEvents() {
        const grid = document.getElementById('chercher-grid');
        if (grid) {
            grid.addEventListener('click', (e) => {
                const tile = e.target.closest('.board-tile');
                if (tile) {
                    handleBoardTileClick(tile);
                }
            });
        }

        const dock = document.getElementById('words-dock');
        if (dock) {
            dock.addEventListener('click', (e) => {
                const pill = e.target.closest('.word-pill');
                if (!pill || pill.disabled) {
                    return;
                }
                const slot = Number(pill.getAttribute('data-slot'));
                state.focusedSlot = (state.focusedSlot === slot) ? null : slot;
                renderWordDock();
            });
        }

        const choicesContainer = document.getElementById('reverse-choices');
        if (choicesContainer) {
            choicesContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.choice-word-btn');
                if (btn) {
                    handleReverseChoice(Number(btn.getAttribute('data-choice')));
                }
            });
        }

        document.querySelectorAll('.tab-btn[data-mode]').forEach((tab) => {
            tab.addEventListener('click', () => {
                setMode(tab.getAttribute('data-mode'));
            });
        });

        document.querySelectorAll('.diff-pill[data-diff]').forEach((btn) => {
            btn.addEventListener('click', () => {
                setDifficulty(btn.getAttribute('data-diff'));
            });
        });

        document.querySelectorAll('.segmented-control [data-typo]').forEach((btn) => {
            btn.addEventListener('click', () => {
                setTypography(btn.getAttribute('data-typo'));
            });
        });

        const timerToggleBtn = document.getElementById('timer-toggle-btn');
        if (timerToggleBtn) {
            timerToggleBtn.addEventListener('click', () => {
                toggleTimer();
            });
        }

        const newRoundBtn = document.getElementById('new-round-btn');
        if (newRoundBtn) {
            newRoundBtn.addEventListener('click', () => {
                startRound();
            });
        }

        const replayBtn = document.getElementById('victory-replay-btn');
        if (replayBtn) {
            replayBtn.addEventListener('click', () => {
                startRound();
            });
        }

        const nextDiffBtn = document.getElementById('victory-next-diff-btn');
        if (nextDiffBtn) {
            nextDiffBtn.addEventListener('click', () => {
                const nextDiff = nextDiffBtn.getAttribute('data-next-diff');
                if (nextDiff && BOARD_SIZES[nextDiff]) {
                    setDifficulty(nextDiff);
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) {
                return;
            }
            const tag = document.activeElement ? document.activeElement.tagName : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
                return;
            }
            if (state.mode === 'find_word' && !state.roundComplete) {
                if (e.key === '1' || e.key === '2' || e.key === '3') {
                    e.preventDefault();
                    handleReverseChoice(Number(e.key) - 1);
                }
            }
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && state.timerRunning && state.lastTickAt > 0) {
                state.elapsedMs += Math.max(0, Date.now() - state.lastTickAt);
                state.lastTickAt = 0;
            } else if (!document.hidden && state.timerRunning && state.lastTickAt === 0 && !state.roundComplete) {
                state.lastTickAt = Date.now();
            }
        });

        root.addEventListener('c2_change_difficulty', (e) => {
            if (!e || !e.detail) {
                return;
            }
            if (e.detail.difficulty && BOARD_SIZES[e.detail.difficulty]) {
                state.difficulty = e.detail.difficulty;
                startRound();
            }
        });
    }

    function initApp() {
        if (root.ScoreManager && typeof root.ScoreManager.init === 'function') {
            root.ScoreManager.init('cherche_et_trouve');
            root.ScoreManager.checkAdaptiveDifficulty = function () {
                return false;
            };
        }
        loadPreferences();
        bindEvents();
        startRound();
        root.I18N?.apply?.(document);
        root.fa?.createIcons?.();
    }

    root.__onResetApp = function () {
        clearPendingTimers();
        stopTimer();
        try {
            root.localStorage?.removeItem(STORAGE_BEST_KEY);
        } catch (e) { }
        state.mode = 'find_image';
        state.difficulty = 'easy';
        setTypography('script', true);
        toggleTimer(true, true);
        setMode('find_image');
    };

    root.ChercheTrouveEngine = {
        getState: () => ({
            mode: state.mode,
            difficulty: state.difficulty,
            typo: state.typo,
            timerVisible: state.timerVisible,
            foundCount: state.foundCount,
            totalCount: state.totalCount,
            roundMistakes: state.roundMistakes,
            streak: state.streak,
            errorCooldownActive: state.errorCooldownActive,
            cooldownSecondsLeft: state.cooldownSecondsLeft,
            roundComplete: state.roundComplete,
            activeTargetIds: state.activeTargets.map((item) => (item ? item.id : null)),
            boardItemIds: state.boardItems.map((item) => item.id),
            reverseItemId: state.reverseQueue[state.reverseIndex] ? state.reverseQueue[state.reverseIndex].id : null,
            reverseChoices: state.reverseChoices.slice()
        }),
        startRound: startRound,
        setMode: setMode,
        setDifficulty: setDifficulty,
        setTypography: setTypography,
        toggleTimer: toggleTimer,
        getItemLabel: getItemLabel
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})(typeof window !== 'undefined' ? window : globalThis);
