/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

function setupCoffreFortDOM(options = {}) {
    const { url = 'http://localhost/alpha/webapps/coffre_fort.html', withI18n = false } = options;
    const htmlPath = path.resolve(__dirname, '../../../alpha/webapps/coffre_fort.html');
    let html = fs.readFileSync(htmlPath, 'utf8');
    if (withI18n) {
        const i18nSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n.js'), 'utf8');
        const deSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n/de.js'), 'utf8');
        html = html
            .replace('<script src="../../assets/js/i18n.js"></script>', () => `<script>${i18nSrc}</script>`)
            .replace('<script src="../../assets/js/i18n/de.js"></script>', () => `<script>${deSrc}</script>`);
    }
    const calls = { success: [], mistake: [], fire: 0, toasts: [] };
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url,
        beforeParse(window) {
            window.playSound = () => {};
            window.launchConfetti = () => {};
            window.launchFire = () => { calls.fire++; };
            window.showToast = (msg, type) => { calls.toasts.push({ msg, type }); };
            window.matchMedia = () => ({ matches: true, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
            window.ScoreManager = {
                MODE_LABELS: {},
                isAdaptivePopupOpen: false,
                init() {},
                addSuccess(mode, diff, mistakes) {
                    calls.success.push({ mode, diff, mistakes });
                    return false;
                },
                addMistake(mode, diff) {
                    calls.mistake.push({ mode, diff });
                }
            };
        }
    });
    return { window: dom.window, calls };
}

