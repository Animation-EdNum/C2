/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');

const htmlSrc = fs.readFileSync('webapps/generateur_mot_de_passe.html', 'utf-8');
const jsSrc = fs.readFileSync('assets/js/generateur_mot_de_passe.js', 'utf-8');

function setupDOM() {
    const dom = new JSDOM(htmlSrc, {
        runScripts: "dangerously",
        url: "http://localhost/"
    });

    const testableSrc = jsSrc.replace(
        '})();',
        'window.generatePedagogicalPassword = generatePedagogicalPassword;\n})();'
    );

    dom.window.eval(testableSrc);

    return new Promise(resolve => {
        setTimeout(() => {
            resolve(dom.window);
        }, 100);
    });
}

test('generateur_mot_de_passe.js - generatePedagogicalPassword', async (t) => {
    let window;

    t.beforeEach(async () => {
        window = await setupDOM();
    });

    await t.test('Returns empty result for word shorter than 4 chars', () => {
        const res = window.generatePedagogicalPassword('cat', '123', 'google', '!', ['word', 'number', 'service'], 12);
        // Using assert.deepEqual instead of deepStrictEqual due to prototype differences between Node and JSDOM
        assert.deepEqual(res, { password: "", parts: null });
    });

    await t.test('Capitalizes first letter if all lowercase', () => {
        const res = window.generatePedagogicalPassword('lapin', '123', 'google', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'Lapin');
        assert.strictEqual(res.password, 'Lapin123!goo');
    });

    await t.test('Capitalizes first letter if all uppercase', () => {
        const res = window.generatePedagogicalPassword('LAPIN', '123', 'google', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'Lapin');
        assert.strictEqual(res.password, 'Lapin123!goo');
    });

    await t.test('Leaves case unchanged if mixed case', () => {
        const res = window.generatePedagogicalPassword('laPin', '123', 'google', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'laPin');
        assert.strictEqual(res.password, 'laPin123!goo');
    });

    await t.test('Does NOT silently repeat word by default when shorter than minLength (Simon case: Pomme1994@)', () => {
        const res = window.generatePedagogicalPassword('Pomme', '1994', '', '@', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'Pomme');
        assert.strictEqual(res.password, 'Pomme1994@');
        assert.strictEqual(res.repeatCount, 1);
        assert.strictEqual(res.missingChars, 2);
    });

    await t.test('Repeats word only when autoRepeat opt-in is true', () => {
        const res = window.generatePedagogicalPassword('lapin', '123', 'google', '!', ['word', 'number', 'service'], 16, true);
        assert.strictEqual(res.parts.word, 'LapinLapin');
        assert.strictEqual(res.password, 'LapinLapin123!goo');
        assert.strictEqual(res.repeatCount, 2);
        assert.strictEqual(res.missingChars, 0);
    });

    await t.test('Handles missing service without repeating by default', () => {
        const res = window.generatePedagogicalPassword('lapin', '123', '', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.service, '!');
        assert.strictEqual(res.parts.word, 'Lapin');
        assert.strictEqual(res.password, 'Lapin123!');
        assert.strictEqual(res.missingChars, 3);
    });

    await t.test('Respects element order with bound character/site', () => {
        const res = window.generatePedagogicalPassword('lapin', '123', 'google', '!', ['service', 'word', 'number'], 12);
        assert.strictEqual(res.parts.service, '!goo');
        assert.strictEqual(res.password, '!gooLapin123');
    });

    await t.test('Binds character to 3-letter site edu.vs.ch (!edu)', () => {
        const res = window.generatePedagogicalPassword('saPin', '2026', 'edu.vs.ch', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'saPin');
        assert.strictEqual(res.parts.number, '2026');
        assert.strictEqual(res.parts.service, '!edu');
        assert.strictEqual(res.password, 'saPin2026!edu');
    });

    await t.test('Binds character alone when site is empty (!) without silent repeat by default, repeats when opted in', () => {
        const res = window.generatePedagogicalPassword('saPin', '2026', '', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.word, 'saPin');
        assert.strictEqual(res.parts.service, '!');
        assert.strictEqual(res.password, 'saPin2026!');

        const repeated = window.generatePedagogicalPassword('saPin', '2026', '', '!', ['word', 'number', 'service'], 12, true);
        assert.strictEqual(repeated.parts.word, 'saPinsaPin');
        assert.strictEqual(repeated.password, 'saPinsaPin2026!');
    });

    await t.test('Supports instagram as site (uses 3 letters ins, bound to character: !ins)', () => {
        const res = window.generatePedagogicalPassword('saPin', '2026', 'instagram', '!', ['word', 'number', 'service'], 12);
        assert.strictEqual(res.parts.service, '!ins');
        assert.strictEqual(res.password, 'saPin2026!ins');
    });

    await t.test('Sanitizes block 2 to only allow numbers', () => {
        const numInput = window.document.getElementById('generator-number');
        numInput.value = '20ab26xyz';
        numInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(numInput.value, '2026');
    });

    await t.test('Sanitizes special char block to only allow special characters', () => {
        const specInput = window.document.getElementById('generator-special-char');
        specInput.value = 'a';
        specInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(specInput.value, '');

        specInput.value = '9';
        specInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(specInput.value, '');

        specInput.value = ' ';
        specInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(specInput.value, '');

        specInput.value = '!';
        specInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(specInput.value, '!');

        specInput.value = 'abc@123';
        specInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(specInput.value, '@');
    });

    await t.test('HTML badge indicates 5H-11CO', () => {
        const badge = window.document.querySelector('.badge-level');
        assert.strictEqual(badge.textContent.trim(), '5H-11CO');
    });

    await t.test('Toggling password visibility works without error and hides colored preview when masked', () => {
        const createdInput = window.document.getElementById('created-password-input');
        const createdToggle = window.document.getElementById('created-password-toggle');
        const createdPreview = window.document.getElementById('created-colored-preview');
        const baseInput = window.document.getElementById('generator-base-word');
        const numInput = window.document.getElementById('generator-number');

        baseInput.value = 'saPin';
        numInput.value = '2026';
        baseInput.dispatchEvent(new window.Event('input'));

        assert.strictEqual(createdInput.type, 'text');
        assert.strictEqual(createdPreview.style.display, 'flex');

        createdToggle.click();
        assert.strictEqual(createdInput.type, 'password');
        assert.strictEqual(createdPreview.style.display, 'none');
        assert.strictEqual(createdToggle.querySelector('[data-fa]').getAttribute('data-fa'), 'dt-eye');

        createdToggle.click();
        assert.strictEqual(createdInput.type, 'text');
        assert.strictEqual(createdPreview.style.display, 'flex');
        assert.strictEqual(createdToggle.querySelector('[data-fa]').getAttribute('data-fa'), 'dt-eye-slash');

        const testerInput = window.document.getElementById('password-input');
        const testerToggle = window.document.getElementById('password-toggle');
        const testerPreview = window.document.getElementById('password-colored-preview');
        testerInput.value = 'saPin2026!edu';
        testerInput.dispatchEvent(new window.Event('input'));
        assert.strictEqual(testerPreview.style.display, 'none');

        testerToggle.click();
        assert.strictEqual(testerInput.type, 'password');
        assert.strictEqual(testerToggle.querySelector('[data-fa]').getAttribute('data-fa'), 'dt-eye');

        testerToggle.click();
        assert.strictEqual(testerInput.type, 'text');
        assert.strictEqual(testerToggle.querySelector('[data-fa]').getAttribute('data-fa'), 'dt-eye-slash');
    });

    await t.test('UI shows length guidance notice and only repeats word upon explicit opt-in with separate chips', () => {
        const doc = window.document;
        const baseInput = doc.getElementById('generator-base-word');
        const numInput = doc.getElementById('generator-number');
        const specInput = doc.getElementById('generator-special-char');
        const createdInput = doc.getElementById('created-password-input');
        const previewEl = doc.getElementById('created-colored-preview');
        const noticeEl = doc.getElementById('created-length-notice');
        const autoRepeatEl = doc.getElementById('generator-auto-repeat');

        baseInput.value = 'Pomme';
        numInput.value = '1994';
        specInput.value = '@';
        baseInput.dispatchEvent(new window.Event('input'));

        assert.strictEqual(autoRepeatEl.checked, false);
        assert.strictEqual(createdInput.value, 'Pomme1994@');
        assert.strictEqual(noticeEl.hidden, false);
        assert.ok(noticeEl.classList.contains('is-short'));
        assert.ok(noticeEl.textContent.includes('10 / 12'));

        const repeatBtn = noticeEl.querySelector('.created-repeat-btn');
        assert.ok(repeatBtn, 'Inline opt-in repeat button should be rendered');
        repeatBtn.click();

        assert.strictEqual(autoRepeatEl.checked, true);
        assert.strictEqual(createdInput.value, 'PommePomme1994@');
        assert.ok(noticeEl.classList.contains('is-repeated'));
        const wordChips = Array.from(previewEl.querySelectorAll('.pw-block-word')).map(el => el.textContent);
        assert.deepEqual(wordChips, ['Pomme', 'Pomme']);

        const unrepeatBtn = noticeEl.querySelector('.created-repeat-btn');
        assert.ok(unrepeatBtn, 'Inline unrepeat button should be rendered when repeated');
        unrepeatBtn.click();
        assert.strictEqual(autoRepeatEl.checked, false);
        assert.strictEqual(createdInput.value, 'Pomme1994@');
    });
});

