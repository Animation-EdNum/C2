/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');

const themeSrc = fs.readFileSync('assets/js/theme.js', 'utf-8');


function setupDOM(initialHtml = '', initialLocalStorage = {}) {
    const defaultHtml = `<!DOCTYPE html>
    <html>
    <body>
        <button id="theme-toggle-btn"></button>
        <svg id="icon-sun" style="display: none;"></svg>
        <svg id="icon-moon" style="display: none;"></svg>
        <span id="themeToggleText"></span>
        <button id="options-menu-btn"></button>
        <div class="settings-dropdown">
            <div class="settings-dropdown-content"></div>
        </div>
        <button id="reset-cache-btn"></button>
        ${initialHtml}
    </body>
    </html>`;

    const dom = new JSDOM(defaultHtml, { runScripts: "dangerously", url: "http://localhost/" });
    const window = dom.window;

    for (const key in initialLocalStorage) {
        window.localStorage.setItem(key, initialLocalStorage[key]);
    }

    // Mock confirm
    window.confirm = () => true;

    // Evaluate theme.js
    window.eval(themeSrc);

    return window;
}


test('theme.js - Initialization', async (t) => {
    await t.test('initializes with light theme if localStorage is empty', () => {
        const window = setupDOM();
        const document = window.document;

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'light', 'Should save light to localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), false, 'Should not have dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), false, 'Should not have high-contrast class');

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        assert.strictEqual(iconSun.style.display, 'none', 'Sun icon should be hidden');
        assert.strictEqual(iconMoon.style.display, 'block', 'Moon icon should be visible');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Sombre', 'Text should suggest toggling to Sombre');
    });

    await t.test('initializes with dark theme if localStorage has dark', () => {
        const window = setupDOM('', { global_theme: 'dark' });
        const document = window.document;

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'dark', 'Should keep dark in localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), true, 'Should have dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), false, 'Should not have high-contrast class');

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        assert.strictEqual(iconSun.style.display, 'block', 'Sun icon should be visible');
        assert.strictEqual(iconMoon.style.display, 'none', 'Moon icon should be hidden');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Clair', 'Text should suggest toggling to Clair');
    });

    await t.test('initializes with high-contrast theme if localStorage has high-contrast', () => {
        const window = setupDOM('', { global_theme: 'high-contrast' });
        const document = window.document;

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'high-contrast', 'Should keep high-contrast in localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), false, 'Should not have dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), true, 'Should have high-contrast class');

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        assert.strictEqual(iconSun.style.display, 'none', 'Sun icon should be hidden');
        assert.strictEqual(iconMoon.style.display, 'none', 'Moon icon should be hidden');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Sombre', 'Text should suggest toggling to Sombre');
    });
});

test('theme.js - toggleTheme and setTheme functionality', async (t) => {
    await t.test('toggles from light to dark', () => {
        const window = setupDOM('', { global_theme: 'light' });
        const document = window.document;

        window.toggleTheme();

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'dark', 'Should save dark to localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), true, 'Should add dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), false, 'Should remove high-contrast class if present');

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        assert.strictEqual(iconSun.style.display, 'block', 'Sun icon should be visible');
        assert.strictEqual(iconMoon.style.display, 'none', 'Moon icon should be hidden');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Clair', 'Text should suggest toggling to Clair');
    });

    await t.test('toggles from dark to light', () => {
        const window = setupDOM('', { global_theme: 'dark' });
        const document = window.document;

        window.toggleTheme();

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'light', 'Should save light to localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), false, 'Should remove dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), false, 'Should remove high-contrast class');

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        assert.strictEqual(iconSun.style.display, 'none', 'Sun icon should be hidden');
        assert.strictEqual(iconMoon.style.display, 'block', 'Moon icon should be visible');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Sombre', 'Text should suggest toggling to Sombre');
    });

    await t.test('toggles from high-contrast to light', () => {
        const window = setupDOM('', { global_theme: 'high-contrast' });
        const document = window.document;

        window.toggleTheme();

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'light', 'Should save light to localStorage');
        assert.strictEqual(document.body.classList.contains('dark'), false, 'Should not have dark class');
        assert.strictEqual(document.body.classList.contains('high-contrast'), false, 'Should remove high-contrast class');

        const themeToggleText = document.getElementById('themeToggleText');
        assert.strictEqual(themeToggleText.textContent, 'Sombre', 'Text should suggest toggling to Sombre');
    });

    await t.test('calls window.__onThemeChange when defined', () => {
        const window = setupDOM('', { global_theme: 'light' });
        let calledTheme = null;
        window.__onThemeChange = (theme) => {
            calledTheme = theme;
        };

        window.toggleTheme();
        assert.strictEqual(calledTheme, 'dark', 'Should call __onThemeChange with dark theme');

        window.toggleTheme();
        assert.strictEqual(calledTheme, 'light', 'Should call __onThemeChange with light theme');
    });

    await t.test('does not throw when icon-sun or icon-moon are missing', () => {
        const window = setupDOM('', { global_theme: 'light' });
        const document = window.document;

        // Remove the icons to simulate pages that don't have them
        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        if (iconSun) iconSun.remove();
        if (iconMoon) iconMoon.remove();

        // toggleTheme calls setTheme internally
        window.toggleTheme();

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'dark', 'Should save dark to localStorage without throwing an error');
        assert.strictEqual(document.body.classList.contains('dark'), true, 'Should add dark class without throwing an error');
    });
});