test('coffre_fort.html - Sorting & Scenario Engine', async (t) => {
    let window;
    let calls;

    t.beforeEach(() => {
        ({ window, calls } = setupCoffreFortDOM());
    });

    t.afterEach(() => {
        if (window) {
            if (typeof window.__onResetApp === 'function') {
                window.__onResetApp();
            }
            window.close();
        }
    });

    await t.test('1. Core DOM structure, tabs, safes and restart button exist', () => {
        const doc = window.document;
        assert.ok(doc.getElementById('tab-sort'), '#tab-sort must exist');
        assert.ok(doc.getElementById('tab-scenarios'), '#tab-scenarios must exist');
        assert.ok(doc.getElementById('safe-private'), '#safe-private must exist');
        assert.ok(doc.getElementById('safe-public'), '#safe-public must exist');
        assert.ok(doc.getElementById('items-deck'), '#items-deck must exist');
        assert.ok(doc.getElementById('sort-restart-btn'), '#sort-restart-btn must exist');
        assert.ok(doc.querySelectorAll('#items-deck .data-card').length >= 4, 'Initial deck should have cards');
    });

    await t.test('2. Wrong safe logs mistake; sorting all cards into right safes triggers completion', async () => {
        const doc = window.document;
        const firstCard = doc.querySelector('#items-deck .data-card');
        assert.ok(firstCard, 'First data card should exist');
        const wrongSafe = firstCard.dataset.type === 'private'
            ? doc.getElementById('safe-public')
            : doc.getElementById('safe-private');

        firstCard.click();
        wrongSafe.click();
        assert.strictEqual(calls.mistake.length, 1, 'Wrong safe click must record 1 mistake');
        assert.strictEqual(doc.getElementById('sort-streak').textContent, '0');
        await new Promise(r => setTimeout(r, 450));

        const cards = Array.from(doc.querySelectorAll('#items-deck .data-card'));
        for (const card of cards) {
            const targetSafe = doc.getElementById(card.dataset.type === 'private' ? 'safe-private' : 'safe-public');
            card.click();
            targetSafe.click();
        }

        assert.strictEqual(doc.querySelectorAll('#items-deck .data-card').length, 0, 'Deck should be empty after sorting all cards');
        assert.strictEqual(calls.success.length, 1, 'ScoreManager.addSuccess must be called once per round');
        assert.strictEqual(calls.success[0].mistakes, 1, 'Should report 1 mistake for round');
        assert.ok(calls.fire >= 1, 'launchFire should trigger upon completing all cards');
    });

    await t.test('3. Switching to Scenarios renders prompt, options and validates answer', () => {
        const doc = window.document;
        doc.getElementById('tab-scenarios').click();
        assert.ok(doc.getElementById('mode-scenarios').classList.contains('active'));
        const prompt = doc.getElementById('sc-prompt').textContent;
        assert.ok(prompt.length > 5, 'Scenario prompt must be populated');

        const optionBtns = Array.from(doc.querySelectorAll('#sc-options button'));
        assert.ok(optionBtns.length >= 2, 'Scenario must present at least 2 option buttons');
        optionBtns[0].click();
        assert.strictEqual(doc.getElementById('sc-feedback').style.display, 'block', 'Feedback panel should become visible');
    });

    await t.test('4. App reset via window.__onResetApp resets scores and deck', () => {
        const doc = window.document;
        const card = doc.querySelector('#items-deck .data-card');
        const targetSafe = doc.getElementById(card.dataset.type === 'private' ? 'safe-private' : 'safe-public');
        card.click();
        targetSafe.click();
        assert.strictEqual(doc.getElementById('sort-correct').textContent, '1');

        window.__onResetApp();
        assert.strictEqual(doc.getElementById('sort-correct').textContent, '0');
        assert.strictEqual(doc.getElementById('sort-streak').textContent, '0');
        assert.ok(doc.querySelectorAll('#items-deck .data-card').length >= 4, 'Deck should be rebuilt on reset');
    });

    await t.test('5. German localization (?lang=de) translates title, tabs, safes, deck cards, scenarios and feedback with zero Eszett or raw keys', () => {
        const deSetup = setupCoffreFortDOM({
            url: 'http://localhost/alpha/webapps/coffre_fort.html?lang=de',
            withI18n: true
        });
        const deWin = deSetup.window;
        const deDoc = deWin.document;

        try {
            assert.strictEqual(deDoc.documentElement.lang, 'de-CH');
            assert.strictEqual(deDoc.title, '🔒 Digitaler Datentresor');
            assert.strictEqual(deDoc.querySelector('meta[property="og:title"]').getAttribute('content'), 'Digitaler Datentresor');
            assert.strictEqual(deDoc.querySelector('.skip-link').textContent.trim(), 'Zum Hauptinhalt springen');
            assert.strictEqual(deDoc.querySelector('h1 [data-i18n="coffre_fort.title"]').textContent.trim(), 'Digitaler Datentresor');
            assert.strictEqual(deDoc.getElementById('tab-sort').textContent.trim(), 'Sortiermodus');
            assert.strictEqual(deDoc.getElementById('tab-scenarios').textContent.trim(), 'Szenarien');
            assert.strictEqual(deDoc.querySelector('#safe-private .safe-title').textContent.trim(), '🔒 Privater Tresor');
            assert.strictEqual(deDoc.querySelector('#safe-private .safe-desc').textContent.trim(), 'Streng geheim halten');
            assert.strictEqual(deDoc.querySelector('#safe-public .safe-title').textContent.trim(), '🌍 Öffentliche Pinnwand');
            assert.strictEqual(deDoc.querySelector('#safe-public .safe-desc').textContent.trim(), 'Ohne Gefahr teilbar');
            assert.strictEqual(deWin.ScoreManager.MODE_LABELS.sort, 'Sortiermodus');
            assert.strictEqual(deWin.ScoreManager.MODE_LABELS.scenarios, 'Szenarien');

            // Verify deck cards in both easy and hard difficulties
            for (const diffBtnId of ['diff-easy', 'diff-hard']) {
                deDoc.getElementById(diffBtnId).click();
                const deckCards = Array.from(deDoc.querySelectorAll('#items-deck .data-card'));
                assert.ok(deckCards.length >= 4, `Deck should contain cards for ${diffBtnId}`);
                for (const card of deckCards) {
                    const label = card.textContent.trim();
                    const desc = card.dataset.desc || '';
                    assert.ok(label.length > 2, 'Card label must be non-empty');
                    assert.ok(desc.length > 5, 'Card description must be non-empty');
                    assert.strictEqual(label.includes('coffre_fort.'), false, `Raw key leaked in card label: ${label}`);
                    assert.strictEqual(desc.includes('coffre_fort.'), false, `Raw key leaked in card desc: ${desc}`);
                    assert.strictEqual(label.includes('\u00df'), false, `Eszett found in card label: ${label}`);
                    assert.strictEqual(desc.includes('\u00df'), false, `Eszett found in card desc: ${desc}`);
                }
            }

            // Sort one card and check German toast
            const sampleCard = deDoc.querySelector('#items-deck .data-card');
            const rightSafe = deDoc.getElementById(sampleCard.dataset.type === 'private' ? 'safe-private' : 'safe-public');
            sampleCard.click();
            rightSafe.click();
            assert.ok(deSetup.calls.toasts.length >= 1, 'Sorting a card should emit a toast');
            for (const toast of deSetup.calls.toasts) {
                assert.strictEqual(toast.msg.includes('coffre_fort.'), false, `Raw key leaked in toast: ${toast.msg}`);
                assert.strictEqual(toast.msg.includes('\u00df'), false, `Eszett found in toast: ${toast.msg}`);
            }

            // Switch to Scenarios and verify all 3 difficulties + full round completion
            deDoc.getElementById('tab-scenarios').click();
            for (const scDiffId of ['sc-diff-easy', 'sc-diff-medium', 'sc-diff-hard']) {
                deDoc.getElementById(scDiffId).click();
                const progressText = deDoc.getElementById('sc-progress').textContent.trim();
                assert.ok(progressText.startsWith('Frage 1/'), `Unexpected progress label: ${progressText}`);

                const promptText = deDoc.getElementById('sc-prompt').textContent.trim();
                assert.ok(promptText.startsWith('Situation:'), `Prompt should start with Situation: (${promptText})`);
                assert.strictEqual(promptText.includes('coffre_fort.'), false);
                assert.strictEqual(promptText.includes('\u00df'), false);

                const opts = Array.from(deDoc.querySelectorAll('#sc-options button'));
                assert.strictEqual(opts.length, 3);
                for (const optBtn of opts) {
                    assert.strictEqual(optBtn.textContent.includes('coffre_fort.'), false);
                    assert.strictEqual(optBtn.textContent.includes('\u00df'), false);
                }

                opts[0].click();
                const fbTitle = deDoc.getElementById('sc-fb-title').textContent.trim();
                assert.ok(fbTitle === '✓ Richtig!' || fbTitle === '✗ Falsch…', `Unexpected feedback title: ${fbTitle}`);
                const fbExp = deDoc.getElementById('sc-fb-exp').textContent.trim();
                assert.ok(fbExp.length > 5);
                assert.strictEqual(fbExp.includes('coffre_fort.'), false);
                assert.strictEqual(fbExp.includes('\u00df'), false);
            }

            // Complete remaining questions on sc-diff-hard to verify German end screen
            while (deDoc.getElementById('sc-actions').style.display !== 'none') {
                deDoc.getElementById('sc-next-btn').click();
                const nextOpts = deDoc.querySelectorAll('#sc-options button');
                if (nextOpts.length > 0) {
                    nextOpts[0].click();
                }
            }
            assert.strictEqual(deDoc.getElementById('sc-progress').textContent.trim(), 'Ergebnisse');
            assert.strictEqual(deDoc.getElementById('sc-theme').textContent.trim(), '🏆 Auswertung');
            assert.ok(deDoc.getElementById('sc-prompt').textContent.includes('Szenario beendet!'));
            assert.strictEqual(deDoc.getElementById('sc-restart-btn').textContent.trim(), 'Szenario neu starten');

            // Global check on rendered visible DOM text (excluding inline <script>/<style> source)
            const bodyClone = deDoc.body.cloneNode(true);
            bodyClone.querySelectorAll('script, style').forEach((node) => {
                node.remove();
            });
            const fullText = bodyClone.textContent;
            assert.strictEqual(fullText.includes('coffre_fort.'), false, 'No raw coffre_fort.* key in rendered DOM');
            assert.strictEqual(fullText.includes('\u00df'), false, 'No Eszett anywhere in rendered German DOM');

            // Live language switch without reload updates both static DOM and dynamic state
            deWin.I18N.setLocale('fr', false);
            assert.strictEqual(deDoc.title, '🔒 Coffre-fort numérique');
            assert.ok(deDoc.getElementById('sc-prompt').textContent.includes('Scénario terminé !'));
            deWin.I18N.setLocale('de', false);
            assert.strictEqual(deDoc.title, '🔒 Digitaler Datentresor');
            assert.ok(deDoc.getElementById('sc-prompt').textContent.includes('Szenario beendet!'));
        } finally {
            if (typeof deWin.__onResetApp === 'function') {
                deWin.__onResetApp();
            }
            deWin.close();
        }
    });
});
