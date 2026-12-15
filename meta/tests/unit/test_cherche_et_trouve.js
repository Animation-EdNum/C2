/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const rootDir = path.resolve(__dirname, '../../..');
const htmlPath = path.join(rootDir, 'alpha/webapps/cherche_et_trouve.html');
const itemsJsPath = path.join(rootDir, 'alpha/assets/js/cherche_et_trouve_items.js');
const engineJsPath = path.join(rootDir, 'alpha/assets/js/cherche_et_trouve.js');
const i18nJsPath = path.join(rootDir, 'assets/js/i18n.js');
const deJsPath = path.join(rootDir, 'assets/js/i18n/de.js');
const scoresJsPath = path.join(rootDir, 'assets/js/scores.js');

const rawHtml = fs.readFileSync(htmlPath, 'utf8');
const itemsSrc = fs.readFileSync(itemsJsPath, 'utf8');
const engineSrc = fs.readFileSync(engineJsPath, 'utf8');
const i18nSrc = fs.readFileSync(i18nJsPath, 'utf8');
const deSrc = fs.readFileSync(deJsPath, 'utf8');
const scoresSrc = fs.readFileSync(scoresJsPath, 'utf8');

function setupDom({ url = 'http://localhost/alpha/webapps/cherche_et_trouve.html', reducedMotion = true, fakeTimers = false } = {}) {
    const cleanHtml = rawHtml.replace(/<script\b[\s\S]*?<\/script>/gi, '');
    const dom = new JSDOM(cleanHtml, {
        runScripts: 'dangerously',
        url: url
    });
    const win = dom.window;

    let clock = null;
    if (fakeTimers) {
        let now = 0;
        let nextId = 1;
        const tasks = new Map();
        win.setTimeout = (fn, delay = 0) => {
            const id = nextId++;
            tasks.set(id, { fn, runAt: now + Math.max(0, Number(delay) || 0), interval: null });
            return id;
        };
        win.clearTimeout = (id) => {
            tasks.delete(id);
        };
        win.setInterval = (fn, delay = 0) => {
            const id = nextId++;
            const step = Math.max(1, Number(delay) || 1);
            tasks.set(id, { fn, runAt: now + step, interval: step });
            return id;
        };
        win.clearInterval = (id) => {
            tasks.delete(id);
        };
        clock = {
            tick(ms) {
                const target = now + ms;
                while (true) {
                    let nextTask = null;
                    let nextTaskId = null;
                    for (const [id, task] of tasks.entries()) {
                        if (task.runAt <= target && (!nextTask || task.runAt < nextTask.runAt)) {
                            nextTask = task;
                            nextTaskId = id;
                        }
                    }
                    if (!nextTask) {
                        break;
                    }
                    now = nextTask.runAt;
                    if (nextTask.interval !== null) {
                        nextTask.runAt = now + nextTask.interval;
                    } else {
                        tasks.delete(nextTaskId);
                    }
                    nextTask.fn();
                }
                now = target;
            }
        };
        win.__clock = clock;
    }

    win.matchMedia = (query) => ({
        matches: reducedMotion && query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {}
    });
    win.playSound = () => {};
    win.launchConfetti = () => {};
    win.handleStreakCelebration = () => {};
    win.fa = { createIcons: () => {} };

    win.eval(i18nSrc);
    win.eval(deSrc);
    win.eval(scoresSrc);
    win.eval(itemsSrc);
    win.eval(engineSrc);
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));

    return win;
}

