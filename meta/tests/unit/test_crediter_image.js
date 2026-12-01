/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const themeSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/theme.js'), 'utf8');
const i18nSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n.js'), 'utf8');
const deSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n/de.js'), 'utf8');

function setupDOM(url = 'http://localhost/alpha/webapps/crediter_image.html') {
    const htmlPath = path.resolve(__dirname, '../../../alpha/webapps/crediter_image.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url,
        beforeParse(window) {
            window.playSound = () => { };
            window.handleStreakCelebration = () => { };
            window.launchConfetti = () => { };
            window.showToast = () => { };
            window.eval(i18nSrc);
            window.eval(deSrc);
        }
    });
    dom.window.eval(themeSrc);
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom.window;
}

test('crediter_image.html - Structure, Modes 7H/8H, TASL & Creative Commons', async (t) => {
    let window;

    t.beforeEach(() => {
        window = setupDOM();
    });

    t.afterEach(() => {
        if (window) {
            window.close();
        }
    });

        await t.test('1. Structure DOM, images réelles hors-ligne et absence d\'indices / versions de licence', () => {
            const doc = window.document;
            const engine = window.CrediterImageEngine;
            assert.ok(doc.getElementById('main-content').classList.contains('container'), '#main-content has .container');
            assert.ok(doc.querySelector('.app-header'), '.app-header exists');
            assert.strictEqual(doc.querySelector('.header-back-btn')?.getAttribute('href'), '../../index.html');
            assert.strictEqual(doc.querySelector('.badge-level')?.textContent.trim(), '7-8H');
            assert.strictEqual(doc.querySelector('.badge-alpha')?.textContent.trim(), 'Alpha');
            assert.ok(doc.querySelector('.settings-dropdown-content'), '.settings-dropdown-content exists');
            assert.ok(doc.getElementById('confetti-canvas'), '#confetti-canvas exists');
            const footer = doc.querySelector('footer.no-print');
            assert.ok(footer, 'footer.no-print exists');
            assert.ok(footer.textContent.includes('Vivian Epiney'), 'Footer mentions author');
            assert.ok(footer.querySelector('a[href="../../merci.html"]'), 'Footer links to ../../merci.html');

            // Real images exist on disk and render cleanly
            const challenges = engine.getChallenges();
            assert.strictEqual(challenges.length, 5);
            challenges.forEach((ch) => {
                const rel = ch.imageSrc.replace('../../', '');
                const abs = path.resolve(__dirname, '../../..', rel);
                assert.ok(fs.existsSync(abs), `Real image file exists: ${rel}`);
                assert.ok(!/\b[1-4]\.0\b/.test(ch.licenseCode), `License code has no version number: ${ch.licenseCode}`);
            });
            const previewImg = doc.querySelector('#wiki-media-container img');
            assert.ok(previewImg, 'Real image <img> rendered in Wikimedia preview');
            assert.ok(previewImg.getAttribute('src').includes('assets/img/crediter/'), 'Uses local image path');

            // Giveaway hints and "Charger un exemple" removed
            const workbenchText = doc.querySelector('.workbench-card').textContent;
            assert.ok(!workbenchText.includes('Google Images'), 'No Google Images giveaway hint on right');
            assert.ok(!workbenchText.includes('ne suffit pas'), 'No CC giveaway hint on right');
            assert.strictEqual(doc.getElementById('btn-gen-example'), null, 'Charger un exemple button removed');
            assert.strictEqual(doc.querySelectorAll('.quick-choices').length, 0, 'No quick-choice pills on right');

            // Generator options contain no version numbers
            const genOptions = Array.from(doc.querySelectorAll('#gen-license option')).map((o) => o.value);
            genOptions.forEach((opt) => {
                assert.ok(!/\b[1-4]\.0\b/.test(opt), `Generator option "${opt}" has no version number`);
            });
        });

        await t.test('2. Mode 7H valide Auteur + Source et rejette les pièges courants', () => {
            const engine = window.CrediterImageEngine;
            assert.ok(engine, 'CrediterImageEngine exposed');
            const salamandre = engine.getChallenges()[0];

            // Valid 7H without Title and License
            const okRes = engine.evaluateSubmission('7H', salamandre, {
                author: 'Paligui',
                source: salamandre.url,
                title: '',
                license: ''
            });
            assert.strictEqual(okRes.ok, true, '7H accepts Author + Source without Title/License');

            // Rejects Google Images as Source
            const googleRes = engine.evaluateSubmission('7H', salamandre, {
                author: 'Paligui',
                source: 'Google Images'
            });
            assert.strictEqual(googleRes.ok, false);
            assert.ok(googleRes.issues.some((m) => m.includes('Google Images')));

            // Rejects camera model as Author
            const camRes = engine.evaluateSubmission('7H', salamandre, {
                author: 'Nikon D5300',
                source: salamandre.url
            });
            assert.strictEqual(camRes.ok, false);
            assert.ok(camRes.issues.some((m) => m.includes('appareil photo')));
        });

        await t.test('3. Mode 8H exige TASL complet (Titre + Auteur + Source + Licence précise)', () => {
            const engine = window.CrediterImageEngine;
            const bresis = engine.getChallenges()[1];

            // Rejects generic "CC" license
            const genericCc = engine.evaluateSubmission('8H', bresis, {
                title: 'Ruines du château-fort de Brésis',
                author: 'Dominique Robert',
                source: bresis.url,
                license: 'CC'
            });
            assert.strictEqual(genericCc.ok, false);
            assert.ok(genericCc.issues.some((m) => m.includes('ne suffit pas')));

            // Rejects raw filename extension in Title
            const rawTitle = engine.evaluateSubmission('8H', bresis, {
                title: 'Chateau.jpg',
                author: 'Dominique Robert',
                source: bresis.url,
            license: 'CC BY-SA'
            });
            assert.strictEqual(rawTitle.ok, false);

            // Accepts complete TASL without version number
            const valid8h = engine.evaluateSubmission('8H', bresis, {
                title: 'Ruines du château-fort de Brésis',
                author: 'Dominique Robert',
                source: bresis.url,
            license: 'CC BY-SA'
            });
            assert.strictEqual(valid8h.ok, true, '8H accepts valid full TASL credit without version number');
        });

        await t.test('4. Décrypteur Creative Commons calcule correctement les droits', () => {
            const engine = window.CrediterImageEngine;

            const cc0 = engine.computeCcRights({ isCC0: true });
            assert.strictEqual(cc0.modify.status, 'yes');
            assert.strictEqual(cc0.commercial.status, 'yes');
            assert.strictEqual(cc0.citeAuthor.status, 'no');

            const byNd = engine.computeCcRights({ BY: true, ND: true, NC: false, SA: false, isCC0: false });
            assert.strictEqual(byNd.code, 'CC BY-ND');
            assert.strictEqual(byNd.modify.status, 'no');
            assert.strictEqual(byNd.commercial.status, 'yes');

            const byNcSa = engine.computeCcRights({ BY: true, NC: true, SA: true, ND: false, isCC0: false });
            assert.strictEqual(byNcSa.code, 'CC BY-NC-SA');
            assert.strictEqual(byNcSa.commercial.status, 'no');
            assert.strictEqual(byNcSa.shareAlike.status, 'req');
        });

            await t.test('5. Navigation par onglets, Copier à gauche -> Coller à droite, liens riches et Reset', async () => {
                const engine = window.CrediterImageEngine;
                const doc = window.document;

                // Default 7H hides Title and License inputs
                assert.strictEqual(doc.getElementById('group-input-title').style.display, 'none');
                assert.strictEqual(doc.getElementById('group-input-license').style.display, 'none');

                // Switch to 8H reveals Title and License inputs
                engine.switchTab('mode8h');
                assert.strictEqual(doc.getElementById('group-input-title').style.display, 'flex');
                assert.strictEqual(doc.getElementById('group-input-license').style.display, 'flex');

                // Clicking left fields copies without filling right inputs automatically
                doc.getElementById('wiki-field-camera').click();
                assert.strictEqual(engine.getActiveClipboard(), 'Nikon D5300');
                assert.strictEqual(doc.getElementById('input-author').value, '');

                doc.getElementById('wiki-field-author').click();
                assert.strictEqual(engine.getActiveClipboard(), 'Paligui');
                assert.strictEqual(doc.getElementById('input-author').value, '', 'Right field waits for student click to paste');

                // Clicking target right field pastes copied item and clears clipboard
                doc.getElementById('input-author').click();
                assert.strictEqual(doc.getElementById('input-author').value, 'Paligui');
                assert.strictEqual(engine.getActiveClipboard(), null);

                // Copy Source URL and paste into Source input
                doc.getElementById('wiki-url-btn').click();
                assert.ok(engine.getActiveClipboard().includes('commons.wikimedia.org'));
                doc.getElementById('input-source').click();
                assert.ok(doc.getElementById('input-source').value.includes('commons.wikimedia.org'));

                // Copy License and paste into License input (no version number)
                doc.getElementById('wiki-field-license').click();
                assert.strictEqual(engine.getActiveClipboard(), 'CC BY-SA');
                doc.getElementById('input-license').click();
                assert.strictEqual(doc.getElementById('input-license').value, 'CC BY-SA');

                // Copy with links in generator writes HTML <a> tags
                engine.switchTab('generator');
                engine.setGenFormat('8H');
                doc.getElementById('gen-title').value = 'Salamandre tachetée';
                doc.getElementById('gen-author').value = 'Paligui';
                doc.getElementById('gen-source').value = 'https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png';
                doc.getElementById('gen-title').dispatchEvent(new window.Event('input'));

                let writtenItem = null;
                window.ClipboardItem = class MockClipboardItem {
                    constructor(data) {
                        this.data = data;
                    }
                };
                Object.defineProperty(window.navigator, 'clipboard', {
                    configurable: true,
                    value: {
                        write: async (items) => {
                            writtenItem = items[0];
                        }
                    }
                });

                const copiedOk = await engine.copyRichCaption(doc.getElementById('gen-visual-preview'));
                assert.strictEqual(copiedOk, true);
                assert.ok(writtenItem && writtenItem.data['text/html'], 'ClipboardItem includes text/html');
                const htmlText = await writtenItem.data['text/html'].text();
                assert.ok(htmlText.includes('<a '), 'Copied HTML includes <a> link tag');
                assert.ok(htmlText.includes('https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png'), 'Copied HTML includes source URL');

                // Reset clears fields and clipboard
                window.__onResetApp();
                assert.strictEqual(doc.getElementById('input-author').value, '');
                assert.strictEqual(doc.getElementById('input-source').value, '');
                assert.strictEqual(doc.getElementById('input-license').value, '');
                assert.strictEqual(engine.getActiveClipboard(), null);
            });

        await t.test('6. Fiche 5 (marmotte) en anglais, générateur sans Markdown avec Source visible, bandeau 5/5, mode TBI et i18n DE', async () => {
            const doc = window.document;
            const engine = window.CrediterImageEngine;

            // Fiche 5 : description Wikimedia en anglais, accepte titre FR et EN en 8H
            const challenges = engine.getChallenges();
            const marmotte = challenges[4];
            assert.strictEqual(marmotte.rawTitleField, 'Alpine marmot resting on a wooden stump in the mountains');
            const okFr = engine.evaluateSubmission('8H', marmotte, {
                title: 'Marmotte des Alpes',
                author: marmotte.author,
                source: marmotte.url,
                license: 'CC0'
            });
            assert.strictEqual(okFr.ok, true, '8H accepts French title on English card');

            const okEn = engine.evaluateSubmission('8H', marmotte, {
                title: 'Alpine marmot',
                author: marmotte.author,
                source: marmotte.url,
                license: 'CC0'
            });
            assert.strictEqual(okEn.ok, true, '8H also accepts English title on card 5');

            // Générateur : bloque la copie quand vide, n'utilise pas Markdown et affiche Source en 8H
            engine.switchTab('generator');
            engine.setGenFormat('8H');
            assert.strictEqual(engine.isGeneratorReady(), false);
            assert.strictEqual(await engine.copyRichCaption(doc.getElementById('gen-visual-preview')), false);

            doc.getElementById('gen-title').value = 'Salamandre tachetée';
            doc.getElementById('gen-author').value = 'Paligui';
            doc.getElementById('gen-source').value = 'https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png';
            doc.getElementById('gen-title').dispatchEvent(new window.Event('input'));

            assert.strictEqual(engine.isGeneratorReady(), true);
            const plainOut = doc.getElementById('gen-code-preview').textContent;
            assert.ok(!plainOut.includes(']('), 'Plain credit output must not contain raw Markdown syntax');
            assert.ok(plainOut.includes('Source : https://commons.wikimedia.org/'), 'Plain 8H credit keeps Source visible');
            const richPreviewText = doc.getElementById('gen-visual-preview').textContent;
            assert.ok(richPreviewText.includes('Source : Wikimedia Commons'), 'Visual 8H credit keeps Source explicitly visible');

            // Bandeau de réussite 5/5 en Mode 7H
            engine.switchTab('mode7h');
            const completionBanner = doc.getElementById('practice-completion-banner');
            assert.ok(!completionBanner.classList.contains('visible'), 'Completion banner hidden initially');
            const form = doc.getElementById('tasl-practice-form');
            challenges.forEach((ch, idx) => {
                engine.renderChallenge(idx);
                doc.getElementById('input-author').value = ch.author;
                doc.getElementById('input-source').value = ch.url;
                form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
            });
            assert.strictEqual(engine.getSolvedCount('7H'), 5);
            assert.strictEqual(doc.getElementById('challenge-progress-pill').textContent.trim(), '5 / 5 réussies');
            assert.ok(completionBanner.classList.contains('visible'), 'Completion banner visible once 5/5 solved');

            doc.getElementById('btn-completion-replay').click();
            assert.strictEqual(engine.getSolvedCount('7H'), 0);
            assert.ok(!completionBanner.classList.contains('visible'), 'Replay hides completion banner');

            // Mode TBI / Projection (instance fraîche avant DOMContentLoaded asynchrone de JSDOM)
            const tbiWin = setupDOM();
            const tbiDoc = tbiWin.document;
            const projBtn = tbiDoc.getElementById('projection-toggle-btn');
            assert.ok(projBtn, 'projection-toggle-btn exists');
            projBtn.click();
            assert.ok(tbiDoc.body.classList.contains('projection'), 'body gets .projection');
            assert.ok(tbiDoc.body.classList.contains('mode-tbi'), 'body gets .mode-tbi');
            projBtn.click();
            assert.ok(!tbiDoc.body.classList.contains('mode-tbi'), 'mode-tbi toggles off cleanly');
            tbiWin.close();

            // Mode ?lang=de : traduction complète FR -> DE + maintien fiche 5 en anglais
            const deWin = setupDOM('http://localhost/alpha/webapps/crediter_image.html?lang=de');
            const deDoc = deWin.document;
            assert.strictEqual(deDoc.querySelector('span[data-i18n="crediter_image.title"]').textContent.trim(), 'Bilder richtig angeben (TASL)');
            assert.strictEqual(deDoc.getElementById('tab-btn-7h').querySelector('span[data-i18n="crediter_image.tab_7h"]').textContent.trim(), 'Modus 7. Primar');
            deWin.CrediterImageEngine.renderChallenge(4);
            assert.strictEqual(deDoc.getElementById('wiki-desc-text').textContent.trim(), 'Alpine marmot resting on a wooden stump in the mountains');
            deWin.close();
        });
        });
