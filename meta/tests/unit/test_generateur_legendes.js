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

function setupDOM(url = 'http://localhost/alpha/webapps/generateur_legendes.html') {
    const htmlPath = path.resolve(__dirname, '../../../alpha/webapps/generateur_legendes.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url,
        beforeParse(window) {
            window.playSound = () => { };
            window.showToast = () => { };
            window.eval(i18nSrc);
            window.eval(deSrc);
        }
    });
    dom.window.eval(themeSrc);
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
    return dom.window;
}

test('generateur_legendes.html - Structure, Modes 7H/8H, Alertes, Liste & i18n', async (t) => {
    let window;

    t.beforeEach(() => {
        window = setupDOM();
    });

    t.afterEach(() => {
        if (window) {
            window.close();
        }
    });

    await t.test('1. Structure standard C2, licences fusionnées + copyright, aucun numéro de version', () => {
        const doc = window.document;
        assert.ok(doc.getElementById('main-content').classList.contains('container'));
        assert.ok(doc.querySelector('.app-header'));
        assert.strictEqual(doc.querySelector('.header-back-btn')?.getAttribute('href'), '../../index.html');
        assert.strictEqual(doc.querySelector('.badge-level')?.textContent.trim(), '7-8H');
        assert.strictEqual(doc.querySelector('.badge-alpha')?.textContent.trim(), 'Alpha');
        assert.strictEqual(doc.querySelector('span[data-i18n="generateur_legendes.title"]')?.textContent.trim(), 'Générateur de légendes pour mon exposé');

        const footer = doc.querySelector('footer.no-print');
        assert.ok(footer && footer.textContent.includes('Vivian Epiney'));

        const options = Array.from(doc.querySelectorAll('#gen-license option')).map((o) => o.value);
        assert.ok(options.includes('Domaine public ou CC0'), 'Merged "Domaine public ou CC0" option exists');
        assert.ok(options.includes('Sous copyright'), '"Sous copyright" option exists');
        assert.ok(!options.includes('CC0'), 'Standalone CC0 option merged into "Domaine public ou CC0"');
        options.forEach((opt) => {
            assert.ok(!/\b[1-4]\.0\b/.test(opt), `Option "${opt}" has no version number`);
        });
    });

    await t.test('2. Formats 7H et 8H (?format=8H), texte sans Markdown et Source visible', () => {
        const doc = window.document;
        const engine = window.GenerateurLegendesEngine;

        // Default 7H hides Title and License
        assert.strictEqual(doc.getElementById('gen-group-title').style.display, 'none');
        assert.strictEqual(doc.getElementById('gen-group-license').style.display, 'none');
        assert.strictEqual(engine.isGeneratorReady(), false);

        // Switch via query param ?format=8H
        const win8h = setupDOM('http://localhost/alpha/webapps/generateur_legendes.html?format=8H');
        const doc8h = win8h.document;
        assert.strictEqual(doc8h.getElementById('gen-group-title').style.display, 'flex');
        assert.strictEqual(doc8h.getElementById('gen-group-license').style.display, 'flex');

        doc8h.getElementById('gen-title').value = 'Salamandre tachetée';
        doc8h.getElementById('gen-author').value = 'Paligui';
        doc8h.getElementById('gen-source').value = 'https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png';
        doc8h.getElementById('gen-license').value = 'Sous copyright';
        doc8h.getElementById('gen-license').dispatchEvent(new win8h.Event('change'));

        assert.strictEqual(win8h.GenerateurLegendesEngine.isGeneratorReady(), true);
        const plain = doc8h.getElementById('gen-code-preview').textContent;
        assert.ok(!plain.includes(']('), 'Plain text contains no Markdown syntax');
        assert.ok(plain.includes('Source : https://commons.wikimedia.org/'), 'Plain 8H text keeps Source visible');
        assert.ok(plain.includes('Licence : Sous copyright'), 'Plain 8H text includes Sous copyright');

        const visual = doc8h.getElementById('gen-visual-preview').textContent;
        assert.ok(visual.includes('Source : Wikimedia Commons'), 'Visual preview keeps Source visible');
        assert.ok(visual.includes('Sous copyright'), 'Visual preview shows Sous copyright');
        win8h.close();
    });

    await t.test('3. Alertes anti-pièges non bloquantes en direct', () => {
        const doc = window.document;
        const engine = window.GenerateurLegendesEngine;

        engine.setGenFormat('8H');
        doc.getElementById('gen-title').value = 'Chateau.jpg';
        doc.getElementById('gen-author').value = 'Nikon D5300';
        doc.getElementById('gen-source').value = 'https://www.google.com/images?q=chateau';
        doc.getElementById('gen-source').dispatchEvent(new window.Event('input'));

        const box = doc.getElementById('gen-warnings-box');
        assert.ok(box.classList.contains('visible'), 'Warnings box becomes visible');
        const items = Array.from(doc.querySelectorAll('#gen-warnings-list li')).map((li) => li.textContent);
        assert.strictEqual(items.length, 3, 'All 3 trap warnings triggered (author camera, google source, jpg title)');
    });

    await t.test('4. Copie riche HTML, liste multi-images et réinitialisation', async () => {
        const doc = window.document;
        const engine = window.GenerateurLegendesEngine;

        assert.strictEqual(await engine.copyRichCaption(doc.getElementById('gen-visual-preview')), false);

        engine.setGenFormat('8H');
        doc.getElementById('gen-title').value = 'Salamandre tachetée';
        doc.getElementById('gen-author').value = 'Paligui';
        doc.getElementById('gen-source').value = 'https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png';
        doc.getElementById('gen-license').value = 'Domaine public ou CC0';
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

        const copiedSingle = await engine.copyRichCaption(doc.getElementById('gen-visual-preview'));
        assert.strictEqual(copiedSingle, true);
        const singleHtml = await writtenItem.data['text/html'].text();
        assert.ok(singleHtml.includes('<a ') && singleHtml.includes('https://commons.wikimedia.org/'));
        assert.ok(singleHtml.includes('Domaine public ou CC0'));

        // Add 2 entries to session list and copy all rich HTML
        assert.strictEqual(engine.addCurrentToList(), true);
        engine.setGenFormat('7H');
        doc.getElementById('gen-author').value = 'Alarris2';
        doc.getElementById('gen-source').value = 'https://commons.wikimedia.org/wiki/File:View_of_The_Matterhorn_from_Gornergrat_Railway.jpg';
        doc.getElementById('gen-author').dispatchEvent(new window.Event('input'));
        assert.strictEqual(engine.addCurrentToList(), true);

        assert.strictEqual(engine.getCreditsList().length, 2);
        assert.strictEqual(doc.getElementById('gen-list-count').textContent.trim(), '2 images');
        assert.strictEqual(await engine.copyAllRichCaptions(), true);
        const allHtml = await writtenItem.data['text/html'].text();
        assert.ok(allHtml.includes('<ul ') && allHtml.includes('</ul>') && allHtml.includes('Alarris2') && allHtml.includes('Paligui'));

        window.__onResetApp();
        assert.strictEqual(engine.getCreditsList().length, 0);
        assert.strictEqual(doc.getElementById('gen-author').value, '');
    });

    await t.test('5. Mode TBI / Projection et traduction ?lang=de', () => {
        const tbiWin = setupDOM();
        const tbiDoc = tbiWin.document;
        tbiDoc.getElementById('projection-toggle-btn').click();
        assert.ok(tbiDoc.body.classList.contains('projection') && tbiDoc.body.classList.contains('mode-tbi'));
        tbiDoc.getElementById('projection-toggle-btn').click();
        assert.ok(!tbiDoc.body.classList.contains('mode-tbi'));
        tbiWin.close();

        const deWin = setupDOM('http://localhost/alpha/webapps/generateur_legendes.html?lang=de');
        const deDoc = deWin.document;
        assert.strictEqual(
            deDoc.querySelector('span[data-i18n="generateur_legendes.title"]').textContent.trim(),
            'Bildlegenden-Generator für meinen Vortrag'
        );
        assert.strictEqual(
            deDoc.querySelector('option[value="Domaine public ou CC0"]').textContent.trim(),
            'Gemeinfrei oder CC0'
        );
        deWin.close();
    });
});
