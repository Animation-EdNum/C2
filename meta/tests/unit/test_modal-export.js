/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { JSDOM } = require('jsdom');

function setupDOM(html = '<!DOCTYPE html><html><head><link rel="root" href="./"></head><body></body></html>', url = 'http://localhost/') {
    const dom = new JSDOM(html, { runScripts: 'dangerously', url });
    const window = dom.window;

    // Load modal-export.js
    const src = fs.readFileSync('assets/js/modal-export.js', 'utf8');
    window.eval(src);

    return window;
}

test('modal-export.js - Student name persistence and extraction', async (t) => {
    await t.test('saves and retrieves student name from localStorage', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;

        assert.strictEqual(ModalExporter.getStudentName(), '');
        ModalExporter.saveStudentName('Camille Dupont');
        assert.strictEqual(ModalExporter.getStudentName(), 'Camille Dupont');
        assert.strictEqual(window.localStorage.getItem('c2_student_name'), 'Camille Dupont');
    });

    await t.test('extracts student name from container input if populated', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;

        const container = window.document.createElement('div');
        const input = window.document.createElement('input');
        input.id = 'dactyloStudentName';
        input.value = 'Lucas Martin';
        container.appendChild(input);
        window.document.body.appendChild(container);

        assert.strictEqual(ModalExporter.getStudentName(container), 'Lucas Martin');
    });

    await t.test('extracts student name from score-student-name input if populated', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;

        const container = window.document.createElement('div');
        const input = window.document.createElement('input');
        input.id = 'score-student-name';
        input.value = 'Sophie Vuissoz';
        container.appendChild(input);
        window.document.body.appendChild(container);

        assert.strictEqual(ModalExporter.getStudentName(container), 'Sophie Vuissoz');
    });
});

test('modal-export.js - Clean modal decoration (no redundant top-right buttons)', async (t) => {
    await t.test('decorateModal does not inject redundant floating top-right buttons', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;

        const modal = window.document.createElement('div');
        modal.className = 'ui-modal-content';
        window.document.body.appendChild(modal);

        ModalExporter.decorateModal(modal);

        const btn = modal.querySelector('.ui-btn-export-modal');
        assert.strictEqual(btn, null, 'No top-right floating button should be injected');
    });

    await t.test('scanAndDecorateAllModals does not inject redundant floating buttons', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;

        const m1 = window.document.createElement('div');
        m1.className = 'ui-modal-content';
        const m2 = window.document.createElement('div');
        m2.className = 'winner-card';

        window.document.body.appendChild(m1);
        window.document.body.appendChild(m2);

        ModalExporter.scanAndDecorateAllModals();

        assert.strictEqual(m1.querySelector('.ui-btn-export-modal'), null);
        assert.strictEqual(m2.querySelector('.ui-btn-export-modal'), null);
    });
});

test('modal-export.js - Auto-sync student name on input event', async (t) => {
    await t.test('input event on .modal-student-input saves name to storage', () => {
        const window = setupDOM();
        const ModalExporter = window.ModalExporter;
        ModalExporter.initAutoExport();

        const input = window.document.createElement('input');
        input.className = 'modal-student-input';
        window.document.body.appendChild(input);

        input.value = 'Élève Test';
        input.dispatchEvent(new window.Event('input', { bubbles: true }));

        assert.strictEqual(window.localStorage.getItem('c2_student_name'), 'Élève Test');
    });
});

test('modal-export.js - Relative CSS url() resolution against stylesheet href', async (t) => {
    await t.test('_resolveCssUrls resolves relative font URLs against sheet.href and preserves data/hash/absolute URLs', () => {
        const window = setupDOM('<!DOCTYPE html><html><head><link rel="root" href="../"></head><body></body></html>', 'http://localhost/webapps/binaire_studio.html');
        const ModalExporter = window.ModalExporter;

        assert.strictEqual(typeof ModalExporter._resolveCssUrls, 'function', '_resolveCssUrls helper must exist');

        const rawCss = [
            "@font-face { font-family: 'Outfit'; src: url('../fonts/outfit.woff2') format('woff2'); }",
            '@font-face { font-family: "JetBrains Mono"; src: url("../fonts/jetbrains-mono.woff2") format("woff2"); }',
            '.bg { background-image: url(../img/mats/valais.webp); }',
            '.inline-svg { background-image: url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\'></svg>"); }',
            '.clip { clip-path: url(#my-clip); }'
        ].join('\n');

        const resolved = ModalExporter._resolveCssUrls(rawCss, 'https://ednum.org/assets/css/base.css');
        assert.ok(resolved.includes('url("https://ednum.org/assets/fonts/outfit.woff2")'), 'Single-quoted ../fonts/outfit.woff2 must resolve to /assets/fonts/');
        assert.ok(resolved.includes('url("https://ednum.org/assets/fonts/jetbrains-mono.woff2")'), 'Double-quoted ../fonts/jetbrains-mono.woff2 must resolve to /assets/fonts/');
        assert.ok(resolved.includes('url("https://ednum.org/assets/img/mats/valais.webp")'), 'Unquoted relative url() must resolve to /assets/img/');
        assert.ok(resolved.includes('data:image/svg+xml;utf8,'), 'data: URI must remain untouched');
        assert.ok(resolved.includes('url(#my-clip)'), 'Fragment # reference must remain untouched');
        assert.ok(!resolved.includes('../fonts/'), 'No raw ../fonts/ relative path may remain');
    });

    await t.test('_renderModalToCanvas onclone rewrites stylesheet relative URLs so sub-directory webapps do not 404 on /fonts/', async () => {
        const window = setupDOM(
            '<!DOCTYPE html><html><head><link rel="root" href="../"></head><body><div id="modal" class="ui-modal-content"><p>Score</p></div></body></html>',
            'https://ednum.org/webapps/binaire_studio.html'
        );
        const ModalExporter = window.ModalExporter;

        // Simulate external stylesheet https://ednum.org/assets/css/base.css on document.styleSheets
        const fakeSheet = {
            href: 'https://ednum.org/assets/css/base.css',
            cssRules: [
                { cssText: "@font-face { font-family: Outfit; src: url('../fonts/outfit.woff2') format('woff2'); }" },
                { cssText: "@font-face { font-family: 'JetBrains Mono'; src: url('../fonts/jetbrains-mono.woff2') format('woff2'); }" }
            ]
        };
        Object.defineProperty(window.document, 'styleSheets', {
            value: [fakeSheet],
            configurable: true
        });

        let clonedStylesText = '';
        window.html2canvas = async (_el, opts) => {
            const clonedDoc = window.document.implementation.createHTMLDocument('clone');
            clonedDoc.body.appendChild(_el.cloneNode(true));
            opts.onclone(clonedDoc);
            clonedStylesText = Array.from(clonedDoc.head.querySelectorAll('style')).map(s => s.textContent).join('\n');
            return window.document.createElement('canvas');
        };

        const modal = window.document.getElementById('modal');
        await ModalExporter._renderModalToCanvas(modal);

        assert.ok(clonedStylesText.includes('https://ednum.org/assets/fonts/outfit.woff2'), 'Cloned inline <style> must point to /assets/fonts/outfit.woff2');
        assert.ok(clonedStylesText.includes('https://ednum.org/assets/fonts/jetbrains-mono.woff2'), 'Cloned inline <style> must point to /assets/fonts/jetbrains-mono.woff2');
        assert.ok(!clonedStylesText.includes('../fonts/'), 'Cloned inline <style> must not leave ../fonts/ relative to /webapps/');
    });
});