test('theme.js - Event Listeners', async (t) => {
    await t.test('theme-toggle-btn toggles theme on click', () => {
        const window = setupDOM('', { global_theme: 'light' });
        const document = window.document;

        // Wait for DOMContentLoaded trigger
        document.dispatchEvent(new window.Event('DOMContentLoaded'));

        const btn = document.getElementById('theme-toggle-btn');
        btn.dispatchEvent(new window.MouseEvent('click'));

        assert.strictEqual(window.localStorage.getItem('global_theme'), 'dark', 'Click should toggle theme to dark');
    });

    await t.test('options-menu-btn toggles settings-dropdown-content show class on click', () => {
        const window = setupDOM();
        const document = window.document;

        document.dispatchEvent(new window.Event('DOMContentLoaded'));

        const btn = document.getElementById('options-menu-btn');
        const content = document.querySelector('.settings-dropdown-content');

        assert.strictEqual(content.classList.contains('show'), false, 'Should not have show class initially');

        btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

        assert.strictEqual(content.classList.contains('show'), true, 'Should have show class after click');
    });

    await t.test('clicking elsewhere removes show class from settings-dropdown-content', () => {
        const window = setupDOM();
        const document = window.document;

        document.dispatchEvent(new window.Event('DOMContentLoaded'));

        const btn = document.getElementById('options-menu-btn');
        const content = document.querySelector('.settings-dropdown-content');

        // Open dropdown
        btn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
        assert.strictEqual(content.classList.contains('show'), true, 'Should have show class');

        // Click elsewhere
        document.body.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

        assert.strictEqual(content.classList.contains('show'), false, 'Should lose show class after clicking outside');
    });

    await t.test('reset-cache-btn clears storage on click', async () => {
        const window = setupDOM('', { global_theme: 'dark' });
        const document = window.document;

        document.dispatchEvent(new window.Event('DOMContentLoaded'));

        const btn = document.getElementById('reset-cache-btn');

        // We mocked window.confirm to return true, and window.location.reload to do nothing (it will throw in jsdom but we can ignore it or we just check before it reloads since there's a timeout)
        window.location = { reload: () => {} };

        window.sessionStorage.setItem('test', 'value');

        // Fire click event
        btn.dispatchEvent(new window.MouseEvent('click'));

        // Wait briefly for async functions in the click handler (even though the timeout is 100ms, the clearing is synchronous)
        await new Promise(r => setTimeout(r, 50));

        assert.strictEqual(window.localStorage.length, 0, 'localStorage should be empty');
        assert.strictEqual(window.sessionStorage.length, 0, 'sessionStorage should be empty');
    });
});

