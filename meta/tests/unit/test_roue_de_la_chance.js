/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const htmlPath = path.resolve(__dirname, '../../../webapps/teacher/roue_de_la_chance.html');
const htmlContent = fs.readFileSync(htmlPath, 'utf8');

const activeTimers = new Set();

function setupDOM() {
    activeTimers.clear();
    const dom = new JSDOM(htmlContent, {
        runScripts: 'dangerously',
        url: 'http://localhost/'
    });
    dom.window.requestAnimationFrame = (cb) => {
        const id = setTimeout(() => {
            activeTimers.delete(id);
            try {
                if (dom.window && dom.window.document) {
                    cb(Date.now());
                }
            } catch (e) { }
        }, 16);
        activeTimers.add(id);
        return id;
    };
    dom.window.cancelAnimationFrame = (id) => {
        clearTimeout(id);
        activeTimers.delete(id);
    };
    return dom.window;
}

test('roue_de_la_chance.html - presets, number generator & personal list', async (t) => {
    let window;

    t.beforeEach(() => {
        window = setupDOM();
    });

    t.afterEach(() => {
        for (const id of activeTimers) {
            clearTimeout(id);
        }
        activeTimers.clear();
        if (window) {
            window.close();
        }
    });

    await t.test('production version does not contain alpha badge and links to teacher space', () => {
        const badge = window.document.querySelector('.badge-alpha');
        assert.strictEqual(badge, null, 'Alpha badge should be removed in production');
        const backBtn = window.document.querySelector('.header-back-btn');
        assert.ok(backBtn, 'Back button should exist');
        assert.strictEqual(backBtn.getAttribute('href'), '../../index.html#teachers', 'Back button should link to teacher space');
    });

    await t.test('oui_non preset contains Oui and Non and button loads them', () => {
        const scriptMatch = htmlContent.match(/oui_non:\s*\[([\s\S]*?)\]/);
        assert.ok(scriptMatch, 'Should find oui_non in script');
        const ouiNon = eval(`[${scriptMatch[1]}]`);

        assert.deepStrictEqual(ouiNon, ['Oui', 'Non'], 'Should contain exactly Oui and Non');

        const btn = window.document.querySelector('[data-preset="oui_non"]');
        assert.ok(btn, 'Preset button for oui_non should exist');
        btn.click();
        const choicesInput = window.document.getElementById('choicesInput');
        assert.strictEqual(choicesInput.value, 'Oui\nNon', 'choicesInput should be set to Oui and Non');
    });

    await t.test('alphabet preset contains 26 letters from A to Z and button loads them', () => {
        const scriptMatch = htmlContent.match(/alphabet:\s*\[([\s\S]*?)\]/);
        assert.ok(scriptMatch, 'Should find alphabet in script');
        const alphabet = eval(`[${scriptMatch[1]}]`);

        assert.strictEqual(alphabet.length, 26, 'Should contain 26 letters');
        assert.strictEqual(alphabet[0], 'A', 'First letter should be A');
        assert.strictEqual(alphabet[25], 'Z', 'Last letter should be Z');

        const btn = window.document.querySelector('[data-preset="alphabet"]');
        assert.ok(btn, 'Preset button for alphabet should exist');
        btn.click();
        const choicesInput = window.document.getElementById('choicesInput');
        assert.strictEqual(choicesInput.value, alphabet.join('\n'), 'choicesInput should be set to full alphabet');
    });

    await t.test('setup-card has widened max-width for single-line display on large screens', () => {
        const cardCssMatch = htmlContent.match(/\.setup-card\s*\{([^}]+)\}/);
        assert.ok(cardCssMatch, 'Should find .setup-card CSS rule');
        const cssContent = cardCssMatch[1];
        const maxWidthMatch = cssContent.match(/max-width:\s*(\d+)px/);
        assert.ok(maxWidthMatch, 'Should find max-width in .setup-card rule');
        const maxWidth = parseInt(maxWidthMatch[1], 10);
        assert.ok(maxWidth >= 860, `max-width (${maxWidth}px) should be at least 860px to fit all presets on one line`);
    });

    await t.test('custom number generator creates 1 to N choices', () => {
        const input = window.document.getElementById('presetMaxNumberInput');
        const btn = window.document.getElementById('presetNumbersBtn');
        const applyBtn = window.document.getElementById('applyNumbersBtn');
        const choicesInput = window.document.getElementById('choicesInput');

        assert.ok(input, 'presetMaxNumberInput element should exist');
        assert.ok(btn, 'presetNumbersBtn element should exist');
        assert.ok(applyBtn, 'applyNumbersBtn element should exist');

        // Test default 1 to 10
        btn.click();
        let items = choicesInput.value.trim().split('\n');
        assert.strictEqual(items.length, 10, 'Default should generate 10 items');
        assert.strictEqual(items[0], '1');
        assert.strictEqual(items[9], '10');

        // Test 1 to 50
        input.value = '50';
        applyBtn.click();
        items = choicesInput.value.trim().split('\n');
        assert.strictEqual(items.length, 50, 'Should generate 50 items when max is 50');
        assert.strictEqual(items[0], '1');
        assert.strictEqual(items[49], '50');

        // Test Enter key on input
        input.value = '25';
        const enterEvent = new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
        input.dispatchEvent(enterEvent);
        items = choicesInput.value.trim().split('\n');
        assert.strictEqual(items.length, 25, 'Should generate 25 items on Enter');
        assert.strictEqual(items[24], '25');
    });

    await t.test('personal custom list can be saved and loaded', () => {
        const saveBtn = window.document.getElementById('saveCustomListBtn');
        const loadBtn = window.document.getElementById('presetCustomBtn');
        const choicesInput = window.document.getElementById('choicesInput');

        assert.ok(saveBtn, 'saveCustomListBtn should exist');
        assert.ok(loadBtn, 'presetCustomBtn should exist');

        // Input custom list
        const myStudents = ['Emma', 'Lucas', 'Noah', 'Léa', 'Gabriel'];
        choicesInput.value = myStudents.join('\n');

        // Save
        saveBtn.click();

        // Check localStorage
        const stored = window.localStorage.getItem('ednum_roue_custom_list');
        assert.ok(stored, 'Personal list should be saved in localStorage');
        const parsed = JSON.parse(stored);
        assert.deepStrictEqual(parsed, myStudents, 'Saved list should match input items');
        assert.ok(loadBtn.classList.contains('has-saved-list'), 'Preset button should have has-saved-list class');

        // Overwrite choicesInput with something else
        choicesInput.value = 'Different 1\nDifferent 2';

        // Load custom list
        loadBtn.click();
        assert.strictEqual(choicesInput.value, myStudents.join('\n'), 'choicesInput should be restored with personal list');
    });

    await t.test('file import controls and SheetJS + RosterImport scripts exist in setup view', () => {
        assert.ok(htmlContent.includes('vendor/xlsx.full.min.js'), 'xlsx.full.min.js must be loaded for ENT Excel import');
        assert.ok(htmlContent.includes('roster-import.js'), 'roster-import.js must be loaded');
        const importBtn = window.document.getElementById('importRosterBtn');
        const fileInput = window.document.getElementById('rosterFileInput');
        assert.ok(importBtn, 'importRosterBtn must exist');
        assert.ok(fileInput, 'rosterFileInput must exist');
    });

    await t.test('DOM elements and accessibility attributes exist', () => {
        const canvas = window.document.getElementById('wheelCanvas');
        assert.ok(canvas, '#wheelCanvas should exist');
        assert.strictEqual(canvas.getAttribute('role'), 'img', 'Canvas should have role="img"');
        assert.ok(canvas.getAttribute('aria-label'), 'Canvas should have descriptive aria-label');

        const liveAnnounce = window.document.getElementById('wheelLiveAnnounce');
        assert.ok(liveAnnounce, '#wheelLiveAnnounce element should exist');
        assert.strictEqual(liveAnnounce.getAttribute('aria-live'), 'polite', 'Live announce must have aria-live="polite"');
    });

    await t.test('Suppression d\'un gagnant doublon ne retire qu\'un seul exemplaire du tableau', () => {
        const engine = window.RoueEngine;
        assert.ok(engine, 'RoueEngine should be exposed');

        // Setup with 2 tickets for Lucas, 1 for Emma
        engine.state.originalItems = ['Lucas', 'Lucas', 'Emma'];
        engine.state.activeItems = ['Lucas', 'Lucas', 'Emma'];
        engine.state.autoRemove = true;

        // Trigger winner Lucas
        engine.onWheelWinner('Lucas');

        // Only ONE Lucas should be removed, leaving 1 Lucas and 1 Emma
        assert.strictEqual(engine.state.activeItems.length, 2, 'Should remain 2 items in activeItems');
        assert.strictEqual(engine.state.activeItems.filter(x => x === 'Lucas').length, 1, 'Exactly one Lucas should remain');
        assert.strictEqual(engine.state.activeItems.filter(x => x === 'Emma').length, 1, 'Emma should still be present');

        // Live announce should announce the winner
        const liveAnnounce = window.document.getElementById('wheelLiveAnnounce');
        assert.ok(liveAnnounce.textContent.includes('Lucas'), 'Screen reader should announce the winner');
    });

    await t.test('Clôture complète d\'un tour sans remise conserve l\'historique et la liste originale lors du rechargement', () => {
        const engine = window.RoueEngine;
        engine.state.originalItems = ['Choix A', 'Choix B', 'Choix C'];
        engine.state.activeItems = []; // All drawn
        engine.state.history = ['Choix C', 'Choix B', 'Choix A'];
        engine.saveState();

        // Simulate reload by calling loadState
        engine.state.originalItems = [];
        engine.state.activeItems = [];
        engine.loadState();

        assert.strictEqual(engine.state.activeItems.length, 0, 'activeItems should remain 0');
        assert.deepStrictEqual(Array.from(engine.state.originalItems), ['Choix A', 'Choix B', 'Choix C'], 'originalItems must NOT revert to presets');
        assert.strictEqual(engine.state.history.length, 3, 'History must be preserved');
    });

    await t.test('Verrouillage pendant la rotation : resetWheel est ignoré pendant que isSpinning est actif', () => {
        const engine = window.RoueEngine;
        engine.state.activeItems = ['A', 'B', 'C', 'D'];
        engine.state.originalItems = ['A', 'B', 'C', 'D'];

        // Trigger spin
        engine.spinWheel();
        assert.strictEqual(engine.isSpinning(), true, 'Wheel should be spinning');

        // Modify activeItems and try resetting while spinning
        engine.state.activeItems = ['X', 'Y'];
        engine.resetWheel();

        // resetWheel should be ignored during spin
        assert.deepStrictEqual(Array.from(engine.state.activeItems), ['X', 'Y'], 'activeItems should not be reset during active spin');
    });

    await t.test('Confetti et annonce du gagnant se déclenchent sans erreur', () => {
        const engine = window.RoueEngine;
        let confettiCalled = false;
        window.launchConfetti = () => {
            confettiCalled = true;
        };

        engine.state.activeItems = ['Gagnant 1', 'Gagnant 2'];
        engine.onWheelWinner('Gagnant 1');

        assert.strictEqual(confettiCalled, true, 'launchConfetti should be called on winner');
        assert.strictEqual(engine.state.history[0], 'Gagnant 1', 'History should record the winner');
    });

    await t.test('Garde clientWidth < 20 empêche IndexSizeError et modalSpinAgainBtn réinitialise si activeItems est vide', () => {
        const engine = window.RoueEngine;
        Object.defineProperty(window.document.querySelector('.wheel-stage'), 'clientWidth', { value: 0, configurable: true });
        assert.doesNotThrow(() => engine.renderWheel(), 'renderWheel must safely bail when container width is < 20px');

        engine.state.originalItems = ['A', 'B'];
        engine.state.activeItems = ['A'];
        engine.state.autoRemove = true;
        engine.onWheelWinner('A');

        assert.strictEqual(engine.state.activeItems.length, 0);
        const spinAgainBtn = window.document.getElementById('modalSpinAgainBtn');
        assert.match(spinAgainBtn.textContent, /réinitialiser/i);
        spinAgainBtn.click();
        assert.deepStrictEqual(Array.from(engine.state.activeItems), ['A', 'B'], 'Clicking reset button on empty activeItems should restore all choices');
    });
});