test('cherche_et_trouve - items bank, both game modes, typography, timer and i18n', async (t) => {
    await t.test('1. 84-item bank integrity: unique IDs, tiers, SVG builder, distractors, and zero Eszett', () => {
        const win = setupDom();
        const items = win.CHERCHE_TROUVE_ITEMS;
        assert.strictEqual(items.length, 84, 'Bank must contain exactly 84 items');
        assert.strictEqual(itemsSrc.includes('\u00df'), false, 'Items bank must never contain Eszett (ß)');
        assert.strictEqual(engineSrc.includes('.innerHTML'), false, 'Engine must not use innerHTML');
        assert.strictEqual(itemsSrc.includes('.innerHTML'), false, 'Items module must not use innerHTML');

        const tierCounts = { 1: 0, 2: 0, 3: 0 };
        const ids = new Set();
        const frWords = new Set();
        const deWords = new Set();

        for (const item of items) {
            assert.ok(item.id && !ids.has(item.id), `Duplicate or missing id: ${item.id}`);
            ids.add(item.id);
            assert.ok(item.tier === 1 || item.tier === 2 || item.tier === 3, `Invalid tier on ${item.id}`);
            tierCounts[item.tier]++;

            assert.ok(typeof item.fr === 'string' && item.fr.trim().length > 0, `Missing fr on ${item.id}`);
            assert.ok(typeof item.de === 'string' && item.de.trim().length > 0, `Missing de on ${item.id}`);
            assert.strictEqual(frWords.has(item.fr), false, `Duplicate fr word: ${item.fr}`);
            assert.strictEqual(deWords.has(item.de), false, `Duplicate de word: ${item.de}`);
            frWords.add(item.fr);
            deWords.add(item.de);

            assert.strictEqual(Array.isArray(item.distractorsFr) && item.distractorsFr.length, 3, `${item.id} needs 3 distractorsFr`);
            assert.strictEqual(Array.isArray(item.distractorsDe) && item.distractorsDe.length, 3, `${item.id} needs 3 distractorsDe`);
            assert.strictEqual(new Set([item.fr, ...item.distractorsFr]).size, 4, `${item.id} FR target+distractors must be unique`);
            assert.strictEqual(new Set([item.de, ...item.distractorsDe]).size, 4, `${item.id} DE target+distractors must be unique`);

            const svg = win.buildChercheTrouveSvg(win.document, item.shapes);
            assert.strictEqual(svg.tagName.toLowerCase(), 'svg');
            const primitivesCount = svg.querySelectorAll('rect, circle, ellipse, path, polygon, line').length;
            assert.ok(primitivesCount >= 2, `${item.id} SVG should have multiple primitives`);
        }

        const svgA = win.buildChercheTrouveSvg(win.document, items.find((i) => i.id === 'ballon').shapes);
        const svgB = win.buildChercheTrouveSvg(win.document, items.find((i) => i.id === 'ballon').shapes);
        assert.notStrictEqual(
            svgA.querySelector('clipPath').getAttribute('id'),
            svgB.querySelector('clipPath').getAttribute('id'),
            'Repeated clipPath SVGs must receive distinct IDs'
        );

        assert.strictEqual(tierCounts[1], 30, 'Tier 1 must stay 30 items');
        assert.strictEqual(tierCounts[2], 28, 'Tier 2 must stay 28 items');
        assert.strictEqual(tierCounts[3], 26, 'Tier 3 must stay 26 items');
        win.close();
    });

    await t.test('2. Mode 1 (find_image): 15/30/50 boards, 3 active pills, error cooldown, matching clicks and victory', () => {
        const win = setupDom({ reducedMotion: true, fakeTimers: true });
        const doc = win.document;

        assert.strictEqual(doc.querySelectorAll('#chercher-grid .board-tile').length, 15);
        const pills = [0, 1, 2].map((i) => doc.getElementById(`word-pill-${i}`).getAttribute('data-item-id'));
        assert.strictEqual(pills.every(Boolean), true, '3 active target pills must be populated');

        // Wrong click (first tile NOT in active targets) triggers 3s anti-spam cooldown
        const tiles = Array.from(doc.querySelectorAll('#chercher-grid .board-tile'));
        const wrongTile = tiles.find((el) => !pills.includes(el.getAttribute('data-item-id')));
        assert.ok(wrongTile, 'Should find a non-target tile');
        wrongTile.click();
        assert.strictEqual(win.ChercheTrouveEngine.getState().roundMistakes, 1);
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, true);
        assert.strictEqual(win.ChercheTrouveEngine.getState().cooldownSecondsLeft, 3);
        assert.strictEqual(doc.getElementById('cooldown-banner').hidden, false);
        assert.strictEqual(doc.getElementById('cooldown-banner-text').textContent, '⏳ Attends 3 s…');
        assert.strictEqual(doc.getElementById('game-stage').classList.contains('is-cooldown'), true);

        // Clicking a valid target tile during cooldown must be blocked
        const firstTargetTile = doc.querySelector(`#chercher-grid .board-tile[data-item-id="${pills[0]}"]`);
        firstTargetTile.click();
        assert.strictEqual(win.ChercheTrouveEngine.getState().foundCount, 0, 'Target click during cooldown must be ignored');

        // Countdown ticks down 3 -> 2 -> 1 -> unlocked
        win.__clock.tick(1000);
        assert.strictEqual(doc.getElementById('cooldown-banner-text').textContent, '⏳ Attends 2 s…');
        win.__clock.tick(1000);
        assert.strictEqual(doc.getElementById('cooldown-banner-text').textContent, '⏳ Attends 1 s…');
        win.__clock.tick(1000);
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, false);
        assert.strictEqual(doc.getElementById('cooldown-banner').hidden, true);
        assert.strictEqual(doc.getElementById('game-stage').classList.contains('is-cooldown'), false);

        // Complete the entire 15-tile board by always clicking active target 0
        for (let step = 0; step < 15; step++) {
            const state = win.ChercheTrouveEngine.getState();
            const targetId = state.activeTargetIds.find(Boolean);
            assert.ok(targetId, `Expected an active target at step ${step}`);
            const targetTile = doc.querySelector(`#chercher-grid .board-tile[data-item-id="${targetId}"]`);
            assert.ok(targetTile, `Tile for ${targetId} should exist`);
            targetTile.click();
            assert.strictEqual(targetTile.disabled, true);
            assert.strictEqual(targetTile.classList.contains('is-found'), true);
        }

        const endState = win.ChercheTrouveEngine.getState();
        assert.strictEqual(endState.foundCount, 15);
        assert.strictEqual(endState.roundComplete, true);
        assert.strictEqual(doc.getElementById('victory-panel').classList.contains('active'), true);
        assert.strictEqual(doc.getElementById('victory-time').style.display, 'inline-flex');
        assert.ok(doc.getElementById('victory-time-text').textContent.includes('Temps réalisé :'));
        assert.strictEqual(doc.getElementById('victory-best-time').style.display, 'inline-flex');
        assert.ok(win.localStorage.getItem('c2_cherche_trouve_best_times'), 'Personal best time should be persisted');

        // Hiding timer also hides victory time & record chips dynamically
        doc.getElementById('timer-toggle-btn').click();
        assert.strictEqual(doc.getElementById('victory-time').style.display, 'none');
        assert.strictEqual(doc.getElementById('victory-best-time').style.display, 'none');
        doc.getElementById('timer-toggle-btn').click();

        // Next difficulty button advances directly from easy (15) to medium (30)
        const nextBtn = doc.getElementById('victory-next-diff-btn');
        assert.strictEqual(nextBtn.style.display, 'inline-flex');
        nextBtn.click();
        assert.strictEqual(doc.querySelectorAll('#chercher-grid .board-tile').length, 30);

        // Switch difficulty to hard (50)
        doc.getElementById('diff-hard').click();
        assert.strictEqual(doc.querySelectorAll('#chercher-grid .board-tile').length, 50);
        win.close();
    });

    await t.test('3. Mode 2 (find_word): 1 image -> 3 unique words, keyboard shortcuts 1/2/3 and error cooldown', () => {
        const win = setupDom({ reducedMotion: true, fakeTimers: true });
        const doc = win.document;

        doc.getElementById('tab-find-word').click();
        const st = win.ChercheTrouveEngine.getState();
        assert.strictEqual(st.mode, 'find_word');
        assert.strictEqual(st.totalCount, 10);

        const choices = st.reverseChoices;
        assert.strictEqual(choices.length, 3);
        assert.strictEqual(new Set(choices.map((c) => c.label)).size, 3, 'All 3 choices must be distinct');
        assert.strictEqual(choices.filter((c) => c.isCorrect).length, 1, 'Exactly 1 choice must be correct');

        // Click a wrong option first -> triggers 3s cooldown
        const wrongIdx = choices.findIndex((c) => !c.isCorrect);
        doc.getElementById(`choice-btn-${wrongIdx}`).click();
        assert.strictEqual(doc.getElementById(`choice-btn-${wrongIdx}`).classList.contains('is-wrong'), true);
        assert.strictEqual(win.ChercheTrouveEngine.getState().roundMistakes, 1);
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, true);

        // Keyboard shortcut for the correct option must be blocked during cooldown
        const rightIdx = choices.findIndex((c) => c.isCorrect);
        doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: String(rightIdx + 1) }));
        assert.strictEqual(win.ChercheTrouveEngine.getState().foundCount, 0, 'Shortcut must be ignored during cooldown');

        // After 3s cooldown expires, shortcut works and wrong choice stays disabled
        win.__clock.tick(3000);
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, false);
        assert.strictEqual(doc.getElementById(`choice-btn-${wrongIdx}`).disabled, true);
        doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: String(rightIdx + 1) }));
        assert.strictEqual(doc.getElementById(`choice-btn-${rightIdx}`).classList.contains('is-correct'), true);
        assert.strictEqual(win.ChercheTrouveEngine.getState().foundCount, 1);

        // Starting a new round cancels an active cooldown immediately
        win.__clock.tick(100);
        const st2 = win.ChercheTrouveEngine.getState();
        const wrongIdx2 = st2.reverseChoices.findIndex((c) => !c.isCorrect);
        doc.getElementById(`choice-btn-${wrongIdx2}`).click();
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, true);
        doc.getElementById('new-round-btn').click();
        assert.strictEqual(win.ChercheTrouveEngine.getState().errorCooldownActive, false);
        assert.strictEqual(doc.getElementById('cooldown-banner').hidden, true);
        win.close();
    });

    await t.test('4. Typography switcher & 1-click timer hide/show persistence', () => {
        const win = setupDom();
        const doc = win.document;
        const stage = doc.getElementById('game-stage');

        doc.getElementById('typo-upper').click();
        assert.strictEqual(stage.classList.contains('typo-upper'), true);
        assert.strictEqual(win.localStorage.getItem('c2_cherche_trouve_typo'), 'upper');

        doc.getElementById('typo-dys').click();
        assert.strictEqual(stage.classList.contains('typo-dys'), true);
        assert.strictEqual(win.localStorage.getItem('c2_cherche_trouve_typo'), 'dys');

        const timerBtn = doc.getElementById('timer-toggle-btn');
        assert.strictEqual(timerBtn.getAttribute('aria-pressed'), 'true');
        timerBtn.click();
        assert.strictEqual(timerBtn.getAttribute('aria-pressed'), 'false');
        assert.strictEqual(win.localStorage.getItem('c2_cherche_trouve_timer'), '0');
        assert.strictEqual(doc.getElementById('hud-timer').textContent, 'Masqué');
        win.close();
    });

    await t.test('5. German (de-CH) localization preserves noun capitalization, cooldown label, and reset hook restores defaults', () => {
        const win = setupDom({ url: 'http://localhost/alpha/webapps/cherche_et_trouve.html?lang=de', fakeTimers: true });
        const doc = win.document;

        assert.strictEqual(doc.querySelector('h1 span[data-i18n="cherche_et_trouve.title"]').textContent, 'Such und find');
        const pillText = doc.getElementById('word-pill-0').textContent.trim();
        assert.ok(/^[A-ZÄÖÜ]/.test(pillText), `German noun in Script mode should start uppercase, got "${pillText}"`);

        // Trigger cooldown in German and verify de-CH countdown label
        const activeIds = win.ChercheTrouveEngine.getState().activeTargetIds;
        const wrongTile = Array.from(doc.querySelectorAll('#chercher-grid .board-tile'))
            .find((el) => !activeIds.includes(el.getAttribute('data-item-id')));
        wrongTile.click();
        assert.strictEqual(doc.getElementById('cooldown-banner-text').textContent, '⏳ Warte 3 s…');

        doc.getElementById('tab-find-word').click();
        doc.getElementById('diff-medium').click();
        win.__onResetApp();
        const resetState = win.ChercheTrouveEngine.getState();
        assert.strictEqual(resetState.mode, 'find_image');
        assert.strictEqual(resetState.difficulty, 'easy');
        assert.strictEqual(resetState.typo, 'script');
        assert.strictEqual(resetState.errorCooldownActive, false);
        win.close();
    });
});