test('theme.js - Projection mode (setProjectionMode, toggle button, Escape, hook)', async (t) => {
    const projHtml = `
        <button id="projection-toggle-btn" title="Mode TNI/TBI" aria-label="Mode TNI/TBI">
            <i id="icon-proj-expand"></i>
            <i id="icon-proj-compress" style="display:none;"></i>
            <span id="projectionToggleText" data-i18n="common.tbi_mode">Mode TNI/TBI</span>
        </button>
    `;

    await t.test('setProjectionMode toggles body class, icons, label, attributes and data-i18n', () => {
        const window = setupDOM(projHtml);
        const document = window.document;
        const btn = document.getElementById('projection-toggle-btn');
        const expand = document.getElementById('icon-proj-expand');
        const compress = document.getElementById('icon-proj-compress');
        const text = document.getElementById('projectionToggleText');

        assert.strictEqual(typeof window.setProjectionMode, 'function', 'window.setProjectionMode should be exposed');

        window.setProjectionMode(true);
        assert.strictEqual(document.body.classList.contains('projection'), true);
        assert.strictEqual(expand.style.display, 'none');
        assert.strictEqual(compress.style.display, 'inline-block');
        assert.strictEqual(text.textContent, 'Quitter mode TNI/TBI');
        assert.strictEqual(text.getAttribute('data-i18n'), 'common.tbi_exit');
        assert.strictEqual(btn.getAttribute('title'), 'Quitter le mode TNI/TBI (Échap)');
        assert.strictEqual(btn.getAttribute('aria-label'), 'Quitter le mode TNI/TBI');
        assert.strictEqual(btn.getAttribute('aria-pressed'), 'true');

        window.setProjectionMode(false);
        assert.strictEqual(document.body.classList.contains('projection'), false);
        assert.strictEqual(expand.style.display, 'inline-block');
        assert.strictEqual(compress.style.display, 'none');
        assert.strictEqual(text.textContent, 'Mode TNI/TBI');
        assert.strictEqual(text.getAttribute('data-i18n'), 'common.tbi_mode');
        assert.strictEqual(btn.getAttribute('title'), 'Mode TNI/TBI');
        assert.strictEqual(btn.getAttribute('aria-label'), 'Mode TNI/TBI');
        assert.strictEqual(btn.getAttribute('aria-pressed'), 'false');
    });

    await t.test('setProjectionMode uses window.I18N.t when available', () => {
        const window = setupDOM(projHtml);
        const document = window.document;
        window.I18N = {
            t: (key) => ({
                'common.tbi_exit': 'DE_EXIT',
                'common.tbi_mode': 'DE_MODE',
                'common.tbi_exit_esc': 'DE_EXIT_ESC',
                'common.tbi_exit_short': 'DE_EXIT_SHORT'
            }[key] || key)
        };

        window.setProjectionMode(true);
        assert.strictEqual(document.getElementById('projectionToggleText').textContent, 'DE_EXIT');
        assert.strictEqual(document.getElementById('projection-toggle-btn').getAttribute('title'), 'DE_EXIT_ESC');
        assert.strictEqual(document.getElementById('projection-toggle-btn').getAttribute('aria-label'), 'DE_EXIT_SHORT');

        window.setProjectionMode(false);
        assert.strictEqual(document.getElementById('projectionToggleText').textContent, 'DE_MODE');
        assert.strictEqual(document.getElementById('projection-toggle-btn').getAttribute('title'), 'DE_MODE');
        assert.strictEqual(document.getElementById('projection-toggle-btn').getAttribute('aria-label'), 'DE_MODE');
    });

    await t.test('clicking #projection-toggle-btn toggles projection mode and plays click sound', () => {
        const window = setupDOM(projHtml);
        const document = window.document;
        document.dispatchEvent(new window.Event('DOMContentLoaded'));
        const played = [];
        window.playSound = (sound) => played.push(sound);

        const btn = document.getElementById('projection-toggle-btn');
        btn.dispatchEvent(new window.MouseEvent('click'));
        assert.strictEqual(document.body.classList.contains('projection'), true);
        assert.deepStrictEqual(played, ['click']);

        btn.dispatchEvent(new window.MouseEvent('click'));
        assert.strictEqual(document.body.classList.contains('projection'), false);
        assert.deepStrictEqual(played, ['click', 'click']);
    });

    await t.test('pressing Escape exits projection mode only when active', () => {
        const window = setupDOM(projHtml);
        const document = window.document;
        document.dispatchEvent(new window.Event('DOMContentLoaded'));
        const calls = [];
        window.__onProjectionChange = (active) => calls.push(active);

        document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.strictEqual(document.body.classList.contains('projection'), false);
        assert.deepStrictEqual(calls, [], 'Escape should not trigger setProjectionMode when not in projection mode');

        window.setProjectionMode(true);
        assert.deepStrictEqual(calls, [true]);

        document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        assert.strictEqual(document.body.classList.contains('projection'), false);
        assert.deepStrictEqual(calls, [true, false]);
    });
});
