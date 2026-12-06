/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS)
 * Minuteur visuel Web Application for Primary & Secondary School Teachers
 */

(function () {
    'use strict';

    const tmt = (key, fb, vars) => (window.I18N && typeof window.I18N.t === 'function')
        ? window.I18N.t(key, fb, vars)
        : (vars ? String(fb).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`)) : fb);

    // DOM Elements
    const timerDisk = document.getElementById('timerDisk');
    const timerDiskClipPath = document.getElementById('timerDiskClipPath');
    const compensationDisk = document.getElementById('compensationDisk');
    const compensationDisplay = document.getElementById('compensationDisplay');
    const compensationDigits = document.getElementById('compensationDigits');
    const compensationBarFill = document.getElementById('compensationBarFill');
    const compensationStatusLabel = document.getElementById('compensationStatusLabel');
    const compensationNotice = document.getElementById('compensationNotice');
    const rainbowGroup = document.getElementById('rainbowGroup');
    const rainbowCloud = document.getElementById('rainbowCloud');
    const donutHole = document.getElementById('donutHole');
    const dragHandle = document.getElementById('dragHandle');
    const tickMarksGroup = document.getElementById('tickMarksGroup');
    const dialNumbersGroup = document.getElementById('dialNumbersGroup');
    const clockSvg = document.getElementById('clockSvg');
    const centerPivot = document.getElementById('centerPivot');
    const timerStatusDots = document.getElementById('timerStatusDots');
    const digitalTimeDisplay = document.getElementById('digitalTimeDisplay');
    const digitalDisplay = document.getElementById('digitalDisplay');
    const mainPlayBtn = document.getElementById('mainPlayBtn');
    const playBtnIcon = document.getElementById('playBtnIcon');
    const playBtnText = document.getElementById('playBtnText');
    const btnReset = document.getElementById('btnReset');
    const btnAdd1 = document.getElementById('btnAdd1');
    const btnSub1 = document.getElementById('btnSub1');
    const btnAdd5 = document.getElementById('btnAdd5');
    const presetsGrid = document.getElementById('presetsGrid');
    const optionsToggleBtn = document.getElementById('optionsToggleBtn');
    const optionsPanel = document.getElementById('optionsPanel');
    const activityTitleInput = document.getElementById('activityTitleInput');
    const optionsActivityInput = document.getElementById('optionsActivityInput');
    const colorPalette = document.getElementById('colorPalette');
    const customColorInput = document.getElementById('customColorInput');
    const diskStyleSelect = document.getElementById('diskStyleSelect');
    const directionSelect = document.getElementById('directionSelect');
    const soundSelect = document.getElementById('soundSelect');
    const testSoundBtn = document.getElementById('testSoundBtn');
    const checkAutoStart = document.getElementById('checkAutoStart');
    const checkShowDigits = document.getElementById('checkShowDigits');
    const checkShowPulseDots = document.getElementById('checkShowPulseDots');
    const checkStartSound = document.getElementById('checkStartSound');
    const checkWarningSound = document.getElementById('checkWarningSound');
    const warningToneSelect = document.getElementById('warningToneSelect');
    const warningTimeSelect = document.getElementById('warningTimeSelect');
    const testWarningSoundBtn = document.getElementById('testWarningSoundBtn');
    const checkCompensation = document.getElementById('checkCompensation');
    const compensationSettingsBlock = document.getElementById('compensationSettingsBlock');
    const compensationModeSelect = document.getElementById('compensationModeSelect');
    const compensationRatioRow = document.getElementById('compensationRatioRow');
    const compensationRatioSelect = document.getElementById('compensationRatioSelect');
    const compensationFixedRow = document.getElementById('compensationFixedRow');
    const compensationFixedMinutesInput = document.getElementById('compensationFixedMinutesInput');
    const compensationPreviewText = document.getElementById('compensationPreviewText');
    const customAudioFileInput = document.getElementById('customAudioFileInput');
    const removeCustomSoundBtn = document.getElementById('removeCustomSoundBtn');
    const customSoundFileName = document.getElementById('customSoundFileName');
    const customSoundBtnText = document.getElementById('customSoundBtnText');
    const celebrationOverlay = document.getElementById('celebrationOverlay');
    const celebrationCloseBtn = document.getElementById('celebrationCloseBtn');
    const celebrationPlus1Btn = document.getElementById('celebrationPlus1Btn');
    const celebrationMessage = document.getElementById('celebrationMessage');
    const projBtn = document.getElementById('projection-toggle-btn');
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    const iconVolOn = document.getElementById('icon-vol-on');
    const iconVolOff = document.getElementById('icon-vol-off');

    // Timer State
    const CX = 250;
    const CY = 250;
    const RADIUS = 210;

    let totalSeconds = 600;      // Current set duration in seconds (default 10 min)
    let baseTotalSeconds = 600;  // Original baseline duration for reset
    let remainingSeconds = 600;  // Remaining seconds
    let targetEndTime = null;    // Absolute target end time for real-clock precision
    let compensationTotalSeconds = 800;     // Total seconds with compensation (default 10 min + 1/3 = 800s)
    let compensationRemainingSeconds = 800; // Remaining seconds for compensation
    let compensationTargetEndTime = null;   // Absolute end time for compensation timer
    let timerId = null;          // setInterval ID
    let isRunning = false;
    let warningFired = false;
    let isDragging = false;
    let wakeLock = null;
    let celebrationAutoCloseTimeout = null; // Auto-close modal after 1 minute

    async function requestWakeLock() {
        try {
            if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && !wakeLock) {
                wakeLock = await navigator.wakeLock.request('screen');
                wakeLock.addEventListener('release', () => {
                    wakeLock = null;
                });
            }
        } catch (e) { }
    }

    function releaseWakeLock() {
        if (wakeLock) {
            try {
                wakeLock.release().catch(() => { });
            } catch (e) { }
            wakeLock = null;
        }
    }

    // IndexedDB & Audio State (Web Audio API & HTML5 Audio)
    const IDB_NAME = 'c2_timer_db';
    const IDB_STORE = 'custom_sounds';
    let customAudioBuffer = null;
    let customAudioBlobUrl = null;
    let customAudioEl = null;
    let customAudioFileName = '';

    function openTimerDB() {
        if (typeof indexedDB === 'undefined') {
            return Promise.resolve(null);
        }
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    db.createObjectStore(IDB_STORE, { keyPath: 'id' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function saveCustomSoundToDB(name, mimeType, arrayBuffer) {
        try {
            const db = await openTimerDB();
            if (!db) {
                return;
            }
            return new Promise((resolve, reject) => {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                const store = tx.objectStore(IDB_STORE);
                store.put({ id: 'end_sound', name, mimeType, buffer: arrayBuffer });
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
        } catch (e) {
            console.error('IDB save error', e);
        }
    }

    async function getCustomSoundFromDB() {
        try {
            const db = await openTimerDB();
            if (!db) {
                return null;
            }
            return new Promise((resolve, reject) => {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const store = tx.objectStore(IDB_STORE);
                const req = store.get('end_sound');
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            console.error('IDB get error', e);
            return null;
        }
    }

    async function deleteCustomSoundFromDB() {
        try {
            const db = await openTimerDB();
            if (!db) {
                return;
            }
            return new Promise((resolve, reject) => {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                const store = tx.objectStore(IDB_STORE);
                store.delete('end_sound');
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error);
            });
        } catch (e) {
            console.error('IDB delete error', e);
        }
    }

    function updateCustomAudioUI(fileName) {
        if (fileName) {
            customAudioFileName = fileName;
            if (customSoundFileName) customSoundFileName.textContent = fileName;
            if (removeCustomSoundBtn) removeCustomSoundBtn.style.display = 'inline-flex';
            if (customSoundBtnText) customSoundBtnText.textContent = tmt('time_timer.custom_sound_replace', 'Remplacer le son');
        } else {
            customAudioFileName = '';
            if (customSoundFileName) customSoundFileName.textContent = tmt('time_timer.custom_sound_none', 'Aucun fichier importé');
            if (removeCustomSoundBtn) removeCustomSoundBtn.style.display = 'none';
            if (customSoundBtnText) customSoundBtnText.textContent = tmt('time_timer.custom_sound_import', 'Importer un fichier (MP3, WAV)');
        }
        window.fa?.createIcons?.();
    }

    async function initCustomAudio() {
        try {
            const record = await getCustomSoundFromDB();
            if (record && record.buffer) {
                updateCustomAudioUI(record.name || tmt('time_timer.custom_sound_default_name', 'Sonnerie personnalisée'));
                if (customAudioBlobUrl) {
                    URL.revokeObjectURL(customAudioBlobUrl);
                }
                const mime = record.mimeType || 'audio/mpeg';
                const blob = new Blob([record.buffer], { type: mime });
                customAudioBlobUrl = URL.createObjectURL(blob);
            } else {
                updateCustomAudioUI('');
                if (settings.sound === 'custom') {
                    settings.sound = 'zen';
                    soundSelect.value = 'zen';
                    saveSettings();
                }
            }
        } catch (e) {
            console.warn('Init custom audio err', e);
        }
    }

    // Audio State (Web Audio API)
    let audioCtx = null;
    let isMuted = localStorage.getItem('c2_audio_muted') === 'true';

    function updateAudioIcon() {
        const volOn = document.getElementById('icon-vol-on');
        const volOff = document.getElementById('icon-vol-off');
        if (volOn) volOn.style.display = isMuted ? 'none' : 'block';
        if (volOff) volOff.style.display = isMuted ? 'block' : 'none';
        if (audioToggleBtn) {
            audioToggleBtn.title = isMuted ? tmt('common.audio_unmute', 'Activer le son') : tmt('common.audio_mute', 'Couper le son');
            audioToggleBtn.setAttribute('aria-label', isMuted ? tmt('common.audio_unmute', 'Activer le son') : tmt('common.audio_mute', 'Couper le son'));
        }
    }
    updateAudioIcon();

    if (audioToggleBtn) {
        audioToggleBtn.addEventListener('click', () => {
            isMuted = !isMuted;
            localStorage.setItem('c2_audio_muted', isMuted ? 'true' : 'false');
            updateAudioIcon();
            if (isMuted) {
                stopAllTestSounds();
            }
        });
    }

    function getAudioContext() {
        const AudioCtxClass = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
        if (!AudioCtxClass) return null;
        if (!audioCtx) {
            try {
                audioCtx = new AudioCtxClass();
            } catch (e) {
                return null;
            }
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            try {
                audioCtx.resume().catch(() => { });
            } catch (_) { }
        }
        return audioCtx;
    }

    // State for sound preview testing in Options
    let isTestSoundPlaying = false;
    let activeTestWebAudioNodes = [];
    let activeTestTimeout = null;
    let isTestWarningSoundPlaying = false;
    let activeTestWarningTimeout = null;

    function stopAllTestSounds() {
        if (customAudioEl) {
            try {
                customAudioEl.pause();
                customAudioEl.currentTime = 0;
            } catch (e) { }
            customAudioEl.onended = null;
            customAudioEl.onerror = null;
        }
        if (activeTestWebAudioNodes.length > 0) {
            activeTestWebAudioNodes.forEach(node => {
                try { node.stop(); } catch (e) { }
                try { node.disconnect(); } catch (e) { }
            });
            activeTestWebAudioNodes = [];
        }
        if (activeTestTimeout) {
            clearTimeout(activeTestTimeout);
            activeTestTimeout = null;
        }
        if (activeTestWarningTimeout) {
            clearTimeout(activeTestWarningTimeout);
            activeTestWarningTimeout = null;
        }
        isTestSoundPlaying = false;
        updateTestSoundBtnUI(false);
        isTestWarningSoundPlaying = false;
        updateTestWarningSoundBtnUI(false);
    }

    function updateTestWarningSoundBtnUI(playing) {
        if (!testWarningSoundBtn) {
            return;
        }
        const icon = document.createElement('i');
        icon.style.width = '11px';
        icon.style.height = '11px';
        if (playing) {
            icon.setAttribute('data-fa', 'square');
            testWarningSoundBtn.title = tmt('time_timer.warn_stop_title', 'Arrêter la lecture du signal');
            testWarningSoundBtn.classList.add('btn-playing');
        } else {
            icon.setAttribute('data-fa', 'play');
            testWarningSoundBtn.title = tmt('time_timer.warn_test_title', 'Écouter le signal sonore choisi');
            testWarningSoundBtn.classList.remove('btn-playing');
        }
        testWarningSoundBtn.replaceChildren(icon);
        window.fa?.createIcons?.();
    }

    function updateTestSoundBtnUI(playing) {
        if (!testSoundBtn) {
            return;
        }
        if (playing) {
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'square');
            icon.style.width = '11px';
            icon.style.height = '11px';
            const span = document.createElement('span');
            span.textContent = tmt('time_timer.test_stop', 'Arrêter');
            testSoundBtn.title = tmt('time_timer.test_stop_title', 'Arrêter la lecture du son');
            testSoundBtn.classList.add('btn-playing');
            testSoundBtn.replaceChildren(icon, document.createTextNode(' '), span);
        } else {
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'bell');
            icon.style.width = '11px';
            icon.style.height = '11px';
            const span = document.createElement('span');
            span.textContent = tmt('time_timer.test_btn', 'Tester');
            testSoundBtn.title = tmt('time_timer.test_sound_title', 'Écouter le son choisi');
            testSoundBtn.classList.remove('btn-playing');
            testSoundBtn.replaceChildren(icon, document.createTextNode(' '), span);
        }
        window.fa?.createIcons?.();
    }

    // Synthesized sounds
    const SOUND_PRESETS = {
        zen: {
            testDurationMs: 2700,
            // Harmonious pentatonic chime (F4, A4, C5, E5, A5)
            notes: [349.23, 440.00, 523.25, 659.25, 880.00].map((freq, idx) => ({
                freq,
                delay: idx * 0.12,
                type: 'sine',
                initialGain: 0.0001,
                peakGain: 0.18,
                attack: 0.04,
                endGain: 0.0001,
                decay: 2.5,
                stopAt: 2.6
            }))
        },
        bell: {
            testDurationMs: 2000,
            // Bell with slight frequency beating (784Hz + 788Hz)
            notes: [
                { freq: 784, delay: 0, type: 'triangle', initialGain: 0.16, endGain: 0.001, decay: 1.8, stopAt: 1.9 },
                { freq: 788, delay: 0, type: 'triangle', initialGain: 0.16, endGain: 0.001, decay: 1.8, stopAt: 1.9 },
                { freq: 1568, delay: 0, type: 'sine', initialGain: 0.16, endGain: 0.001, decay: 1.8, stopAt: 1.9 }
            ]
        },
        dingdong: {
            testDurationMs: 1800,
            // Ding (E5) then Dong (C5)
            notes: [
                { freq: 659.25, delay: 0, type: 'sine', initialGain: 0.001, peakGain: 0.2, attack: 0.02, endGain: 0.001, decay: 1.2, stopAt: 1.3 },
                { freq: 523.25, delay: 0.4, type: 'sine', initialGain: 0.001, peakGain: 0.2, attack: 0.02, endGain: 0.001, decay: 1.2, stopAt: 1.3 }
            ]
        },
        beeps: {
            testDurationMs: 600,
            notes: [0, 0.18, 0.36].map((delay) => ({
                freq: 880,
                delay,
                type: 'square',
                initialGain: 0.08,
                endGain: 0.001,
                decay: 0.1,
                stopAt: 0.12
            }))
        },
        warning_loud: {
            testDurationMs: 1800,
            allowWhenMutedTest: true,
            // Bright, resonant 3-tone ascending alert chime (D5, G5, C6)
            notes: [
                { freq: 587.33, delay: 0, gain: 0.26, dur: 0.7 },
                { freq: 783.99, delay: 0.18, gain: 0.30, dur: 0.8 },
                { freq: 1046.50, delay: 0.36, gain: 0.36, dur: 1.4 }
            ].flatMap(({ freq, delay, gain, dur }) => [1, 2].map((mult) => ({
                freq: freq * mult,
                delay,
                type: mult === 1 ? 'triangle' : 'sine',
                initialGain: 0.001,
                peakGain: mult === 1 ? gain : gain * 0.3,
                attack: 0.015,
                endGain: 0.001,
                decay: dur,
                stopAt: dur + 0.1
            })))
        },
        warning_discrete: {
            testDurationMs: 1000,
            allowWhenMutedTest: true,
            // Soft double chime (A4, C5)
            notes: [440, 523.25].map((freq, i) => ({
                freq,
                delay: i * 0.15,
                type: 'sine',
                initialGain: 0.001,
                peakGain: 0.12,
                attack: 0.02,
                endGain: 0.001,
                decay: 0.6,
                stopAt: 0.7
            }))
        }
    };

    function playTonePreset(presetKey, isTest = false, timeoutTarget = 'main') {
        const preset = SOUND_PRESETS[presetKey];
        if (!preset) {
            return;
        }
        if (isMuted && !(preset.allowWhenMutedTest && isTest)) {
            return;
        }
        try {
            const ctx = getAudioContext();
            if (!ctx) {
                return;
            }
            const now = ctx.currentTime;
            preset.notes.forEach((note) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const startTime = now + note.delay;

                osc.type = note.type;
                osc.frequency.setValueAtTime(note.freq, startTime);

                gain.gain.setValueAtTime(note.initialGain, startTime);
                if (note.attack && note.peakGain !== undefined) {
                    gain.gain.linearRampToValueAtTime(note.peakGain, startTime + note.attack);
                }
                gain.gain.exponentialRampToValueAtTime(note.endGain, startTime + note.decay);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(startTime);
                osc.stop(startTime + note.stopAt);

                if (isTest) {
                    activeTestWebAudioNodes.push(osc);
                }
            });
            if (isTest) {
                const timerId = setTimeout(() => {
                    stopAllTestSounds();
                }, preset.testDurationMs);
                if (timeoutTarget === 'warning') {
                    activeTestWarningTimeout = timerId;
                } else {
                    activeTestTimeout = timerId;
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    function playWarningSound(isTest = false) {
        const presetKey = settings.warningSoundType === 'loud' ? 'warning_loud' : 'warning_discrete';
        playTonePreset(presetKey, isTest, 'warning');
    }

    function playTickSound() {
        if (isMuted) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(1200, now);
            gain.gain.setValueAtTime(0.015, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.02);
        } catch (e) { }
    }

    function playStartSound() {
        if (isMuted || settings.startSound === false) return;
        try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const now = ctx.currentTime;
            // Gentle rising chime (C5 523Hz -> G5 784Hz)
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now);
            osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.08);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + 0.35);
        } catch (e) { }
    }

    function playCustomSound(isTest = false) {
        if (isMuted) return;
        if (customAudioBlobUrl) {
            try {
                if (!customAudioEl) {
                    customAudioEl = new Audio();
                }
                customAudioEl.src = customAudioBlobUrl;
                customAudioEl.currentTime = 0;

                if (isTest) {
                    customAudioEl.onended = () => {
                        stopAllTestSounds();
                    };
                    customAudioEl.onerror = () => {
                        stopAllTestSounds();
                    };
                } else {
                    customAudioEl.onended = null;
                    customAudioEl.onerror = null;
                }

                const playPromise = customAudioEl.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(err => {
                        console.warn('HTML5 Audio playback error, falling back to Web Audio', err);
                        playCustomBufferFallback(isTest);
                    });
                }
                return;
            } catch (e) {
                console.warn('HTML5 Audio error', e);
            }
        }
        playCustomBufferFallback(isTest);
    }

    function playCustomBufferFallback(isTest = false) {
        if (customAudioBuffer) {
            try {
                const ctx = getAudioContext();
                const source = ctx.createBufferSource();
                source.buffer = customAudioBuffer;
                source.connect(ctx.destination);
                if (isTest) {
                    activeTestWebAudioNodes.push(source);
                    source.onended = () => {
                        stopAllTestSounds();
                    };
                }
                source.start(0);
                return;
            } catch (e) {
                console.error('Custom audio buffer playback error', e);
            }
        }
        // Fallback to zen chime if custom audio fails or is missing
        playTonePreset('zen', isTest);
    }

    function playEndSound() {
        const soundType = soundSelect.value;
        if (soundType === 'custom') {
            playCustomSound(false);
        } else if (SOUND_PRESETS[soundType]) {
            playTonePreset(soundType, false);
        }
    }

    if (testSoundBtn) {
        testSoundBtn.addEventListener('click', () => {
            // Toggle: if currently playing, stop it!
            if (isTestSoundPlaying) {
                stopAllTestSounds();
                return;
            }

            if (soundSelect.value === 'mute') {
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_sound_mute', 'Le son de fin est actuellement réglé sur silencieux'), 'info');
                }
                return;
            }

            if (soundSelect.value === 'custom' && !customAudioBlobUrl && !customAudioBuffer) {
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_sound_custom_missing', 'Veuillez d\'abord importer un fichier audio (MP3 ou WAV)'), 'warning');
                }
                return;
            }

            if (isMuted) {
                isMuted = false;
                localStorage.setItem('c2_audio_muted', 'false');
                updateAudioIcon();
            }

            // Start test playback
            isTestSoundPlaying = true;
            updateTestSoundBtnUI(true);

            const soundType = soundSelect.value;
            if (soundType === 'custom') {
                playCustomSound(true);
            } else if (SOUND_PRESETS[soundType]) {
                playTonePreset(soundType, true);
            }
        });
    }

    // User Preferences Persistence
    const STORAGE_KEY = 'time_timer_settings_v1';
    let settings = {
        color: '#ef4444',
        style: 'solid',
        direction: 'counter-clockwise',
        sound: 'zen',
        autoStart: true,
        showDigits: false,
        showPulseDots: true,
        startSound: true,
        warningSoundEnabled: true,
        warningSoundType: 'discrete',
        warningSeconds: 60,
        lastMinutes: 10,
        activityTitle: '',
        compensationEnabled: false,
        compensationMode: 'ratio',
        compensationRatio: 0.3333333333333333,
        compensationFixedMins: 5
    };

    function getCompensationSeconds(baseSecs) {
        if (!settings.compensationEnabled) return baseSecs;
        if (settings.compensationMode === 'fixed') {
            const extraMins = parseInt(settings.compensationFixedMins, 10) || 5;
            return baseSecs + extraMins * 60;
        }
        const ratio = parseFloat(settings.compensationRatio) || (1 / 3);
        const extraSecs = Math.round(baseSecs * ratio);
        return baseSecs + extraSecs;
    }

    function updateCompensationPreview() {
        if (!compensationPreviewText) return;
        const baseMins = Math.max(1, Math.round(totalSeconds / 60) || 10);
        const baseSecs = baseMins * 60;
        const compSecs = getCompensationSeconds(baseSecs);
        const extraSecs = compSecs - baseSecs;
        const extraM = Math.floor(extraSecs / 60);
        const extraS = extraSecs % 60;
        const uMin = tmt('time_timer.unit_min', 'min');
        const uSec = tmt('time_timer.unit_s', 's');
        const extraStr = extraS > 0 ? `+${extraM} ${uMin} ${extraS} ${uSec}` : `+${extraM} ${uMin}`;

        const totM = Math.floor(compSecs / 60);
        const totS = compSecs % 60;
        const totStr = totS > 0 ? `${totM} ${uMin} ${totS} ${uSec}` : `${totM} ${uMin}`;

        compensationPreviewText.textContent = tmt('time_timer.comp_preview', `Pour ${baseMins} min : ${extraStr} = ${totStr} total`, { base: baseMins, extra: extraStr, total: totStr });
    }

    function updateCompensationUI() {
        if (!compensationDisplay) return;
        if (!settings.compensationEnabled) {
            compensationDisplay.style.display = 'none';
            if (compensationDisk) compensationDisk.style.display = 'none';
            return;
        }

        // Le bandeau compensation sous le minuteur ne s'affiche que quand le temps normal est terminé !
        if (remainingSeconds > 0) {
            compensationDisplay.style.display = 'none';
            return;
        }

        compensationDisplay.style.display = 'block';

        // L'option principale "afficher le temps numérique" (settings.showDigits) contrôle également l'affichage numérique du tiers-temps
        const isBarOnly = !settings.showDigits;
        compensationDisplay.classList.toggle('bar-only', isBarOnly);
        if (compensationDigits) {
            compensationDigits.style.display = isBarOnly ? 'none' : '';
        }

        const mins = Math.floor(compensationRemainingSeconds / 60);
        const secs = compensationRemainingSeconds % 60;
        if (compensationDigits && !isBarOnly) {
            compensationDigits.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }

        const extraTotalSeconds = Math.max(1, compensationTotalSeconds - totalSeconds);
        if (compensationBarFill) {
            const pct = Math.max(0, Math.min(100, (compensationRemainingSeconds / extraTotalSeconds) * 100));
            compensationBarFill.style.width = `${pct.toFixed(1)}%`;
        }

        if (remainingSeconds <= 0 && compensationRemainingSeconds > 0) {
            compensationDisplay.classList.add('active-ongoing');
            if (compensationStatusLabel) {
                compensationStatusLabel.textContent = tmt('time_timer.comp_status_ongoing', 'Tiers-temps en cours');
            }
            if (compensationNotice) {
                compensationNotice.style.display = 'flex';
            }
        } else if (compensationRemainingSeconds <= 0) {
            compensationDisplay.classList.remove('active-ongoing');
            if (compensationStatusLabel) {
                compensationStatusLabel.textContent = tmt('time_timer.comp_status_done', 'Tiers-temps terminé');
            }
            if (compensationNotice) {
                compensationNotice.style.display = 'none';
            }
        } else {
            compensationDisplay.classList.remove('active-ongoing');
            if (compensationStatusLabel) {
                compensationStatusLabel.textContent = tmt('time_timer.comp_label', 'Temps adapté (MCD)');
            }
            if (compensationNotice) {
                compensationNotice.style.display = 'none';
            }
        }
    }

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed.warningSoundEnabled === undefined && parsed.warning1m !== undefined) {
                    parsed.warningSoundEnabled = parsed.warning1m;
                }
                if (parsed.warningSeconds === undefined) {
                    parsed.warningSeconds = 60;
                }
                if (parsed.warningSoundType === undefined) {
                    parsed.warningSoundType = 'discrete';
                }
                if (parsed.showPulseDots === undefined) {
                    parsed.showPulseDots = true;
                }
                if (parsed.compensationEnabled !== undefined) {
                    parsed.compensationEnabled = !!parsed.compensationEnabled;
                }
                if (parsed.compensationMode !== undefined) {
                    settings.compensationMode = parsed.compensationMode;
                }
                if (parsed.compensationRatio !== undefined) {
                    parsed.compensationRatio = Number(parsed.compensationRatio) || 0.3333333333333333;
                }
                if (parsed.compensationFixedMins !== undefined) {
                    parsed.compensationFixedMins = parseInt(parsed.compensationFixedMins, 10) || 5;
                }
                settings = Object.assign(settings, parsed);
            }
        } catch (e) { }

        // Apply to UI
        const isRainbow = settings.color === 'rainbow';
        document.body.classList.toggle('theme-rainbow', isRainbow);
        document.documentElement.style.setProperty('--timer-disk-color', isRainbow ? '#38bdf8' : settings.color);
        let matchedSwatch = false;
        document.querySelectorAll('.color-swatch').forEach(sw => {
            const isMatch = (sw.dataset.color || '').toLowerCase() === (settings.color || '').toLowerCase();
            sw.classList.toggle('active', isMatch);
            if (isMatch) matchedSwatch = true;
        });
        if (customColorInput) {
            customColorInput.value = (settings.color && settings.color.startsWith('#')) ? settings.color : '#ef4444';
            customColorInput.classList.toggle('active', !matchedSwatch && !isRainbow);
        }
        diskStyleSelect.value = settings.style;
        directionSelect.value = settings.direction;
        soundSelect.value = settings.sound;
        checkAutoStart.checked = settings.autoStart;
        checkShowDigits.checked = settings.showDigits;
        if (checkShowPulseDots) {
            checkShowPulseDots.checked = settings.showPulseDots !== false;
        }
        document.body.classList.toggle('hide-pulse-dots', settings.showPulseDots === false);
        checkStartSound.checked = settings.startSound !== false;
        if (checkWarningSound) {
            checkWarningSound.checked = settings.warningSoundEnabled !== false;
        }
        if (warningToneSelect) {
            warningToneSelect.value = settings.warningSoundType || 'discrete';
            warningToneSelect.disabled = !checkWarningSound.checked;
        }
        if (warningTimeSelect) {
            warningTimeSelect.value = String(settings.warningSeconds || 60);
            warningTimeSelect.disabled = !checkWarningSound.checked;
        }
        if (testWarningSoundBtn) {
            testWarningSoundBtn.disabled = !checkWarningSound.checked;
        }

        if (checkCompensation) {
            checkCompensation.checked = settings.compensationEnabled === true;
        }
        if (compensationSettingsBlock) {
            compensationSettingsBlock.style.display = settings.compensationEnabled ? 'flex' : 'none';
        }
        if (compensationModeSelect) {
            compensationModeSelect.value = settings.compensationMode || 'ratio';
        }
        if (compensationRatioRow) {
            compensationRatioRow.style.display = (settings.compensationMode === 'fixed') ? 'none' : 'flex';
        }
        if (compensationFixedRow) {
            compensationFixedRow.style.display = (settings.compensationMode === 'fixed') ? 'flex' : 'none';
        }
        if (compensationRatioSelect) {
            compensationRatioSelect.value = String(settings.compensationRatio || 0.3333333333333333);
        }
        if (compensationFixedMinutesInput) {
            compensationFixedMinutesInput.value = settings.compensationFixedMins || 5;
        }

        updateActivityUI();
        updateCompensationPreview();
        updateCompensationUI();

        donutHole.style.display = settings.style === 'ring' ? 'block' : 'none';
        digitalDisplay.style.display = settings.showDigits ? 'flex' : 'none';
    }

    function saveSettings() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch (e) { }
    }

    // Build Clock Dial (Ticks & Numbers)
    function buildClockDial() {
        tickMarksGroup.replaceChildren();
        dialNumbersGroup.replaceChildren();

        const isCounterClockwise = settings.direction === 'counter-clockwise';
        const isRainbow = settings.color === 'rainbow';

        const RAINBOW_NUMBER_COLORS = {
            0: '#ef4444',
            5: '#ef4444',
            10: '#f97316',
            15: '#eab308',
            20: '#22c55e',
            25: '#06b6d4',
            30: '#0ea5e9',
            35: '#3b82f6',
            40: '#6366f1',
            45: '#8b5cf6',
            50: '#ec4899',
            55: '#f43f5e'
        };

        // 60 tick marks
        for (let i = 0; i < 60; i++) {
            const angleDeg = i * 6; // 360 / 60 = 6 deg
            const angleRad = (angleDeg - 90) * Math.PI / 180;
            const isMajor = (i % 5 === 0);

            const tickLength = isMajor ? 14 : 7;
            const strokeWidth = isMajor ? 3 : 1.5;
            const displayMin = isCounterClockwise ? ((60 - i) % 60) : i;
            let strokeColor = isMajor ? 'var(--clock-tick-major)' : 'var(--clock-tick)';
            if (isRainbow && isMajor) {
                strokeColor = RAINBOW_NUMBER_COLORS[displayMin] || 'var(--clock-tick-major)';
            }

            const r1 = RADIUS + 16;
            const r2 = r1 - tickLength;

            const x1 = CX + r1 * Math.cos(angleRad);
            const y1 = CY + r1 * Math.sin(angleRad);
            const x2 = CX + r2 * Math.cos(angleRad);
            const y2 = CY + r2 * Math.sin(angleRad);

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1.toFixed(2));
            line.setAttribute('y1', y1.toFixed(2));
            line.setAttribute('x2', x2.toFixed(2));
            line.setAttribute('y2', y2.toFixed(2));
            line.setAttribute('stroke', strokeColor);
            line.setAttribute('stroke-width', strokeWidth);
            line.setAttribute('stroke-linecap', 'round');
            tickMarksGroup.appendChild(line);
        }

        // 12 numbers: 0, 5, 10, ... 55
        for (let i = 0; i < 12; i++) {
            const minuteVal = i * 5;
            // In counter-clockwise: 0 at top, 5 at 11h, 10 at 10h, 15 at 9h, etc.
            // In clockwise: 0 at top, 5 at 1h, 10 at 2h, etc.
            const stepIndex = isCounterClockwise ? (12 - i) % 12 : i;
            const angleDeg = stepIndex * 30; // 360 / 12 = 30 deg
            const angleRad = (angleDeg - 90) * Math.PI / 180;

            const textR = RADIUS - 18;
            const tx = CX + textR * Math.cos(angleRad);
            const ty = CY + textR * Math.sin(angleRad) + 6; // slightly adjusted baseline

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', tx.toFixed(2));
            text.setAttribute('y', ty.toFixed(2));
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('font-family', "'Outfit', sans-serif");
            text.setAttribute('font-size', '18');
            text.setAttribute('font-weight', minuteVal % 15 === 0 ? '800' : '700');
            text.setAttribute('fill', isRainbow ? (RAINBOW_NUMBER_COLORS[minuteVal] || 'var(--clock-num)') : 'var(--clock-num)');
            text.textContent = (minuteVal === 0) ? '0' : minuteVal.toString();
            dialNumbersGroup.appendChild(text);
        }
    }

    // Helper to generate SVG pie wedge path from seconds
    function getWedgePath(secs, customRadius = RADIUS) {
        const fraction = Math.max(0, Math.min(1, secs / 3600));
        const angleDeg = fraction * 360;
        if (fraction <= 0) return '';
        if (fraction >= 0.9999) {
            return `
                M ${CX} ${CY - customRadius}
                A ${customRadius} ${customRadius} 0 1 1 ${CX} ${CY + customRadius}
                A ${customRadius} ${customRadius} 0 1 1 ${CX} ${CY - customRadius}
                Z
            `;
        }
        const isCounterClockwise = settings.direction === 'counter-clockwise';
        const angleRad = (angleDeg * Math.PI) / 180;
        const topX = CX;
        const topY = CY - customRadius;
        let endX, endY, sweepFlag;
        if (isCounterClockwise) {
            endX = CX - customRadius * Math.sin(angleRad);
            endY = CY - customRadius * Math.cos(angleRad);
            sweepFlag = 0;
        } else {
            endX = CX + customRadius * Math.sin(angleRad);
            endY = CY - customRadius * Math.cos(angleRad);
            sweepFlag = 1;
        }
        const largeArcFlag = angleDeg > 180 ? 1 : 0;
        return `
            M ${CX} ${CY}
            L ${topX} ${topY}
            A ${customRadius} ${customRadius} 0 ${largeArcFlag} ${sweepFlag} ${endX.toFixed(2)} ${endY.toFixed(2)}
            Z
        `;
    }

    // Draw Disk (Colored wedge)
    function renderDisk(overrideSecs) {
        const secs = (overrideSecs !== undefined) ? overrideSecs : remainingSeconds;
        const fraction = Math.max(0, Math.min(1, secs / 3600));
        const angleDeg = fraction * 360;
        const isRainbow = settings.color === 'rainbow';

        // 1. Render Compensation Disk underneath if enabled (slightly outer radius so >60 min remains visible)
        if (compensationDisk) {
            if (settings.compensationEnabled && compensationRemainingSeconds > 0) {
                const compRadius = (compensationRemainingSeconds >= 3600 || secs >= 3600) ? (RADIUS + 5) : RADIUS;
                const compPath = getWedgePath(compensationRemainingSeconds, compRadius);
                compensationDisk.setAttribute('d', compPath);
                compensationDisk.style.display = compPath ? 'block' : 'none';
            } else {
                compensationDisk.setAttribute('d', '');
                compensationDisk.style.display = 'none';
            }
        }

        // 2. Render Main Disk
        if (fraction <= 0) {
            timerDisk.setAttribute('d', '');
            if (timerDiskClipPath) timerDiskClipPath.setAttribute('d', '');
            if (rainbowGroup) rainbowGroup.style.display = 'none';
            if (rainbowCloud) rainbowCloud.style.display = 'none';
            dragHandle.style.display = 'none';
            return;
        }

        const pathData = getWedgePath(secs);

        if (fraction >= 0.9999) {
            // Full circle: SVG arc doesn't render well when start == end, draw 2 half arcs
            if (isRainbow) {
                timerDisk.setAttribute('d', '');
                if (timerDiskClipPath) timerDiskClipPath.setAttribute('d', pathData);
                if (rainbowGroup) rainbowGroup.style.display = 'block';
                if (rainbowCloud) {
                    rainbowCloud.setAttribute('transform', `translate(${CX}, ${CY - 128}) rotate(-90)`);
                    rainbowCloud.style.display = 'block';
                }
            } else {
                timerDisk.setAttribute('d', pathData);
                if (timerDiskClipPath) timerDiskClipPath.setAttribute('d', '');
                if (rainbowGroup) rainbowGroup.style.display = 'none';
                if (rainbowCloud) rainbowCloud.style.display = 'none';
            }
            dragHandle.style.display = 'none';
            return;
        }

        const isCounterClockwise = settings.direction === 'counter-clockwise';
        const angleRad = (angleDeg * Math.PI) / 180;
        let endX, endY, armAngleDeg;

        if (isCounterClockwise) {
            endX = CX - RADIUS * Math.sin(angleRad);
            endY = CY - RADIUS * Math.cos(angleRad);
            armAngleDeg = -90 - angleDeg;
        } else {
            endX = CX + RADIUS * Math.sin(angleRad);
            endY = CY - RADIUS * Math.cos(angleRad);
            armAngleDeg = -90 + angleDeg;
        }

        if (isRainbow) {
            timerDisk.setAttribute('d', '');
            if (timerDiskClipPath) timerDiskClipPath.setAttribute('d', pathData);
            if (rainbowGroup) rainbowGroup.style.display = 'block';

            if (rainbowCloud) {
                const cloudR = 128;
                const armRad = (armAngleDeg * Math.PI) / 180;
                const cloudX = CX + cloudR * Math.cos(armRad);
                const cloudY = CY + cloudR * Math.sin(armRad);
                rainbowCloud.setAttribute('transform', `translate(${cloudX.toFixed(2)}, ${cloudY.toFixed(2)}) rotate(${armAngleDeg.toFixed(2)})`);
                rainbowCloud.style.display = 'block';
            }
        } else {
            timerDisk.setAttribute('d', pathData);
            if (timerDiskClipPath) timerDiskClipPath.setAttribute('d', '');
            if (rainbowGroup) rainbowGroup.style.display = 'none';
            if (rainbowCloud) rainbowCloud.style.display = 'none';
        }

        // Update drag knob position
        dragHandle.setAttribute('cx', endX.toFixed(2));
        dragHandle.setAttribute('cy', endY.toFixed(2));
        dragHandle.style.display = 'block';
    }

    // Update digital, status dots & button UI
    function updateUI() {
        const mins = Math.floor(remainingSeconds / 60);
        const secs = remainingSeconds % 60;
        digitalTimeDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        const iconPlay = document.getElementById('iconPlay');
        const iconPause = document.getElementById('iconPause');

        const isFullyEnded = settings.compensationEnabled
            ? (remainingSeconds === 0 && compensationRemainingSeconds === 0)
            : (remainingSeconds === 0);

        if (isRunning) {
            mainPlayBtn.classList.remove('paused');
            mainPlayBtn.classList.add('running');
            playBtnText.textContent = tmt('time_timer.btn_pause', 'Pause');
            if (iconPlay) iconPlay.style.display = 'none';
            if (iconPause) iconPause.style.display = 'inline-block';
        } else {
            mainPlayBtn.classList.add('paused');
            mainPlayBtn.classList.remove('running');
            playBtnText.textContent = isFullyEnded
                ? tmt('time_timer.btn_restart', 'Relancer')
                : (remainingSeconds < totalSeconds ? tmt('time_timer.btn_resume', 'Reprendre') : tmt('time_timer.btn_start', 'Démarrer'));
            if (iconPlay) iconPlay.style.display = 'inline-block';
            if (iconPause) iconPause.style.display = 'none';
        }

        // Minimalist 3-dot status indicator
        if (timerStatusDots) {
            if (isFullyEnded) {
                timerStatusDots.className = 'timer-status-dots ended';
            } else if (isRunning) {
                timerStatusDots.className = 'timer-status-dots running';
            } else {
                const hasStarted = remainingSeconds < totalSeconds;
                timerStatusDots.className = hasStarted ? 'timer-status-dots paused' : 'timer-status-dots';
            }
        }

        // Delta buttons disable states
        btnSub1.disabled = (remainingSeconds < 60 && !isRunning);
        btnAdd1.disabled = (remainingSeconds >= 3540);
        btnAdd5.disabled = (remainingSeconds >= 3300);

        // Highlight active preset chip (without running class)
        const currentMinutes = Math.round(remainingSeconds / 60);
        document.querySelectorAll('.preset-chip').forEach(chip => {
            const chipMin = parseInt(chip.dataset.min, 10);
            const isMatch = (!isRunning && remainingSeconds > 0 && remainingSeconds % 60 === 0 && chipMin === currentMinutes);
            chip.classList.toggle('active', isMatch);
        });

        window.fa?.createIcons?.();
        updateAudioIcon();
        renderDisk();
        updateCompensationUI();
    }

    // Timer Tick Loop anchored on real absolute clock (targetEndTime)
    function tick() {
        if (!isRunning) return;
        const now = Date.now();
        const prevSecs = remainingSeconds;
        const prevCompSecs = compensationRemainingSeconds;

        if (targetEndTime && remainingSeconds > 0) {
            const diffMs = targetEndTime - now;
            remainingSeconds = Math.max(0, Math.ceil(diffMs / 1000));
        }

        if (settings.compensationEnabled && compensationTargetEndTime && compensationRemainingSeconds > 0) {
            const compDiffMs = compensationTargetEndTime - now;
            compensationRemainingSeconds = Math.max(0, Math.ceil(compDiffMs / 1000));
        }

        // Discrete warning sound before the end of main timer
        const warnSecs = parseInt(settings.warningSeconds, 10) || 60;
        if (settings.warningSoundEnabled && remainingSeconds <= warnSecs && !warningFired && warnSecs < totalSeconds) {
            warningFired = true;
            playWarningSound();
        }

        // Check main timer finish
        if (prevSecs > 0 && remainingSeconds <= 0) {
            const compOngoing = settings.compensationEnabled && compensationRemainingSeconds > 0;
            playEndSound();
            if (compOngoing) {
                // Non-blocking notification while MCD (tiers-temps) continues running
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.comp_notice', 'Temps principal écoulé — Mesure de compensation en cours'), 'info');
                }
            } else {
                showCelebration();
            }
        }

        updateUI();

        const isFullyEnded = settings.compensationEnabled
            ? (remainingSeconds <= 0 && compensationRemainingSeconds <= 0)
            : (remainingSeconds <= 0);

        if (isFullyEnded) {
            stopTimer();
            updateUI();
            if (settings.compensationEnabled && prevCompSecs > 0) {
                playEndSound();
                showCelebration();
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_comp_done', 'Temps de compensation terminé !'), 'success');
                }
            }
        }
    }

    function startTimer(playSound = true) {
        const isFullyEnded = settings.compensationEnabled
            ? (remainingSeconds <= 0 && compensationRemainingSeconds <= 0)
            : (remainingSeconds <= 0);

        if (isFullyEnded) {
            remainingSeconds = baseTotalSeconds || totalSeconds || 600;
            totalSeconds = baseTotalSeconds || remainingSeconds;
            compensationTotalSeconds = getCompensationSeconds(totalSeconds);
            compensationRemainingSeconds = compensationTotalSeconds;
        }

        if (!isRunning) {
            stopAllTestSounds();
            isRunning = true;
            targetEndTime = Date.now() + remainingSeconds * 1000;
            if (settings.compensationEnabled) {
                compensationTargetEndTime = Date.now() + compensationRemainingSeconds * 1000;
            } else {
                compensationTargetEndTime = null;
            }

            const warnSecs = parseInt(settings.warningSeconds, 10) || 60;
            warningFired = (remainingSeconds <= warnSecs);
            if (playSound) {
                playStartSound();
            }
            requestWakeLock();
            if (timerStatusDots) {
                timerStatusDots.classList.remove('running');
                void timerStatusDots.offsetWidth; // trigger reflow for clean 1-sec sync
                timerStatusDots.classList.add('running');
            }
            timerId = setInterval(tick, 250);
            updateUI();
        }
    }

    function stopTimer() {
        if (diskAnimRaf) {
            cancelAnimationFrame(diskAnimRaf);
            diskAnimRaf = null;
        }
        if (isRunning) {
            isRunning = false;
            const now = Date.now();
            if (targetEndTime) {
                const diffMs = targetEndTime - now;
                remainingSeconds = Math.max(0, Math.ceil(diffMs / 1000));
            }
            if (settings.compensationEnabled && compensationTargetEndTime) {
                const compDiffMs = compensationTargetEndTime - now;
                compensationRemainingSeconds = Math.max(0, Math.ceil(compDiffMs / 1000));
            }
            targetEndTime = null;
            compensationTargetEndTime = null;
            clearInterval(timerId);
            timerId = null;
            releaseWakeLock();
            updateUI();
        }
    }

    function toggleTimer() {
        if (isRunning) {
            stopTimer();
        } else {
            startTimer();
        }
    }

    let diskAnimRaf = null;

    function animateDiskSweep(fromSecs, toSecs, durationMs = 360, onComplete) {
        if (diskAnimRaf) {
            cancelAnimationFrame(diskAnimRaf);
            diskAnimRaf = null;
        }
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            renderDisk(toSecs);
            if (onComplete) onComplete();
            return;
        }
        const startTime = performance.now();
        function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / durationMs);
            // easeOutQuart
            const ease = 1 - Math.pow(1 - progress, 4);
            const currentSecs = fromSecs + (toSecs - fromSecs) * ease;
            renderDisk(currentSecs);
            if (progress < 1) {
                diskAnimRaf = requestAnimationFrame(step);
            } else {
                diskAnimRaf = null;
                renderDisk(toSecs);
                if (onComplete) onComplete();
            }
        }
        diskAnimRaf = requestAnimationFrame(step);
    }

    function setTimeMinutes(mins, autoStart = false, shouldAnimate = false) {
        mins = Math.max(1, Math.min(60, mins));
        stopTimer(); // Ensure previous interval is stopped immediately so no tick mutates seconds
        const prevSeconds = remainingSeconds;
        baseTotalSeconds = mins * 60;
        totalSeconds = baseTotalSeconds;
        remainingSeconds = totalSeconds;
        compensationTotalSeconds = getCompensationSeconds(totalSeconds);
        compensationRemainingSeconds = compensationTotalSeconds;
        targetEndTime = null;
        compensationTargetEndTime = null;
        const warnSecs = parseInt(settings.warningSeconds, 10) || 60;
        warningFired = (remainingSeconds <= warnSecs);
        settings.lastMinutes = mins;
        saveSettings();
        updateCompensationPreview();

        if (shouldAnimate && typeof requestAnimationFrame === 'function') {
            const fromSecs = (prevSeconds === 0) ? 0 : Math.min(prevSeconds, totalSeconds);
            if (autoStart) {
                playStartSound();
            }
            updateUI();
            animateDiskSweep(fromSecs, totalSeconds, 360, () => {
                if (autoStart) {
                    startTimer(false);
                } else {
                    updateUI();
                }
            });
        } else {
            if (autoStart) {
                startTimer();
            } else {
                updateUI();
            }
        }
    }

    function adjustSeconds(deltaSec) {
        const prevRemaining = remainingSeconds;
        const nextRemaining = Math.max(0, Math.min(3600, prevRemaining + deltaSec));
        const appliedDelta = nextRemaining - prevRemaining;
        remainingSeconds = nextRemaining;
        totalSeconds = Math.max(baseTotalSeconds, remainingSeconds);

        if (settings.compensationEnabled) {
            let compDelta;
            if (prevRemaining === 0 && deltaSec < 0 && compensationRemainingSeconds > 0) {
                compDelta = deltaSec;
            } else if (settings.compensationMode === 'fixed') {
                compDelta = appliedDelta;
            } else {
                const ratio = parseFloat(settings.compensationRatio) || (1 / 3);
                compDelta = Math.round(appliedDelta * (1 + ratio));
            }
            compensationRemainingSeconds = Math.max(0, compensationRemainingSeconds + compDelta);
            compensationTotalSeconds = Math.max(compensationTotalSeconds, compensationRemainingSeconds);
        }

        if (isRunning) {
            targetEndTime = Date.now() + remainingSeconds * 1000;
            if (settings.compensationEnabled) {
                compensationTargetEndTime = Date.now() + compensationRemainingSeconds * 1000;
            }
        }
        const warnSecs = parseInt(settings.warningSeconds, 10) || 60;
        warningFired = (remainingSeconds <= warnSecs);
        updateUI();

        const isFullyEnded = settings.compensationEnabled
            ? (remainingSeconds <= 0 && compensationRemainingSeconds <= 0)
            : (remainingSeconds <= 0);

        if (isFullyEnded && isRunning) {
            stopTimer();
            updateUI();
            playEndSound();
            showCelebration();
        }
    }

    function resetTimer() {
        stopTimer();
        totalSeconds = baseTotalSeconds;
        remainingSeconds = baseTotalSeconds;
        compensationTotalSeconds = getCompensationSeconds(totalSeconds);
        compensationRemainingSeconds = compensationTotalSeconds;
        targetEndTime = null;
        compensationTargetEndTime = null;
        const warnSecs = parseInt(settings.warningSeconds, 10) || 60;
        warningFired = (remainingSeconds <= warnSecs);
        hideCelebration();
        updateUI();
    }

    // Activity Title Management
    function updateActivityUI() {
        const title = settings.activityTitle || '';
        activityTitleInput.value = title;
        if (optionsActivityInput) optionsActivityInput.value = title;
    }

    // Celebration Modal
    function showCelebration() {
        const title = (settings.activityTitle || '').trim();
        celebrationMessage.textContent = title
            ? tmt('time_timer.celebration_msg_activity', `L'activité « ${title} » est terminée !`, { title })
            : tmt('time_timer.celebration_msg_default', 'Le compte à rebours est terminé.');
        const bellIcon = document.getElementById('celebrationBellIcon');
        if (bellIcon) {
            bellIcon.setAttribute('data-fa', isMuted || settings.sound === 'mute' ? 'bell-slash' : 'bell');
        }
        celebrationOverlay.classList.remove('hidden');
        window.fa?.createIcons?.();

        // Auto-close overlay after 1 minute if teacher hasn't closed it
        if (celebrationAutoCloseTimeout) {
            clearTimeout(celebrationAutoCloseTimeout);
        }
        celebrationAutoCloseTimeout = setTimeout(() => {
            hideCelebration();
        }, 60000);
    }

    function hideCelebration() {
        if (celebrationAutoCloseTimeout) {
            clearTimeout(celebrationAutoCloseTimeout);
            celebrationAutoCloseTimeout = null;
        }
        celebrationOverlay.classList.add('hidden');
    }

    celebrationCloseBtn.addEventListener('click', hideCelebration);
    celebrationPlus1Btn.addEventListener('click', () => {
        hideCelebration();
        adjustSeconds(60);
        startTimer();
    });

    // Interactive Drag/Click on Clock SVG
    function getMinutesFromEvent(e) {
        const rect = clockSvg.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        if (clientX === undefined || clientY === undefined) return null;

        const svgX = ((clientX - rect.left) / rect.width) * 500;
        const svgY = ((clientY - rect.top) / rect.height) * 500;

        const dx = svgX - CX;
        const dy = svgY - CY;

        const isCounterClockwise = settings.direction === 'counter-clockwise';

        // Angle from 12 o'clock (0 rad = 12h, positive clockwise)
        let angleRad = Math.atan2(dx, -dy);
        if (angleRad < 0) angleRad += 2 * Math.PI;

        let angleDeg = (angleRad * 180) / Math.PI;
        if (isCounterClockwise) {
            angleDeg = (360 - angleDeg) % 360;
        }

        // 6 deg per minute
        let mins = angleDeg / 6;
        // Round to nearest minute
        mins = Math.round(mins);
        if (mins === 0 && angleDeg > 180) mins = 60;
        return Math.max(1, Math.min(60, mins));
    }

    function handlePointerStart(e) {
        if (isRunning && e.target !== dragHandle) {
            return;
        }
        isDragging = true;
        const m = getMinutesFromEvent(e);
        if (m !== null) {
            setTimeMinutes(m, false);
        }
    }

    function handlePointerMove(e) {
        if (!isDragging) return;
        const m = getMinutesFromEvent(e);
        if (m !== null && m !== Math.round(remainingSeconds / 60)) {
            setTimeMinutes(m, false);
            playTickSound();
        }
    }

    function handlePointerEnd() {
        if (isDragging) {
            isDragging = false;
            if (settings.autoStart) {
                startTimer();
            }
        }
    }

    clockSvg.addEventListener('mousedown', handlePointerStart);
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerEnd);

    clockSvg.addEventListener('touchstart', handlePointerStart, { passive: false });
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerEnd);

    // Controls Event Listeners
    mainPlayBtn.addEventListener('click', toggleTimer);
    btnReset.addEventListener('click', resetTimer);
    btnAdd1.addEventListener('click', () => adjustSeconds(60));
    btnSub1.addEventListener('click', () => adjustSeconds(-60));
    btnAdd5.addEventListener('click', () => adjustSeconds(300));

    // Presets Clicks (1 CLIC EXPERIENCE)
    presetsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.preset-chip');
        if (!btn) return;
        const mins = parseInt(btn.dataset.min, 10);
        if (!isNaN(mins)) {
            setTimeMinutes(mins, settings.autoStart, true);
        }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
        // Ignore key combinations with Ctrl, Meta, Alt to avoid hijacking browser shortcuts (Ctrl+R, Ctrl+F, etc.)
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        // Do not intercept when typing in any input, textarea or select
        if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

        if (e.code === 'Space') {
            e.preventDefault();
            toggleTimer();
        } else if (e.key === 'r' || e.key === 'R') {
            resetTimer();
        } else if (e.key === '+' || e.key === 'ArrowUp') {
            adjustSeconds(60);
        } else if (e.key === '-' || e.key === 'ArrowDown') {
            adjustSeconds(-60);
        } else if (e.key === 't' || e.key === 'T' || e.key === 'f' || e.key === 'F') {
            if (projBtn) {
                projBtn.click();
            }
        } else if (e.key === 'Escape') {
            if (!celebrationOverlay.classList.contains('hidden')) {
                hideCelebration();
            }
        }
    });

    // Resynchronize immediately when tab returns to foreground
    document.addEventListener('visibilitychange', () => {
        if (isRunning && !document.hidden && targetEndTime) {
            tick();
            requestWakeLock();
        }
    });

    // Options Drawer Toggle
    optionsToggleBtn.addEventListener('click', () => {
        const isNowHidden = optionsPanel.classList.toggle('hidden');
        if (isNowHidden) {
            stopAllTestSounds();
        }
    });

    // Options Form Inputs
    colorPalette.addEventListener('click', (e) => {
        const swatch = e.target.closest('.color-swatch');
        if (!swatch) return;
        const color = swatch.dataset.color;
        settings.color = color;
        const isRainbow = color === 'rainbow';
        document.body.classList.toggle('theme-rainbow', isRainbow);
        document.documentElement.style.setProperty('--timer-disk-color', isRainbow ? '#38bdf8' : color);
        document.querySelectorAll('.color-swatch').forEach(sw => sw.classList.toggle('active', sw === swatch));
        if (customColorInput) {
            customColorInput.classList.remove('active');
            if (!isRainbow && color.startsWith('#')) {
                customColorInput.value = color;
            }
        }
        saveSettings();
        buildClockDial();
        renderDisk();
    });

    if (customColorInput) {
        customColorInput.addEventListener('input', (e) => {
            const color = e.target.value;
            settings.color = color;
            document.body.classList.remove('theme-rainbow');
            document.documentElement.style.setProperty('--timer-disk-color', color);
            document.querySelectorAll('.color-swatch').forEach(sw => sw.classList.remove('active'));
            customColorInput.classList.add('active');
            saveSettings();
            buildClockDial();
            renderDisk();
        });
    }


    diskStyleSelect.addEventListener('change', () => {
        settings.style = diskStyleSelect.value;
        donutHole.style.display = settings.style === 'ring' ? 'block' : 'none';
        saveSettings();
    });

    directionSelect.addEventListener('change', () => {
        settings.direction = directionSelect.value;
        saveSettings();
        buildClockDial();
        renderDisk();
    });

    soundSelect.addEventListener('change', () => {
        stopAllTestSounds();
        settings.sound = soundSelect.value;
        saveSettings();
    });

    checkAutoStart.addEventListener('change', () => {
        settings.autoStart = checkAutoStart.checked;
        saveSettings();
    });

    checkShowDigits.addEventListener('change', () => {
        settings.showDigits = checkShowDigits.checked;
        digitalDisplay.style.display = settings.showDigits ? 'flex' : 'none';
        updateCompensationUI();
        saveSettings();
    });

    if (checkShowPulseDots) {
        checkShowPulseDots.addEventListener('change', () => {
            settings.showPulseDots = checkShowPulseDots.checked;
            document.body.classList.toggle('hide-pulse-dots', !settings.showPulseDots);
            saveSettings();
        });
    }

    checkStartSound.addEventListener('change', () => {
        settings.startSound = checkStartSound.checked;
        saveSettings();
    });

    if (checkWarningSound) {
        checkWarningSound.addEventListener('change', () => {
            settings.warningSoundEnabled = checkWarningSound.checked;
            if (warningToneSelect) {
                warningToneSelect.disabled = !checkWarningSound.checked;
            }
            if (warningTimeSelect) {
                warningTimeSelect.disabled = !checkWarningSound.checked;
            }
            if (testWarningSoundBtn) {
                testWarningSoundBtn.disabled = !checkWarningSound.checked;
            }
            saveSettings();
        });
    }

    if (warningToneSelect) {
        warningToneSelect.addEventListener('change', () => {
            settings.warningSoundType = warningToneSelect.value;
            saveSettings();
            if (isMuted) {
                isMuted = false;
                localStorage.setItem('c2_audio_muted', 'false');
                updateAudioIcon();
            }
            stopAllTestSounds();
            isTestWarningSoundPlaying = true;
            updateTestWarningSoundBtnUI(true);
            playWarningSound(true);
        });
    }

    if (warningTimeSelect) {
        warningTimeSelect.addEventListener('change', () => {
            settings.warningSeconds = parseInt(warningTimeSelect.value, 10) || 60;
            saveSettings();
        });
    }

    if (testWarningSoundBtn) {
        testWarningSoundBtn.addEventListener('click', () => {
            if (isTestWarningSoundPlaying) {
                stopAllTestSounds();
            } else {
                if (isMuted) {
                    isMuted = false;
                    localStorage.setItem('c2_audio_muted', 'false');
                    updateAudioIcon();
                }
                stopAllTestSounds();
                isTestWarningSoundPlaying = true;
                updateTestWarningSoundBtnUI(true);
                playWarningSound(true);
            }
        });
    }

    function syncCompensationWithElapsed() {
        const elapsed = Math.max(0, totalSeconds - remainingSeconds);
        compensationTotalSeconds = getCompensationSeconds(totalSeconds);
        compensationRemainingSeconds = Math.max(0, compensationTotalSeconds - elapsed);
        if (isRunning) {
            compensationTargetEndTime = settings.compensationEnabled
                ? (Date.now() + compensationRemainingSeconds * 1000)
                : null;
        } else {
            compensationTargetEndTime = null;
        }
    }

    function onCompensationSettingUpdated() {
        if (compensationSettingsBlock) {
            compensationSettingsBlock.style.display = settings.compensationEnabled ? 'flex' : 'none';
        }
        if (compensationRatioRow) {
            compensationRatioRow.style.display = (settings.compensationMode === 'fixed') ? 'none' : 'flex';
        }
        if (compensationFixedRow) {
            compensationFixedRow.style.display = (settings.compensationMode === 'fixed') ? 'flex' : 'none';
        }
        syncCompensationWithElapsed();
        saveSettings();
        updateCompensationPreview();
        updateUI();
    }

    if (checkCompensation) {
        checkCompensation.addEventListener('change', () => {
            settings.compensationEnabled = checkCompensation.checked;
            onCompensationSettingUpdated();
        });
    }

    if (compensationModeSelect) {
        compensationModeSelect.addEventListener('change', () => {
            settings.compensationMode = compensationModeSelect.value;
            onCompensationSettingUpdated();
        });
    }

    if (compensationRatioSelect) {
        compensationRatioSelect.addEventListener('change', () => {
            settings.compensationRatio = parseFloat(compensationRatioSelect.value) || (1 / 3);
            onCompensationSettingUpdated();
        });
    }

    if (compensationFixedMinutesInput) {
        compensationFixedMinutesInput.addEventListener('input', () => {
            const parsed = parseInt(compensationFixedMinutesInput.value, 10);
            settings.compensationFixedMins = Number.isFinite(parsed) ? Math.max(1, Math.min(60, parsed)) : 5;
            onCompensationSettingUpdated();
        });
    }

    // Custom Audio File Upload Handlers
    if (customAudioFileInput) {
        customAudioFileInput.addEventListener('change', async (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;

            // Max size check: 15 MB
            if (file.size > 15 * 1024 * 1024) {
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_file_too_big', 'Fichier trop volumineux (max 15 Mo)'), 'error');
                }
                return;
            }

            try {
                stopAllTestSounds();
                const buffer = await file.arrayBuffer();
                if (customAudioBlobUrl) {
                    URL.revokeObjectURL(customAudioBlobUrl);
                    customAudioBlobUrl = null;
                }
                const mime = file.type || 'audio/mpeg';
                const blob = new Blob([buffer], { type: mime });
                customAudioBlobUrl = URL.createObjectURL(blob);

                await saveCustomSoundToDB(file.name, mime, buffer);
                updateCustomAudioUI(file.name);
                settings.sound = 'custom';
                soundSelect.value = 'custom';
                saveSettings();

                // Try background decode to AudioBuffer for WebAudio fallback
                try {
                    const ctx = getAudioContext();
                    ctx.decodeAudioData(buffer.slice(0), (decoded) => {
                        customAudioBuffer = decoded;
                    }, () => { });
                } catch (_) { }

                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_sound_saved', `Sonnerie « ${file.name} » enregistrée !`, { name: file.name }), 'success');
                }
                // Do not auto-play on upload: teacher can test by clicking "Tester"
            } catch (err) {
                console.error('File read error', err);
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_file_read_err', 'Erreur lors de la lecture du fichier'), 'error');
                }
            }
        });
    }

    if (removeCustomSoundBtn) {
        removeCustomSoundBtn.addEventListener('click', async () => {
            try {
                stopAllTestSounds();
                await deleteCustomSoundFromDB();
                if (customAudioBlobUrl) {
                    URL.revokeObjectURL(customAudioBlobUrl);
                    customAudioBlobUrl = null;
                }
                if (customAudioEl) {
                    customAudioEl.pause();
                    customAudioEl.removeAttribute('src');
                    customAudioEl.load();
                }
                customAudioBuffer = null;
                updateCustomAudioUI('');
                if (settings.sound === 'custom') {
                    settings.sound = 'zen';
                    soundSelect.value = 'zen';
                    saveSettings();
                }
                if (typeof showToast === 'function') {
                    showToast(tmt('time_timer.toast_sound_deleted', 'Sonnerie personnalisée supprimée'), 'info');
                }
            } catch (err) {
                console.error('Delete sound err', err);
            }
        });
    }

    // Activity Title Direct Input Listeners
    activityTitleInput.addEventListener('input', () => {
        settings.activityTitle = activityTitleInput.value;
        saveSettings();
        if (optionsActivityInput && optionsActivityInput.value !== activityTitleInput.value) {
            optionsActivityInput.value = activityTitleInput.value;
        }
    });

    activityTitleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === 'Escape') {
            activityTitleInput.blur();
        }
    });

    activityTitleInput.addEventListener('blur', () => {
        settings.activityTitle = activityTitleInput.value.trim();
        activityTitleInput.value = settings.activityTitle;
        saveSettings();
        if (optionsActivityInput) optionsActivityInput.value = settings.activityTitle;
    });

    if (optionsActivityInput) {
        optionsActivityInput.addEventListener('input', () => {
            settings.activityTitle = optionsActivityInput.value;
            activityTitleInput.value = settings.activityTitle;
            saveSettings();
        });
    }

    // Application Reset Handler (Global & Action button)
    window.__onResetApp = function () {
        stopAllTestSounds();
        if (diskAnimRaf) {
            cancelAnimationFrame(diskAnimRaf);
            diskAnimRaf = null;
        }
        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }
        isRunning = false;
        hideCelebration();
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) { }
        deleteCustomSoundFromDB();
        if (customAudioEl) {
            customAudioEl.pause();
            customAudioEl = null;
        }
        customAudioBuffer = null;
        if (customAudioBlobUrl) {
            URL.revokeObjectURL(customAudioBlobUrl);
            customAudioBlobUrl = null;
        }
        updateCustomAudioUI('');

        settings = {
            color: '#ef4444',
            style: 'solid',
            direction: 'counter-clockwise',
            sound: 'zen',
            autoStart: true,
            showDigits: false,
            showPulseDots: true,
            startSound: true,
            warningSoundEnabled: true,
            warningSoundType: 'discrete',
            warningSeconds: 60,
            lastMinutes: 10,
            activityTitle: '',
            compensationEnabled: false,
            compensationMode: 'ratio',
            compensationRatio: 0.3333333333333333,
            compensationFixedMins: 5
        };

        activityTitleInput.value = '';
        if (optionsActivityInput) optionsActivityInput.value = '';
        loadSettings();
        buildClockDial();
        setTimeMinutes(10, false);
        updateUI();
        if (typeof showToast === 'function') {
            showToast(tmt('time_timer.toast_reset', 'Minuteur réinitialisé'), 'info');
        }
    };

    // Initialize App
    initCustomAudio();
    loadSettings();
    buildClockDial();
    setTimeMinutes(settings.lastMinutes || 10, false);
    updateUI();

    // Export engine for unit tests (Node.js / JSDOM)
    const TimeTimerEngine = {
        startTimer,
        stopTimer,
        toggleTimer,
        resetTimer,
        adjustSeconds,
        setTimeMinutes,
        tick,
        showCelebration,
        hideCelebration,
        getCompensationSeconds,
        getSettings: () => settings,
        setCompensation: (enabled, mode, ratio, fixedMins) => {
            if (enabled !== undefined) settings.compensationEnabled = !!enabled;
            if (mode !== undefined) settings.compensationMode = mode;
            if (ratio !== undefined) settings.compensationRatio = ratio;
            if (fixedMins !== undefined) settings.compensationFixedMins = fixedMins;
            syncCompensationWithElapsed();
            saveSettings();
            updateCompensationPreview();
            updateUI();
        },
        getState: () => ({
            isRunning,
            remainingSeconds,
            totalSeconds,
            baseTotalSeconds,
            targetEndTime,
            compensationRemainingSeconds,
            compensationTotalSeconds,
            compensationTargetEndTime
        })
    };
    window.TimeTimerEngine = TimeTimerEngine;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = TimeTimerEngine;
    }
})();
