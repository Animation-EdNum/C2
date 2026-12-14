/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/**
 * ScoreManager - Handles detailed scoring stats and rendering of the stats modal.
 */
const ScoreManager = {
    appId: null,
    stats: {}, // structure: { mode: { diffKey: { totalAttempts, totalSuccess, firstTrySuccess, mistakes } } }

    MODE_LABELS: {
        'dec_to_bin': 'Décimal → binaire',
        'bin_to_dec': 'Binaire → décimal',
        'encode': 'Encodage',
        'decode': 'Décodage',
        'train': 'Entraînement (parité)',
        'path': 'Routage réseau',
        'chal': 'Mode pilotage',
        'read': 'Mode décodage',
        'detect': 'Détection d\'erreur',
        'simulator': 'Chasse au trésor (simulateur)',
        'draw': 'Mode dessin',
        'jeu_de_la_grue': 'Jeu de la grue',
        'reseau_de_tri': 'Réseau de tri',
        'dresseur_neurones': 'Dresseur de neurones',
        'guided': 'Détective IA (guidé)',
        'free': 'Détective IA (libre)',
        'challenge': 'Détective IA (défi)',
        'color': 'Par couleur',
        'shape': 'Par forme',
        'quantity': 'Par quantité',
        'size': 'Par taille',
        'nombres': 'Nombres',
        'lettres': 'Lettres',
        'sort': 'Mode tri',
        'scenarios': 'Mode scénarios',
        'find_image': 'Lis et trouve',
        'find_word': '1 image → 3 mots'
    },

    DIFF_LABELS: {
        // binary apps (bit count)
        '4': 'Facile (4 bits)',
        '6': 'Moyen (6 bits)',
        '8': 'Difficile (8 bits)',
        '10': 'Extrême (10 bits)',
        // generic string levels
        'easy': 'Facile',
        'medium': 'Moyen',
        'hard': 'Difficile',
        'extreme': 'Extrême',
        // bit_de_parite grid sizes
        'grid4': 'Facile (4×4)',
        'grid5': 'Moyen (5×5)',
        'grid6': 'Difficile (6×6)',
        'grid7': 'Extrême (7×7)'
    },

    SUPPORTED_DIFF_IDS: {
        'easy': ['diff-easy', 'read-diff-easy', 'draw-diff-easy', 'diff-btn-easy', 'sc-diff-easy'],
        'medium': ['diff-medium', 'read-diff-medium', 'draw-diff-medium', 'diff-btn-medium', 'sc-diff-medium'],
        'hard': ['diff-hard', 'read-diff-hard', 'draw-diff-hard', 'diff-btn-hard', 'sc-diff-hard'],
        'extreme': ['diff-extreme', 'read-diff-extreme', 'draw-diff-extreme', 'diff-btn-extreme'],
        '4': ['diff-easy'],
        '6': ['diff-medium'],
        '8': ['diff-hard'],
        '10': ['diff-extreme'],
        'grid4': ['diff-easy'],
        'grid5': ['diff-medium'],
        'grid6': ['diff-hard'],
        'grid7': ['diff-extreme']
    },

    _supportedDiffCache: {},

    // Internal sentinel used when difficulty is null/undefined (mode has no levels)
    _NO_DIFF: '_nodiff_',

    _diffKey(difficulty) {
        return (difficulty === null || difficulty === undefined) ? this._NO_DIFF : String(difficulty);
    },

    getModeLabel(mode) {
        const fallback = this.MODE_LABELS[mode] || mode;
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t('scores.mode.' + mode, fallback);
        }
        return fallback;
    },

    getDiffLabel(difficulty) {
        const key = this._diffKey(difficulty);
        const fallback = this.DIFF_LABELS[key] || String(difficulty);
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t('scores.diff.' + key, fallback);
        }
        return fallback;
    },

    _escapeHtml(unsafe) {
        if (unsafe === null || unsafe === undefined) {
            return '';
        }
        return String(unsafe)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    },

    init(appId) {
        this.appId = appId;
        this.loadStats();
        this.injectModalHtml();

        if (!this._listenerAdded) {
            document.addEventListener('click', (e) => {
                if (e.target.closest('[data-action="show-stats"]')) {
                    this.showModal();
                }
            });
            this._listenerAdded = true;
        }
    },

    loadStats() {
        const data = localStorage.getItem(`c2_stats_${this.appId}`);
        if (data) {
            try {
                this.stats = JSON.parse(data);
                // Clean up obsolete password scores if present
                if (this.stats && this.stats.password) {
                    delete this.stats.password;
                    this.saveStats();
                }
                // Heal totalAttempts if needed
                for (const mode in this.stats) {
                    for (const key in this.stats[mode]) {
                        const st = this.stats[mode][key];
                        if (st) {
                            const minAttempts = (st.totalSuccess || 0) + (st.mistakes || 0);
                            if ((st.totalAttempts || 0) < minAttempts) {
                                st.totalAttempts = minAttempts;
                            }
                        }
                    }
                }
            } catch (e) {
                this.stats = {};
            }
        } else {
            this.stats = {};
        }
    },

    saveStats() {
        localStorage.setItem(`c2_stats_${this.appId}`, JSON.stringify(this.stats));
    },

    ensurePath(mode, difficulty) {
        const key = this._diffKey(difficulty);
        if (!this.stats[mode]) {
            this.stats[mode] = {};
        }
        if (!this.stats[mode][key]) {
            this.stats[mode][key] = {
                totalAttempts: 0,
                totalSuccess: 0,
                firstTrySuccess: 0,
                mistakes: 0,
                streak: 0
            };
        }
    },

    addSuccess(mode, difficulty, mistakesMade) {
        this.ensurePath(mode, difficulty);
        const st = this.stats[mode][this._diffKey(difficulty)];
        st.totalAttempts++;
        st.totalSuccess++;
        let adaptiveShown = false;
        if (mistakesMade === 0) {
            st.firstTrySuccess++;
            st.streak = (st.streak || 0) + 1;
            if (st.streak === 3) {
                adaptiveShown = this.checkAdaptiveDifficulty(mode, difficulty) === true;
            }
        } else {
            st.streak = 0;
        }
        this.saveStats();
        return adaptiveShown;
    },

    addMistake(mode, difficulty) {
        this.ensurePath(mode, difficulty);
        const st = this.stats[mode][this._diffKey(difficulty)];
        st.totalAttempts++;
        st.mistakes++;
        st.streak = 0;
        this.saveStats();
    },

    checkAdaptiveDifficulty(mode, difficulty) {
        const upgrades = {
            'easy': 'medium',
            'medium': 'hard',
            'hard': 'extreme',
            '4': '6',
            '6': '8',
            '8': '10',
            'grid4': 'grid5',
            'grid5': 'grid6',
            'grid6': 'grid7'
        };
        const diffStr = String(difficulty);
        let nextDiff = upgrades[diffStr];
        if (mode === 'sort' && diffStr === 'easy') {
            nextDiff = 'hard';
        }
        if (nextDiff) {
            if (this.isDifficultySupported(nextDiff, mode)) {
                const nextDiffLabel = this.DIFF_LABELS[nextDiff] || nextDiff;
                return this.showAdaptivePopup(nextDiff, nextDiffLabel, mode);
            }
        }
        return false;
    },

    isDifficultySupported(nextDiff, mode) {
        const cacheKey = mode ? `${mode}_${nextDiff}` : nextDiff;
        if (this._supportedDiffCache[cacheKey] !== undefined) {
            return this._supportedDiffCache[cacheKey];
        }
        if (document.querySelector(`[data-diff="${nextDiff}"]`)) {
            this._supportedDiffCache[cacheKey] = true;
            return true;
        }
        if (mode) {
            const modeSpecificIds = [`${mode}-diff-${nextDiff}`, `${mode}-${nextDiff}`];
            for (const id of modeSpecificIds) {
                if (document.getElementById(id)) {
                    this._supportedDiffCache[cacheKey] = true;
                    return true;
                }
            }
        }
        if (this.SUPPORTED_DIFF_IDS[nextDiff]) {
            for (const id of this.SUPPORTED_DIFF_IDS[nextDiff]) {
                if (document.getElementById(id)) {
                    this._supportedDiffCache[cacheKey] = true;
                    return true;
                }
            }
        }
        this._supportedDiffCache[cacheKey] = false;
        return false;
    },

    _applyDifficultyFallback(nextDiffKey, mode) {
        const candidateIds = [];
        if (mode) {
            candidateIds.push(`${mode}-diff-${nextDiffKey}`);
            candidateIds.push(`${mode}-${nextDiffKey}`);
        }
        if (this.SUPPORTED_DIFF_IDS[nextDiffKey]) {
            candidateIds.push(...this.SUPPORTED_DIFF_IDS[nextDiffKey]);
        }
        candidateIds.push(`diff-${nextDiffKey}`, `diff-btn-${nextDiffKey}`);

        for (const id of candidateIds) {
            const el = document.getElementById(id);
            if (el && typeof el.click === 'function') {
                if (!el.classList.contains('active')) {
                    el.click();
                    return;
                }
            }
        }

        const dataEl = document.querySelector(`[data-diff="${nextDiffKey}"]`);
        if (dataEl && typeof dataEl.click === 'function' && !dataEl.classList.contains('active')) {
            dataEl.click();
        }
    },

    showAdaptivePopup(nextDiffKey, nextDiffLabel, mode) {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('noNudges') === '1') {
            return false;
        }

        const t = function (key, fallback) {
            if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
                return window.I18N.t(key, fallback);
            }
            return fallback;
        };

        this.isAdaptivePopupOpen = true;

        let popup = document.getElementById('adaptive-difficulty-popup');
        if (!popup) {
            const promptIntro = t('scores.adaptive_prompt_prefix', 'Tu as réussi ce niveau 3 fois du premier coup. Veux-tu essayer le niveau ');
            const promptSuffix = t('scores.adaptive_prompt_suffix', ' ?');
            popup = document.createElement('div');
            popup.id = 'adaptive-difficulty-popup';
            popup.className = 'ui-modal-overlay z-top';
            popup.setAttribute('aria-hidden', 'true');
            popup.setAttribute('role', 'dialog');

            const content = document.createElement('div');
            content.className = 'ui-modal-content ui-modal-prompt';

            const titleEl = document.createElement('h2');
            titleEl.textContent = t('scores.adaptive_title', '🌟 Niveau maîtrisé !');

            const pEl = document.createElement('p');
            const strongEl = document.createElement('strong');
            const nextSpan = document.createElement('span');
            nextSpan.id = 'adaptive-next-label';
            strongEl.appendChild(nextSpan);
            pEl.append(document.createTextNode(promptIntro), strongEl, document.createTextNode(promptSuffix));

            const actionsEl = document.createElement('div');
            actionsEl.className = 'ui-modal-prompt-actions';

            const btnYesEl = document.createElement('button');
            btnYesEl.id = 'btn-adaptive-yes';
            btnYesEl.className = 'btn btn-new';
            btnYesEl.textContent = t('scores.adaptive_yes', 'Oui, allons-y !');

            const btnNoEl = document.createElement('button');
            btnNoEl.id = 'btn-adaptive-no';
            btnNoEl.className = 'btn btn-outline-error';
            btnNoEl.textContent = t('scores.adaptive_no', 'Non, je reste ici');

            actionsEl.append(btnYesEl, btnNoEl);
            content.append(titleEl, pEl, actionsEl);
            popup.appendChild(content);
            document.body.appendChild(popup);

            document.getElementById('btn-adaptive-no').addEventListener('click', () => {
                this.isAdaptivePopupOpen = false;
                popup.classList.remove('active');
                popup.setAttribute('aria-hidden', 'true');
                window.dispatchEvent(new CustomEvent('c2_adaptive_dismissed', {
                    detail: { difficulty: nextDiffKey, mode: mode }
                }));
            });
        }

        const labelEl = document.getElementById('adaptive-next-label');
        if (labelEl) {
            labelEl.textContent = t(`scores.diff.${nextDiffKey}`, nextDiffLabel);
        }

        const btnYes = document.getElementById('btn-adaptive-yes');
        // Remove old listeners by cloning
        const newBtnYes = btnYes.cloneNode(true);
        btnYes.parentNode.replaceChild(newBtnYes, btnYes);

        newBtnYes.addEventListener('click', () => {
            this.isAdaptivePopupOpen = false;
            popup.classList.remove('active');
            popup.setAttribute('aria-hidden', 'true');
            window.dispatchEvent(new CustomEvent('c2_change_difficulty', {
                detail: { difficulty: nextDiffKey, mode: mode }
            }));
            this._applyDifficultyFallback(nextDiffKey, mode);
        });

        // Small delay to allow potential confettis or other animations to be seen before modal
        setTimeout(() => {
            popup.classList.add('active');
            popup.setAttribute('aria-hidden', 'false');
        }, 400);

        return true;
    },

    clearCurrentAppStats() {
        this.stats = {};
        if (this.appId) {
            try {
                localStorage.removeItem(`c2_stats_${this.appId}`);
            } catch (e) {}
        }
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('c2_scores_reset', { detail: { appId: this.appId } }));
        }
    },

    resetScores() {
        const confirmMsg = (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function')
            ? window.I18N.t('scores.reset_confirm', "Voulez-vous vraiment réinitialiser toutes vos statistiques pour cette application ?")
            : "Voulez-vous vraiment réinitialiser toutes vos statistiques pour cette application ?";
        if (confirm(confirmMsg)) {
            this.stats = {};
            this.saveStats();
            this.renderModalContent();
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('c2_scores_reset', { detail: { appId: this.appId } }));
            }
        }
    },

    injectModalHtml() {
        if (document.getElementById('score-details-modal')) {
            return;
        }

        const t = function (key, fallback) {
            if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
                return window.I18N.t(key, fallback);
            }
            return fallback;
        };

        const modalHtml = `
            <div id="score-details-modal" class="ui-modal-overlay" aria-hidden="true" role="dialog" aria-labelledby="score-modal-title">
                <div class="ui-modal-content" id="score-modal-content">
                    <button class="ui-btn-close" id="btn-close-score-modal" aria-label="${t('common.close', 'Fermer')}" data-html2canvas-ignore="true"><i data-fa="xmark"></i></button>
                    <h2 id="score-modal-title">
                        <i data-fa="dt-chart-pie" style="--fa-secondary: #22c55e; --fa-secondary-opacity: 1; --fa-primary: #ef4444; --fa-primary-opacity: 1;"></i>
                        ${t('scores.modal_title', 'Statistiques détaillées')}
                    </h2>
                    <div class="modal-student-bar">
                        <label for="score-student-name"><strong>${t('modal_export.student_name', 'Élève :')}</strong></label>
                        <input type="text" id="score-student-name" class="modal-student-input" placeholder="${t('modal_export.student_placeholder', "Prénom et Nom de l'élève")}" autocomplete="name">
                    </div>
                    <div id="score-modal-body"></div>
                    <div class="score-modal-actions" data-html2canvas-ignore="true">
                        <button type="button" class="btn btn-outline-error btn-small btn-reset-scores" id="btn-reset-scores-action">
                            <i data-fa="arrows-rotate"></i> ${t('scores.reset_btn', 'Réinitialiser les scores')}
                        </button>
                        <button type="button" class="btn btn-primary btn-small btn-export-scores" id="btn-export-scores-action">
                            <i data-fa="arrow-down-to-square"></i> ${t('scores.export_btn', 'Exporter en image (PNG)')}
                        </button>
                    </div>
                </div>
            </div>
        `;
        const parser = new DOMParser();
        const doc = parser.parseFromString(modalHtml, 'text/html');
        while (doc.body.firstChild) {
            document.body.appendChild(doc.body.firstChild);
        }

        // Attacher les gestionnaires d'événements pour la conformité CSP (pas de onclick inline)
        const closeBtn = document.getElementById('btn-close-score-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
        }
        const resetBtn = document.getElementById('btn-reset-scores-action');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetScores());
        }

        const loadModalExporter = async () => {
            if (window.ModalExporter) {
                return;
            }
            if (typeof document === 'undefined') {
                return;
            }
            const rootPath = document.querySelector('link[rel="root"]')?.getAttribute('href') || './';
            const s = document.createElement('script');
            s.src = (rootPath.endsWith('/') ? rootPath : rootPath + '/') + 'assets/js/modal-export.js';
            await new Promise((resolve) => {
                s.onload = resolve;
                s.onerror = resolve;
                document.head.appendChild(s);
            });
        };

        const exportBtn = document.getElementById('btn-export-scores-action');
        if (exportBtn) {
            exportBtn.addEventListener('click', async () => {
                await loadModalExporter();
                if (window.ModalExporter && typeof window.ModalExporter.exportModal === 'function') {
                    window.ModalExporter.exportModal(document.getElementById('score-modal-content'), { appName: this.appId });
                }
            });
        }

        const studentInput = document.getElementById('score-student-name');
        if (studentInput) {
            try {
                studentInput.value = localStorage.getItem('c2_student_name') || '';
            } catch (e) {}
            studentInput.addEventListener('input', (e) => {
                try {
                    localStorage.setItem('c2_student_name', e.target.value.trim());
                } catch (err) {}
            });
        }

        if (!window.ModalExporter) {
            loadModalExporter();
        }

        this.addSwipeToClose();
        if (typeof window.fa?.createIcons === 'function') {
            window.fa.createIcons();
        }
    },

    addSwipeToClose() {
        let touchStartX = 0;
        let touchStartY = 0;
        const modalContent = document.getElementById('score-modal-content');
        if (!modalContent) {
            return;
        }

        modalContent.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });

        modalContent.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const touchEndY = e.changedTouches[0].screenY;
            const dy = touchEndY - touchStartY;
            const dx = touchEndX - touchStartX;

            const isMobile = window.innerWidth <= 600;

            if (isMobile && dy > 50 && Math.abs(dy) > Math.abs(dx)) {
                this.closeModal(); // Swipe down
            } else if (!isMobile && dx > 50 && Math.abs(dx) > Math.abs(dy)) {
                this.closeModal(); // Swipe right
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('score-details-modal');
                if (modal && modal.classList.contains('active')) {
                    this.closeModal();
                }
            }
        });
    },

    showModal() {
        const modal = document.getElementById('score-details-modal');
        if (!modal) {
            return;
        }
        const studentInput = document.getElementById('score-student-name');
        if (studentInput) {
            try {
                studentInput.value = localStorage.getItem('c2_student_name') || '';
            } catch (e) {}
        }
        this.renderModalContent();
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        if (typeof window.fa?.createIcons === 'function') {
            window.fa.createIcons();
        }
    },

    closeModal() {
        const modal = document.getElementById('score-details-modal');
        if (!modal) {
            return;
        }
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    },

    renderModalContent() {
        const body = document.getElementById('score-modal-body');
        if (!body) {
            return;
        }

        body.replaceChildren();

        const t = function (key, fallback) {
            if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
                return window.I18N.t(key, fallback);
            }
            return fallback;
        };

        if (Object.keys(this.stats).length === 0) {
            const emptyContainer = document.createElement('div');
            emptyContainer.className = 'stat-empty-state';

            const iconDiv = document.createElement('div');
            iconDiv.className = 'stat-empty-icon';
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'dt-chart-pie');
            icon.setAttribute('style', '--fa-secondary: #22c55e; --fa-secondary-opacity: 0.6; --fa-primary: #ef4444; --fa-primary-opacity: 0.6;');
            iconDiv.appendChild(icon);

            const titleP = document.createElement('p');
            titleP.className = 'stat-empty-title';
            titleP.textContent = t('scores.no_data', 'Aucune statistique pour le moment');

            const subP = document.createElement('p');
            subP.className = 'stat-empty-subtitle';
            subP.textContent = t('scores.no_data_sub', 'Résous des défis dans l\'application pour voir tes réussites et ta progression s\'afficher ici !');

            emptyContainer.appendChild(iconDiv);
            emptyContainer.appendChild(titleP);
            emptyContainer.appendChild(subP);
            body.appendChild(emptyContainer);
            if (typeof window.fa?.createIcons === 'function') {
                window.fa.createIcons();
            }
            return;
        }

        for (const mode in this.stats) {
            const modeName = this.getModeLabel(mode);
            const diffs = Object.keys(this.stats[mode]);

            let aggSuccess1st = 0;
            let aggSuccessMore = 0;
            let aggMistakes = 0;
            let totalSuccess = 0;

            for (const diff in this.stats[mode]) {
                const st = this.stats[mode][diff];
                aggSuccess1st += Number(st.firstTrySuccess) || 0;
                aggSuccessMore += (Number(st.totalSuccess) || 0) - (Number(st.firstTrySuccess) || 0);
                aggMistakes += Number(st.mistakes) || 0;
                totalSuccess += Number(st.totalSuccess) || 0;
            }

            const totalActions = totalSuccess + aggMistakes;

            const modeContainer = document.createElement('div');
            modeContainer.className = 'stat-mode-container';

            const title = document.createElement('h3');
            title.className = 'stat-mode-title';
            title.textContent = modeName;
            modeContainer.appendChild(title);

            const chartWrapper = document.createElement('div');
            chartWrapper.className = 'stat-chart-wrapper';

            const donutChart = this.generateDonutChart(aggSuccess1st, aggSuccessMore, aggMistakes);
            chartWrapper.appendChild(donutChart);

            const legend = document.createElement('div');
            legend.className = 'stat-legend';

            const createLegendItem = (colorClass, labelText, valueText) => {
                const item = document.createElement('div');
                item.className = 'stat-legend-item';

                const colorDiv = document.createElement('div');
                colorDiv.className = `stat-legend-color ${colorClass}`;

                const labelSpan = document.createElement('span');
                labelSpan.className = 'stat-legend-label';
                labelSpan.textContent = labelText;

                const valueSpan = document.createElement('span');
                valueSpan.className = 'stat-legend-value';
                valueSpan.textContent = valueText;

                item.appendChild(colorDiv);
                item.appendChild(labelSpan);
                item.appendChild(valueSpan);
                return item;
            };

            if (this.appId === 'machine_a_trier') {
                legend.appendChild(createLegendItem('color-success-1st', t('scores.success_col', 'Succès'), String(aggSuccess1st)));
            } else {
                legend.appendChild(createLegendItem('color-success-1st', t('scores.first_try_col', 'Du 1er coup'), String(aggSuccess1st)));
                legend.appendChild(createLegendItem('color-success-more', t('scores.with_tries', 'Avec essais'), String(aggSuccessMore)));
            }
            legend.appendChild(createLegendItem('color-mistakes', t('scores.mistakes_col', 'Erreurs'), String(aggMistakes)));

            const effDiv = document.createElement('div');
            effDiv.style.marginTop = '10px';
            effDiv.style.fontSize = '12px';
            effDiv.style.fontWeight = 'bold';
            effDiv.style.opacity = '0.8';

            const strong = document.createElement('strong');
            strong.textContent = t('scores.global_efficiency', 'Efficacité globale : ');
            effDiv.appendChild(strong);

            const effText = document.createTextNode(`${totalActions > 0 ? Math.round((totalSuccess / totalActions) * 100) : 0}%`);
            effDiv.appendChild(effText);

            legend.appendChild(effDiv);
            chartWrapper.appendChild(legend);
            modeContainer.appendChild(chartWrapper);

            const isNoDiff = diffs.length === 1 && diffs[0] === this._NO_DIFF;
            if (!isNoDiff) {
                const tableWrapper = document.createElement('div');
                tableWrapper.className = 'stat-table-wrapper';

                const table = document.createElement('table');
                table.className = 'stat-table';

                const thead = document.createElement('thead');
                const trHead = document.createElement('tr');
                const headers = this.appId === 'machine_a_trier'
                    ? [t('scores.level_col', 'Difficulté'), t('scores.success_col', 'Succès'), t('scores.mistakes_col', 'Erreurs')]
                    : [t('scores.level_col', 'Difficulté'), t('scores.first_try_col', '1er coup'), t('scores.total_col', 'Total'), t('scores.mistakes_col', 'Erreurs')];
                headers.forEach(text => {
                    const th = document.createElement('th');
                    th.textContent = text;
                    trHead.appendChild(th);
                });
                thead.appendChild(trHead);
                table.appendChild(thead);

                const tbody = document.createElement('tbody');
                for (const diff in this.stats[mode]) {
                    if (diff === this._NO_DIFF) {
                        continue;
                    }
                    const st = this.stats[mode][diff];
                    const diffName = this.getDiffLabel(diff);

                    const tr = document.createElement('tr');

                    const tdDiff = document.createElement('td');
                    const tdStrong = document.createElement('strong');
                    tdStrong.textContent = diffName;
                    tdDiff.appendChild(tdStrong);
                    tr.appendChild(tdDiff);

                    if (this.appId === 'machine_a_trier') {
                        const td1 = document.createElement('td');
                        td1.textContent = String(st.totalSuccess);
                        tr.appendChild(td1);
                    } else {
                        const td1 = document.createElement('td');
                        td1.textContent = String(st.firstTrySuccess);
                        tr.appendChild(td1);

                        const td2 = document.createElement('td');
                        td2.textContent = String(st.totalSuccess);
                        tr.appendChild(td2);
                    }

                    const td3 = document.createElement('td');
                    td3.textContent = String(st.mistakes);
                    tr.appendChild(td3);

                    tbody.appendChild(tr);
                }
                table.appendChild(tbody);
                tableWrapper.appendChild(table);
                modeContainer.appendChild(tableWrapper);
            }
            body.appendChild(modeContainer);
        }

        // Trigger animation reset by re-setting stroke-dashoffset after a short delay
        setTimeout(() => {
            document.querySelectorAll('.stat-donut-circle').forEach(circle => {
                const target = circle.getAttribute('data-target');
                if (target) {
                    circle.style.strokeDashoffset = target;
                }
            });
        }, 50);
    },


    generateDonutChart(s1, s2, m) {
        const total = s1 + s2 + m;
        if (total === 0) {
            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'stat-donut-container';
            emptyDiv.style.display = 'flex';
            emptyDiv.style.alignItems = 'center';
            emptyDiv.style.justifyContent = 'center';
            emptyDiv.style.border = '2px dashed rgba(0,0,0,0.1)';
            emptyDiv.style.borderRadius = '50%';
            emptyDiv.style.fontSize = '12px';
            emptyDiv.style.color = 'rgba(0,0,0,0.4)';
            emptyDiv.textContent = 'Aucune donnée';
            return emptyDiv;
        }

        const radius = 50;
        const circ = 2 * Math.PI * radius;

        const p1 = (s1 / total) * 100;
        const p2 = this.appId === 'machine_a_trier' ? 0 : (s2 / total) * 100;
        const p3 = (m / total) * 100;

        const off1 = 0;
        const off2 = (p1 / 100) * circ;
        const off3 = ((p1 + p2) / 100) * circ;

        const createCircle = (percent, offset, colorClass) => {
            const dash = (percent / 100) * circ;
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('class', `stat-donut-circle ${colorClass}`);
            circle.setAttribute('cx', '70');
            circle.setAttribute('cy', '70');
            circle.setAttribute('r', String(radius));
            circle.setAttribute('stroke-dasharray', String(circ));
            circle.setAttribute('stroke-dashoffset', String(circ));
            circle.setAttribute('data-target', String(circ - dash));
            circle.setAttribute('style', `transform: rotate(${(offset / circ) * 360}deg); transform-origin: center;`);
            return circle;
        };

        const container = document.createElement('div');
        container.className = 'stat-donut-container';

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'stat-donut');
        svg.setAttribute('viewBox', '0 0 140 140');

        const bgCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        bgCircle.setAttribute('class', 'stat-donut-bg');
        bgCircle.setAttribute('cx', '70');
        bgCircle.setAttribute('cy', '70');
        bgCircle.setAttribute('r', String(radius));

        svg.appendChild(bgCircle);
        svg.appendChild(createCircle(p1, 0, 'color-success-1st'));
        if (this.appId !== 'machine_a_trier') {
            svg.appendChild(createCircle(p2, (p1 / 100) * circ, 'color-success-more'));
        }
        svg.appendChild(createCircle(p3, ((p1 + p2) / 100) * circ, 'color-mistakes'));

        container.appendChild(svg);

        const overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.top = '50%';
        overlay.style.left = '50%';
        overlay.style.transform = 'translate(-50%, -50%)';
        overlay.style.textAlign = 'center';
        overlay.style.lineHeight = '1';

        const numberDiv = document.createElement('div');
        numberDiv.style.fontSize = '24px';
        numberDiv.style.fontWeight = '800';
        numberDiv.textContent = String(s1 + s2);

        const labelDiv = document.createElement('div');
        labelDiv.style.fontSize = '10px';
        labelDiv.style.textTransform = 'uppercase';
        labelDiv.style.opacity = '0.6';
        labelDiv.textContent = 'Succès';

        overlay.appendChild(numberDiv);
        overlay.appendChild(labelDiv);

        container.appendChild(overlay);

        return container;
    }
};

window.ScoreManager = ScoreManager;
