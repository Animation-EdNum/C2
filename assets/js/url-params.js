/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/* ============================================================
   url-params.js — URL Configuration and Sharing Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    applyUrlParameters();
    initShareModal();
});

window.hasSharedGrid = false;
window.keyboardModified = false;
let isShareModalInitialized = false;

function applyGridToState(state, gridId, robotId, targetId, parsedObstacles, parsedRobot, parsedTarget) {
    state.obstacles = [...parsedObstacles];
    if (parsedRobot) {
        state.robotRow = parsedRobot.r;
        state.robotCol = parsedRobot.c;
        state.robotDir = parsedRobot.d;
        state.startRow = parsedRobot.r;
        state.startCol = parsedRobot.c;
        state.startDir = parsedRobot.d;
        if ('absoluteStartRow' in state) {
            state.absoluteStartRow = parsedRobot.r;
            state.absoluteStartCol = parsedRobot.c;
            state.absoluteStartDir = parsedRobot.d;
        }
    }
    if (parsedTarget) {
        state.targetRow = parsedTarget.r;
        state.targetCol = parsedTarget.c;
    } else {
        state.targetRow = null;
        state.targetCol = null;
    }

    if (typeof buildGrid === 'function') {
        buildGrid(gridId, GRID_ROWS, GRID_COLS, state.obstacles);
        if (parsedRobot && typeof renderRobot === 'function') {
            renderRobot(gridId, robotId, state.robotRow, state.robotCol, state.robotDir);
        }
        if (parsedTarget && typeof renderTarget === 'function') {
            renderTarget(gridId, targetId, state.targetRow, state.targetCol);
        }
    }
}

function applyUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);

    // Analyse des paramètres de partage de grille personnalisée
    const rowsVal = urlParams.get('rows');
    const colsVal = urlParams.get('cols');
    const robotVal = urlParams.get('robot');
    const obstaclesVal = urlParams.get('obstacles');
    const targetVal = urlParams.get('target');

    if (rowsVal && colsVal) {
        window.hasSharedGrid = true;

        if (typeof GRID_ROWS !== 'undefined') {
            GRID_ROWS = parseInt(rowsVal, 10);
            GRID_COLS = parseInt(colsVal, 10);
        }

        const parsedObstacles = [];
        if (obstaclesVal) {
            obstaclesVal.split(';').forEach(pair => {
                const parts = pair.split(',');
                if (parts.length === 2) {
                    const r = parseInt(parts[0], 10);
                    const c = parseInt(parts[1], 10);
                    if (!Number.isNaN(r) && !Number.isNaN(c)) {
                        parsedObstacles.push({ r, c });
                    }
                }
            });
        }

        let parsedRobot = null;
        if (robotVal) {
            const parts = robotVal.split(',');
            if (parts.length === 3) {
                parsedRobot = {
                    r: parseInt(parts[0], 10),
                    c: parseInt(parts[1], 10),
                    d: parseInt(parts[2], 10)
                };
            }
        }

        let parsedTarget = null;
        if (targetVal) {
            const parts = targetVal.split(',');
            if (parts.length === 2) {
                parsedTarget = {
                    r: parseInt(parts[0], 10),
                    c: parseInt(parts[1], 10)
                };
            }
        }

        setTimeout(() => {
            if (typeof exploreState !== 'undefined') {
                applyGridToState(exploreState, 'explore-grid', 'explore-robot', 'explore-target', parsedObstacles, parsedRobot, parsedTarget);
            }
            if (typeof simState !== 'undefined') {
                applyGridToState(simState, 'sim-grid', 'sim-robot', 'sim-target', parsedObstacles, parsedRobot, parsedTarget);
            }
        }, 100);
    }

    if (urlParams.get('spellMode') === '1') {
        localStorage.setItem('at_spell_mode', 'true');
    }
    if (urlParams.get('memoryMode') === '1') {
        localStorage.setItem('at_memory_mode', 'true');
    }

    if (window.location.search.length > 0) {
        window.isSharedApp = true;
    }

    if (urlParams.get('highContrast') === '1') {
        localStorage.setItem('global_theme', 'high-contrast');
        if (typeof setTheme === 'function') {
            setTheme('high-contrast');
        } else {
            document.body.classList.remove('dark');
            document.body.classList.add('high-contrast');
        }
    }

    // 1. Interface & Navigation Hiding
    if (urlParams.get('only') === '1') {
        const tabs = document.querySelector('.tabs');
        if (tabs) {
            tabs.style.display = 'none';
        }
    }

    if (urlParams.get('noHome') === '1') {
        const homeBtns = document.querySelectorAll('a[href*="index.html"], a[href*="indexC1.html"], .header-back-btn');
        homeBtns.forEach(homeBtn => {
            homeBtn.remove();
        });
    }

    if (urlParams.get('noSettings') === '1') {
        const settingsDropdown = document.querySelector('.settings-dropdown');
        if (settingsDropdown) {
            settingsDropdown.style.display = 'none';
        }
    }

    if (urlParams.get('noAudio') === '1') {
        const audioBtn = document.getElementById('audio-toggle-btn');
        if (audioBtn) {
            audioBtn.style.display = 'none';
        }
    }

    if (urlParams.get('coloredCmds') === '1') {
        document.body.classList.add('colored-cmds');
        const toggleBtn = document.getElementById('colored-cmds-toggle-btn');
        if (toggleBtn) {
            toggleBtn.style.display = 'none';
        }
    }

    if (urlParams.get('coloredWeights') === '1') {
        const toggleBtn = document.getElementById('colored-weights-toggle-btn');
        if (toggleBtn) {
            toggleBtn.style.display = 'none';
        }
    }

    if (urlParams.get('noInstructions') === '1') {
        const instructions = document.querySelectorAll('.instructions, .chal-instruction');
        instructions.forEach(el => {
            el.style.display = 'none';
        });
    }

    if (urlParams.get('mode') === 'tbi' || urlParams.get('tbi') === '1' || urlParams.get('projection') === '1') {
        document.body.classList.add('projection');
        const projText = document.getElementById('projectionToggleText');
        if (projText) {
            projText.textContent = 'Mode normal';
        }
    }

    // 2. Locks
    if (urlParams.get('lockDiff') === '1') {
        const diffBtns = document.querySelectorAll('.diff-btn');
        diffBtns.forEach(btn => {
            btn.classList.add('locked');
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                return false;
            };
        });
        const diffSelect = document.getElementById('difficulty-select');
        if (diffSelect) {
            diffSelect.disabled = true;
        }
    }

    if (urlParams.has('forceMat')) {
        const forcedMat = urlParams.get('forceMat');
        if (forcedMat && forcedMat !== 'custom') {
            localStorage.setItem('at_active_mat', forcedMat);
        }
    }

    if (urlParams.get('lockMat') === '1') {
        const matBtn = document.getElementById('btn-open-mats');
        if (matBtn) {
            matBtn.style.display = 'none';
        }
    }

    if (urlParams.get('lockSkin') === '1') {
        const skinBtn = document.getElementById('btn-open-skins');
        if (skinBtn) {
            skinBtn.style.display = 'none';
        }

        // Disable skin unlocking entirely
        window.isSkinUnlockDisabled = true;
    }

    if (urlParams.get('unlockAllSkins') === '1') {
        window.unlockAllSkins = true;
    }

    if (urlParams.has('lockSpeed')) {
        const speedBtn = document.getElementById('btn-speed');
        if (speedBtn) {
            speedBtn.style.display = 'none';
        }
        const speedToggleBtn = document.getElementById('speed-toggle-btn');
        if (speedToggleBtn) {
            speedToggleBtn.style.display = 'none';
        }

        if (typeof window.setSpeedLevel === 'function') {
            window.setSpeedLevel(parseInt(urlParams.get('lockSpeed'), 10));
        }
    }

    if (urlParams.get('noCmdToggle') === '1') {
        window.cmdsHiddenByDefault = true;
    }

    if (urlParams.get('blindcode') === '1') {
        window.forceBlindcode = true;
    }

    // 3. Tab routing
    const targetTab = urlParams.get('tab');
    if (targetTab) {
        // Wait a small delay to ensure app is fully initialized before switching tab
        setTimeout(() => {
            const tabBtn = document.getElementById(`tab-${targetTab}`);
            if (tabBtn) {
                tabBtn.click();
            }
        }, 100);
    }

    // 4. Initial difficulty setting
    const diff = urlParams.get('diff');
    if (diff) {
        setTimeout(() => {
            const diffBtns = document.querySelectorAll(`.diff-btn[data-diff="${diff}"]`);
            let clicked = false;

            if (diffBtns.length > 0) {
                diffBtns.forEach(btn => {
                    if (!btn.classList.contains('locked')) {
                        const wasLocked = btn.disabled;
                        btn.disabled = false;
                        btn.click();
                        if (wasLocked) {
                            btn.disabled = true;
                        }
                        clicked = true;
                    }
                });
            }

            if (!clicked) {
                const diffBtn = document.getElementById(`diff-${diff}`) ||
                    document.getElementById(`read-diff-${diff}`);
                if (diffBtn && !diffBtn.classList.contains('locked')) {
                    const wasLocked = diffBtn.disabled;
                    diffBtn.disabled = false;
                    diffBtn.click();
                    if (wasLocked) {
                        diffBtn.disabled = true;
                    }
                    clicked = true;
                }
            }

            if (!clicked) {
                if (document.getElementById('difficulty-select')) {
                    const select = document.getElementById('difficulty-select');
                    select.value = diff;
                    select.dispatchEvent(new Event('change'));
                } else if (typeof setDifficulty === 'function') {
                    setDifficulty(diff);
                } else if (typeof window.currentDifficulty !== 'undefined') {
                    window.currentDifficulty = diff;
                    if (typeof generateSequence === 'function') {
                        generateSequence();
                    }
                    if (typeof initLevel === 'function') {
                        initLevel();
                    }
                }
            }
        }, 150);
    }

    // Hide grid toolbar buttons based on restrictions
    if (urlParams.get('lockMat') === '1') {
        const cycleMatBtns = document.querySelectorAll('.icon-action-btn[id$="-cycle-mat"]');
        cycleMatBtns.forEach(btn => {
            btn.style.display = 'none';
        });
    }
    if (urlParams.has('lockSpeed')) {
        const toggleSpeedBtns = document.querySelectorAll('.icon-action-btn[id$="-toggle-speed"]');
        toggleSpeedBtns.forEach(btn => {
            btn.style.display = 'none';
        });
    }
    if (urlParams.get('hideGrid') === '1') {
        const hideGridBtns = document.querySelectorAll('.icon-action-btn[id$="-hide-grid"]');
        hideGridBtns.forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

function initShareModal() {
    if (isShareModalInitialized || window.isSharedApp) {
        return;
    }

    const t = function (key, fallback) {
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t(key, fallback);
        }
        return fallback;
    };

    // Check if share button exists, if not, create it in settings-dropdown-content
    let shareBtn = document.getElementById('btn-share');
    if (!shareBtn) {
        const settingsDropdown = document.querySelector('.settings-dropdown-content');
        if (settingsDropdown) {
            shareBtn = document.createElement('button');
            shareBtn.className = 'menu-item-btn';
            shareBtn.id = 'btn-share';
            shareBtn.title = t('url_params.share', 'Partager');
            shareBtn.setAttribute('aria-label', t('url_params.share', 'Partager'));
            shareBtn.replaceChildren();
            const shareIcon = document.createElement('i');
            shareIcon.setAttribute('data-fa', 'share-nodes');
            shareBtn.appendChild(shareIcon);
            shareBtn.appendChild(document.createTextNode(' ' + t('url_params.share', 'Partager')));
            // Insert at the bottom of the settings menu
            const divider = document.createElement('div');
            divider.className = 'dropdown-divider';
            settingsDropdown.appendChild(divider);
            settingsDropdown.appendChild(shareBtn);
            // Must create icon after insertion
            window.fa?.createIcons?.();
        } else {
            return; // Nowhere to put it
        }
    }

    // Create Modal HTML if not already in DOM
    const modalHTML = `
    <div id="share-modal-overlay" class="ui-modal-overlay" aria-hidden="true">
        <div id="share-modal" class="ui-modal-content" role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
            <button class="ui-btn-close" id="btn-close-share" aria-label="${t('common.close', 'Fermer')}"><i data-fa="xmark"></i></button>

            <div class="share-header">
                <h2 id="share-modal-title"><i data-fa="share-nodes"></i> ${t('url_params.share_title', "Partager l'activité")}</h2>
                <p>${t('url_params.share_subtitle', 'Générez un lien préconfiguré pour vos élèves.')}</p>
            </div>

            <div class="share-main">
                <div class="share-url-container">
                    <input type="text" id="share-url-input" readonly>
                    <button class="btn btn-primary" id="btn-test-link"><i data-fa="arrow-up-right-from-square"></i> ${t('url_params.test', 'Tester')}</button>
                    <button class="btn btn-primary" id="btn-copy-share"><i data-fa="clipboard"></i> ${t('url_params.copy', 'Copier')}</button>
                    <button class="btn btn-primary" id="btn-qr-share"><i data-fa="qrcode"></i> ${t('url_params.qr', 'QR')}</button>
                    <button class="btn btn-primary" id="btn-download-qr" style="display: none;"><i data-fa="download"></i> ${t('url_params.download_qr', 'Télécharger le QR')}</button>
                </div>
                <div id="share-qr-container" style="display: none; text-align: center; margin-top: 15px;">
                    <canvas id="share-qr-canvas"></canvas>
                </div>
            </div>

            <div class="share-presets" style="display: flex; gap: 10px; justify-content: center; margin-bottom: 20px;">
                <button class="btn btn-preset" id="btn-preset-mission" style="flex: 1;" title="${t('url_params.preset_mission_title', 'Mes élèves font exactement ce que j\'ai préparé')}"><i data-fa="bullseye"></i> ${t('url_params.preset_mission', 'Mission')}</button>
                <button class="btn btn-preset" id="btn-preset-entrainement" style="flex: 1;" title="${t('url_params.preset_training_title', 'Je leur donne l\'outil, ils explorent / refont à leur rythme')}"><i data-fa="dumbbell"></i> ${t('url_params.preset_training', 'Entraînement')}</button>
                <button class="btn btn-preset" id="btn-preset-inclusif" style="flex: 1;" title="${t('url_params.preset_inclusive_title', 'J\'ai un·e élève dys, TSA, ou non-latéralisé·e dans le groupe')}"><i data-fa="hand-holding-heart"></i> ${t('url_params.preset_inclusive', 'Inclusif')}</button>
            </div>

            <div class="share-advanced">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <button id="btn-toggle-advanced" class="btn-advanced-toggle">
                        ${t('url_params.advanced_options', 'Options avancées')} <i data-fa="chevron-down"></i>
                    </button>
                </div>

                <div id="share-advanced-options" class="advanced-options-content" style="display: none;">
                    <div class="options-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">

                        <div class="options-column" id="col-apparence-pedagogie">
                            <h3>${t('url_params.appearance', '🎨 Apparence')}</h3>
                            <div class="share-option">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-highContrast">${t('theme.high_contrast', 'Contraste élevé')}</label>
                                    <div class="share-option-desc">${t('url_params.high_contrast_desc', 'Active le thème à fort contraste.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-highContrast">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-coloredWeights" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-coloredWeights">${t('url_params.colored_weights', 'Couleurs de poids')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.colored_weights_desc', 'Affiche les poids du réseau avec une coloration dynamique.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-coloredWeights">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-noAudio">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-noAudio">${t('url_params.no_audio', 'Pas de son')}</label>
                                    <div class="share-option-desc">${t('url_params.no_audio_desc', 'Désactive le son.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-noAudio">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-coloredCmds" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-coloredCmds">${t('url_params.colored_cmds', 'Commandes colorées')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.colored_cmds_desc', 'Colorie les commandes de manière distinctive. Utile pour les personnes non latéralisées.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-coloredCmds">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-noInstructions" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-noInstructions">${t('url_params.no_instructions', 'Masquer les instructions')}</label>
                                    <div class="share-option-desc">${t('url_params.no_instructions_desc', "Retire les textes d'aide.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-noInstructions">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-hideGrid" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-hideGrid">${t('url_params.hide_grid', 'Pas de quadrillage')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.hide_grid_desc', 'Désactive les lignes pour estimer les distances sans repère.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-hideGrid">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>

                            <h3 style="margin-top: 20px;">${t('url_params.pedagogy', '🧠 Pédagogie')}</h3>
                            <div class="share-option" id="lbl-customGrid" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-customGrid">${t('url_params.custom_grid', 'Partager ma grille personnalisée')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.custom_grid_desc', "Inclut la taille de grille, les obstacles, le trésor et l'automate tels que vous les avez positionnés au clavier.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-customGrid">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-noCmdToggle">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-noCmdToggle">${t('url_params.hidden_cmds', 'Commandes masquées')}</label>
                                    <div class="share-option-desc">${t('url_params.hidden_cmds_desc', "L'élève peut afficher les commandes manuellement.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-noCmdToggle">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-blindcode">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-blindcode">${t('url_params.blind_mode', 'Mode aveugle (Blindcoding)')}</label>
                                    <div class="share-option-desc">${t('url_params.blind_mode_desc', "L'élève programme de tête sans voir la trace des commandes.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-blindcode">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-hideDict" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-hideDict">${t('url_params.hide_dict', 'Pas de dictionnaire ASCII')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.hide_dict_desc', "Désactive l'aide visuelle.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-hideDict">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-strictMode" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-strictMode">${t('url_params.strict_mode', 'Mode strict')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.strict_mode_desc', "N'indique pas où sont les erreurs.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-strictMode">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-colorMode" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-colorMode">${t('url_params.color_mode', 'Mode couleurs')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.color_mode_desc', "Force l'application à s'ouvrir en mode 4 couleurs (2 bits).")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-colorMode">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-tbi" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-tbi">${t('common.tbi_mode', 'Mode TBI')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.tbi_mode_desc', "Ouvre l'application directement en mode projection pour grand écran.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-tbi">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                        </div>

                        <div class="options-column" id="col-restrictions">
                            <h3>${t('url_params.restrictions', '🔐 Restrictions')}</h3>
                            <div class="share-option" id="lbl-lockDiff">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-lockDiff">${t('url_params.lock_diff', 'Difficulté verrouillée')}</label>
                                    <div class="share-option-desc">${t('url_params.lock_diff_desc', 'Impose le niveau de difficulté actuel.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-lockDiff">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-only">${t('url_params.only_mode', 'Mode actuel uniquement')}</label>
                                    <div class="share-option-desc">${t('url_params.only_mode_desc', "Bloque l'application sur le mode actuel.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-only">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-noHome">${t('url_params.no_home', "Pas de lien accueil")}</label>
                                    <div class="share-option-desc">${t('url_params.no_home_desc', "Empêche de quitter l'activité.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-noHome">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-noSettings">${t('url_params.no_settings', 'Pas de réglages')}</label>
                                    <div class="share-option-desc">${t('url_params.no_settings_desc', "Bloque l'accès aux paramètres.")}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-noSettings">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-lockSkin">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-lockSkin">${t('url_params.no_skins', 'Pas de skins')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.no_skins_desc', 'Pas de personnalisation visuelle du robot.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-lockSkin">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-lockMat">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-lockMat">${t('url_params.no_mat', 'Sans tapis')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.no_mat_desc', 'Désactive le choix de tapis.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-lockMat">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-forceMat">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-forceMat">${t('url_params.force_mat', 'Tapis imposé')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.force_mat_desc', 'Charge le tapis actuellement sélectionné.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-forceMat">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-lockSpeed">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-lockSpeed">${t('url_params.lock_speed', 'Vitesse imposée')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.lock_speed_desc', 'Charge la vitesse actuellement sélectionnée.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-lockSpeed">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-lockTopology" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-lockTopology">${t('url_params.lock_topology', 'Carte réseau fixe')} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.lock_topology_desc', 'Même réseau pour tous les élèves.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-lockTopology">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                            <div class="share-option" id="lbl-unlockEditor" style="display: none;">
                                <div class="share-option-text">
                                    <label class="share-option-label" for="opt-unlockEditor">${t('url_params.unlock_editor', "Débloquer l'éditeur")} <span class="badge-specific" title="${t('url_params.app_specific', "Spécifique à l'application")}">*</span></label>
                                    <div class="share-option-desc">${t('url_params.unlock_editor_desc', 'Mode "Éditeur" accessible immédiatement.')}</div>
                                </div>
                                <label class="share-toggle">
                                    <input type="checkbox" id="opt-unlockEditor">
                                    <span class="share-toggle-slider"></span>
                                </label>
                            </div>
                        </div>
                    </div>
                    <div style="text-align: right; margin-top: 10px; font-size: 0.85em; color: var(--text-secondary, #4a5568);">
                        ${t('url_params.specific_legend', "* = spécifique à l'application")}
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    let modalOverlay = document.getElementById('share-modal-overlay');
    if (!modalOverlay) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(modalHTML, 'text/html');
        while (doc.body.firstChild) {
            document.body.appendChild(doc.body.firstChild);
        }
        modalOverlay = document.getElementById('share-modal-overlay');
    }
    window.fa?.createIcons?.();

    // Context-Aware Options: Hide options for features not in the current app
    if (!document.getElementById('btn-open-mats')) {
        const lblLockMat = document.getElementById('lbl-lockMat');
        const lblForceMat = document.getElementById('lbl-forceMat');
        if (lblLockMat) {
            lblLockMat.style.display = 'none';
        }
        if (lblForceMat) {
            lblForceMat.style.display = 'none';
        }
    }
    if (!document.getElementById('btn-open-skins')) {
        const lblLockSkin = document.getElementById('lbl-lockSkin');
        if (lblLockSkin) {
            lblLockSkin.style.display = 'none';
        }
    }
    if (!document.getElementById('btn-speed') && !document.getElementById('speed-toggle-btn')) {
        const lblLockSpeed = document.getElementById('lbl-lockSpeed');
        if (lblLockSpeed) {
            lblLockSpeed.style.display = 'none';
        }
    }
    if (!document.getElementById('btn-toggle-cmds') && !document.getElementById('hide-cmd-toggle-btn')) {
        const lblNoCmdToggle = document.getElementById('lbl-noCmdToggle');
        const lblBlindcode = document.getElementById('lbl-blindcode');
        if (lblNoCmdToggle) {
            lblNoCmdToggle.style.display = 'none';
        }
        if (lblBlindcode) {
            lblBlindcode.style.display = 'none';
        }
    }
    if (!document.getElementById('audio-toggle-btn')) {
        const lblNoAudio = document.getElementById('lbl-noAudio');
        if (lblNoAudio) {
            lblNoAudio.style.display = 'none';
        }
    }

    const hasInstructions = document.querySelectorAll('.instructions, .chal-instruction').length > 0;
    if (hasInstructions) {
        const lblNoInst = document.getElementById('lbl-noInstructions');
        if (lblNoInst) {
            lblNoInst.style.display = 'flex';
        }
    }

    // Specific Options Logic
    const hasDifficulties = document.querySelectorAll('.diff-btn').length > 0 || document.getElementById('difficulty-select');
    if (!hasDifficulties) {
        const lblLockDiff = document.getElementById('lbl-lockDiff');
        if (lblLockDiff) {
            lblLockDiff.style.display = 'none';
        }
    }

    if (document.querySelector('.alpha-section')) {
        const lbl = document.getElementById('lbl-hideDict');
        if (lbl) {
            lbl.style.display = 'flex';
        }
    }
    if (window.location.pathname.includes('routage_reseau.html')) {
        const lbl1 = document.getElementById('lbl-lockTopology');
        if (lbl1) {
            lbl1.style.display = 'flex';
        }
        const lbl2 = document.getElementById('lbl-coloredWeights');
        if (lbl2) {
            lbl2.style.display = 'flex';
        }
    }
    if (window.location.pathname.includes('bit_de_parite.html')) {
        const lbl = document.getElementById('lbl-strictMode');
        if (lbl) {
            lbl.style.display = 'flex';
        }
    }
    if (window.location.pathname.includes('simulateur_automate.html')) {
        ['lbl-hideGrid', 'lbl-coloredCmds', 'lbl-lockSkin', 'lbl-lockMat', 'lbl-forceMat', 'lbl-lockSpeed'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.style.display = 'flex';
            }
        });
    }
    if (window.location.pathname.includes('binaire_studio.html')) {
        const lbl1 = document.getElementById('lbl-unlockEditor');
        if (lbl1) {
            lbl1.style.display = 'flex';
        }
        const lbl2 = document.getElementById('lbl-colorMode');
        if (lbl2) {
            lbl2.style.display = 'flex';
        }
    }
    if (document.getElementById('projection-toggle-btn') || document.body.classList.contains('projection') || window.location.pathname.includes('generateur_mot_de_passe.html')) {
        const lblTbi = document.getElementById('lbl-tbi');
        if (lblTbi) {
            lblTbi.style.display = 'flex';
        }
        const optTbi = document.getElementById('opt-tbi');
        if (optTbi && document.body.classList.contains('projection')) {
            optTbi.checked = true;
        }
    }

    // Event Listeners
    const btnClose = document.getElementById('btn-close-share');
    const btnCopy = document.getElementById('btn-copy-share');
    const btnQrShare = document.getElementById('btn-qr-share');
    const btnDownloadQr = document.getElementById('btn-download-qr');
    const btnTestLink = document.getElementById('btn-test-link');
    const qrContainer = document.getElementById('share-qr-container');
    const qrCanvas = document.getElementById('share-qr-canvas');
    const urlInput = document.getElementById('share-url-input');
    const btnToggleAdvanced = document.getElementById('btn-toggle-advanced');
    const advancedOptions = document.getElementById('share-advanced-options');

    const checkboxes = document.querySelectorAll('.share-toggle input');

    function updateShareUrl() {
        const url = new URL(window.location.href);
        url.search = ''; // Clear existing params

        // Add basic state
        if (typeof window !== 'undefined' && window.I18N && window.I18N.locale === 'de') {
            url.searchParams.set('lang', 'de');
        }

        if (typeof window.activeTab !== 'undefined') {
            url.searchParams.set('tab', window.activeTab);
        } else {
            const activeTabBtn = document.querySelector('.tab-btn.active');
            if (activeTabBtn) {
                const tabId = activeTabBtn.id.replace('tab-', '');
                url.searchParams.set('tab', tabId);
            }
        }

        let currentDiff = null;
        if (typeof window.currentDifficulty !== 'undefined') {
            currentDiff = window.currentDifficulty;
        } else {
            const activeDiff = document.querySelector('.view.active .diff-btn.active') || document.querySelector('.diff-btn.active');
            if (activeDiff) {
                currentDiff = activeDiff.dataset.diff || activeDiff.id.split('-').pop();
            } else if (document.getElementById('difficulty-select')) {
                currentDiff = document.getElementById('difficulty-select').value;
            }
        }

        if (currentDiff) {
            url.searchParams.set('diff', currentDiff);
        }

        // Add advanced options
        checkboxes.forEach(cb => {
            if (cb.checked) {
                const param = cb.id.replace('opt-', '');

                if (param === 'lockSpeed') {
                    let speedLevel = '1';
                    if (typeof window.getCurrentSpeed === 'function' && window.getCurrentSpeed() === 400) {
                        speedLevel = '2';
                    }
                    url.searchParams.set(param, speedLevel);
                } else {
                    url.searchParams.set(param, '1');
                }

                // Special handling for lockTopology
                if (param === 'lockTopology') {
                    if (!url.searchParams.has('seed')) {
                        const randomSeed = Math.random().toString(36).substring(2, 10);
                        url.searchParams.set('seed', randomSeed);
                    }
                }
            } else {
                // If lockTopology is unchecked, make sure seed is removed
                const param = cb.id.replace('opt-', '');
                if (param === 'lockTopology') {
                    url.searchParams.delete('seed');
                }
            }
        });

        // Handle customGrid specifically if it exists and is checked
        const customGridCb = document.getElementById('opt-customGrid');
        if (customGridCb && customGridCb.checked) {
            let currentTab = window.activeTab;
            if (!currentTab) {
                const activeTabBtn = document.querySelector('.tab-btn.active');
                if (activeTabBtn) {
                    currentTab = activeTabBtn.id.replace('tab-', '');
                }
            }
            const state = currentTab === 'explore' ? window.exploreState : window.simState;
            if (state) {
                url.searchParams.set('rows', GRID_ROWS);
                url.searchParams.set('cols', GRID_COLS);
                url.searchParams.set('robot', `${state.robotRow},${state.robotCol},${state.robotDir}`);
                url.searchParams.set('obstacles', state.obstacles.map(o => `${o.r},${o.c}`).join(';'));
                if (state.targetRow !== null && state.targetCol !== null) {
                    url.searchParams.set('target', `${state.targetRow},${state.targetCol}`);
                }
            }
        }

        const optLockDiff = document.getElementById('opt-lockDiff');
        const optOnly = document.getElementById('opt-only');
        if ((optLockDiff && optLockDiff.checked) || (optOnly && optOnly.checked)) {
            url.searchParams.set('noNudges', '1');
        }

        if (optOnly && optOnly.checked) {
            if (typeof window.spellMode !== 'undefined' && window.spellMode) {
                url.searchParams.set('spellMode', '1');
            }
            if (typeof window.memoryMode !== 'undefined' && window.memoryMode) {
                url.searchParams.set('memoryMode', '1');
            }
        }

        // Handle forceMat specifically if it exists and is checked
        const forceMatCb = document.getElementById('opt-forceMat');
        if (forceMatCb) {
            let currentMat = localStorage.getItem('at_active_mat') || 'none';
            if (typeof window.activeMat !== 'undefined') {
                currentMat = window.activeMat;
            }

            if (optOnly && optOnly.checked) {
                // If "Mode actuel uniquement" is checked, we automatically apply and disable "Tapis imposé"
                forceMatCb.checked = true;
                forceMatCb.disabled = true;
                const lblForceMat = document.getElementById('lbl-forceMat');
                if (lblForceMat) {
                    lblForceMat.style.opacity = '0.5';
                    lblForceMat.title = t('url_params.force_mat_auto_title', 'Activé automatiquement par le mode actuel uniquement');
                }
            } else {
                // Check if we need to restore normal state (but only if it wasn't a custom mat restriction)
                if (currentMat !== 'custom') {
                    forceMatCb.disabled = false;
                    const lblForceMat = document.getElementById('lbl-forceMat');
                    if (lblForceMat) {
                        lblForceMat.style.opacity = '1';
                        lblForceMat.title = '';
                    }
                }
            }

            if (forceMatCb.checked) {
                // we don't want the default behavior (forceMat=1) that was added by the loop
                url.searchParams.delete('forceMat');

                if (currentMat && currentMat !== 'custom') {
                    url.searchParams.set('forceMat', currentMat);
                }
            }
        }

        if (urlInput) {
            urlInput.value = url.toString();
        }

        // Reset copy button state
        if (btnCopy) {
            btnCopy.replaceChildren();
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'clipboard');
            btnCopy.appendChild(icon);
            btnCopy.appendChild(document.createTextNode(' ' + t('url_params.copy', 'Copier')));
            btnCopy.classList.remove('btn-success');
            window.fa?.createIcons?.();
        }

        if (qrContainer && qrContainer.style.display === 'block' && typeof QRious !== 'undefined') {
            generateQrCode();
        }
    }

    shareBtn.addEventListener('click', () => {
        const forceMatCb = document.getElementById('opt-forceMat');
        if (forceMatCb) {
            let currentMat = localStorage.getItem('at_active_mat') || 'none';
            if (typeof window.activeMat !== 'undefined') {
                currentMat = window.activeMat;
            }
            if (currentMat === 'custom') {
                forceMatCb.disabled = true;
                forceMatCb.checked = false;
                const lbl = document.getElementById('lbl-forceMat');
                if (lbl) {
                    lbl.style.opacity = '0.5';
                    lbl.title = t('url_params.custom_mat_disabled_title', 'Impossible de forcer un tapis personnalisé');
                }
            } else {
                forceMatCb.disabled = false;
                const lbl = document.getElementById('lbl-forceMat');
                if (lbl) {
                    lbl.style.opacity = '1';
                    lbl.title = '';
                }
            }
        }

        const optColorMode = document.getElementById('opt-colorMode');
        if (optColorMode && typeof window.colorMode !== 'undefined') {
            optColorMode.checked = window.colorMode;
        }

        const lblCustomGrid = document.getElementById('lbl-customGrid');
        if (lblCustomGrid) {
            if (window.keyboardModified) {
                lblCustomGrid.style.display = 'flex';
            } else {
                lblCustomGrid.style.display = 'none';
                const optCustomGrid = document.getElementById('opt-customGrid');
                if (optCustomGrid) {
                    optCustomGrid.checked = false;
                }
            }
        }

        updateShareUrl();
        modalOverlay.classList.add('active');
    });

    if (btnClose) {
        btnClose.addEventListener('click', () => {
            modalOverlay.classList.remove('active');
        });
    }

    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.remove('active');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
            modalOverlay.classList.remove('active');
        }
    });

    // Presets Logic
    const btnPresetMission = document.getElementById('btn-preset-mission');
    const btnPresetEntrainement = document.getElementById('btn-preset-entrainement');
    const btnPresetInclusif = document.getElementById('btn-preset-inclusif');

    function resetAllCheckboxes() {
        checkboxes.forEach(cb => {
            cb.checked = false;
        });
    }

    function applyPreset(ids, toastText) {
        resetAllCheckboxes();
        ids.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.checked = true;
            }
        });
        updateShareUrl();
        if (typeof showToast === 'function') {
            showToast(toastText);
        }
    }

    if (btnPresetMission) {
        btnPresetMission.addEventListener('click', () => {
            applyPreset(['opt-lockDiff', 'opt-only', 'opt-noHome', 'opt-noSettings'], t('url_params.preset_mission_applied', 'Mode mission appliqué'));
        });
    }

    if (btnPresetEntrainement) {
        btnPresetEntrainement.addEventListener('click', () => {
            applyPreset(['opt-noHome', 'opt-only'], t('url_params.preset_training_applied', 'Mode entraînement appliqué'));
        });
    }

    if (btnPresetInclusif) {
        btnPresetInclusif.addEventListener('click', () => {
            applyPreset(['opt-highContrast', 'opt-coloredCmds', 'opt-noAudio', 'opt-noHome', 'opt-only'], t('url_params.preset_inclusive_applied', 'Mode inclusif appliqué'));
        });
    }

    if (btnToggleAdvanced && advancedOptions) {
        btnToggleAdvanced.addEventListener('click', () => {
            const isVisible = advancedOptions.style.display === 'block';
            advancedOptions.style.display = isVisible ? 'none' : 'block';
            btnToggleAdvanced.replaceChildren(document.createTextNode(t('url_params.advanced_options', 'Options avancées') + ' '));
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', `chevron-${isVisible ? 'down' : 'up'}`);
            btnToggleAdvanced.appendChild(icon);
            window.fa?.createIcons?.();
        });
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', updateShareUrl);
    });

    if (btnTestLink && urlInput) {
        btnTestLink.addEventListener('click', () => {
            window.open(urlInput.value, '_blank', 'noopener,noreferrer');
        });
    }

    if (btnCopy && urlInput) {
        btnCopy.addEventListener('click', () => {
            const onCopied = () => {
                const copiedLabel = t('common.copied', 'Copié !');
                btnCopy.replaceChildren();
                const icon = document.createElement('i');
                icon.setAttribute('data-fa', 'clipboard');
                btnCopy.appendChild(icon);
                btnCopy.appendChild(document.createTextNode(' ' + copiedLabel));
                btnCopy.classList.add('btn-success');
                window.fa?.createIcons?.();

                if (typeof showToast === 'function') {
                    const toastMsg = t('url_params.copied', 'Lien copié dans le presse-papiers !');
                    showToast(toastMsg, true);
                }
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(urlInput.value).then(onCopied).catch(() => { });
            } else {
                urlInput.select();
                try { if (document.execCommand('copy')) onCopied(); } catch (e) { }
            }
        });
    }

    if (btnQrShare) {
        btnQrShare.addEventListener('click', () => {
            if (qrContainer && qrContainer.style.display === 'block') {
                qrContainer.style.display = 'none';
                if (btnDownloadQr) {
                    btnDownloadQr.style.display = 'none';
                }
                btnQrShare.replaceChildren();
                const icon = document.createElement('i');
                icon.setAttribute('data-fa', 'qrcode');
                btnQrShare.appendChild(icon);
                btnQrShare.appendChild(document.createTextNode(' ' + t('url_params.show_qr', 'Afficher le QR code')));
                window.fa?.createIcons?.();
                return;
            }

            // Dynamically load QRious if not present
            if (typeof QRious === 'undefined') {
                const rootLink = document.querySelector('link[rel="root"]');
                let rootPath = rootLink ? rootLink.getAttribute('href') : './';
                if (!rootPath.endsWith('/')) {
                    rootPath += '/';
                }
                const script = document.createElement('script');
                script.src = rootPath + 'assets/js/vendor/qrious.min.js';
                script.onload = () => {
                    generateQrCode();
                };
                document.body.appendChild(script);
            } else {
                generateQrCode();
            }
        });
    }

    function generateQrCode() {
        if (!qrContainer || !qrCanvas || !urlInput) {
            return;
        }
        qrContainer.style.display = 'block';
        if (btnDownloadQr) {
            btnDownloadQr.style.display = 'inline-block';
        }
        btnQrShare.replaceChildren();
        const icon = document.createElement('i');
        icon.setAttribute('data-fa', 'qrcode');
        btnQrShare.appendChild(icon);
        btnQrShare.appendChild(document.createTextNode(' ' + t('url_params.hide_qr', 'Masquer le QR code')));
        window.fa?.createIcons?.();
        new QRious({
            element: qrCanvas,
            value: urlInput.value,
            size: 200
        });
    }

    if (btnDownloadQr) {
        btnDownloadQr.addEventListener('click', () => {
            if (!qrCanvas) {
                return;
            }
            const dataUrl = qrCanvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = 'qrcode.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        });
    }

    isShareModalInitialized = true;
}
