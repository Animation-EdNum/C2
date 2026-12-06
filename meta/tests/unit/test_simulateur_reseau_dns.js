/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

function setupSimulateurReseauDOM(url = 'http://localhost/alpha/webapps/simulateur_reseau_dns.html') {
    const htmlPath = path.resolve(__dirname, '../../../alpha/webapps/simulateur_reseau_dns.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url,
        beforeParse(window) {
            window.playSound = () => {};
            window.confetti = { fire: () => {} };
        }
    });
    return dom.window;
}

test('simulateur_reseau_dns.html - DOM Structure & Engine', async (t) => {
    let window;

    t.beforeEach(() => {
        window = setupSimulateurReseauDOM();
    });

    t.afterEach(() => {
        if (window) {
            window.close();
        }
    });

    await t.test('1. Core DOM elements and stations exist', () => {
        const doc = window.document;
        assert.ok(doc.getElementById('urlInput'), '#urlInput must exist');
        assert.ok(doc.getElementById('btnLaunchReq'), '#btnLaunchReq must exist');
        assert.ok(doc.getElementById('nodeClient'), '#nodeClient must exist');
        assert.ok(doc.getElementById('nodeRouter'), '#nodeRouter must exist');
        assert.ok(doc.getElementById('nodeDns'), '#nodeDns must exist');
        assert.ok(doc.getElementById('nodeWeb'), '#nodeWeb must exist');
        assert.ok(doc.getElementById('packetToken'), '#packetToken must exist');
        assert.ok(doc.getElementById('stepBadge'), '#stepBadge must exist');
        assert.ok(doc.getElementById('stepMessage'), '#stepMessage must exist');
        assert.ok(doc.getElementById('btnViewDnsTable'), '#btnViewDnsTable must exist');
        assert.ok(doc.getElementById('btnViewCache'), '#btnViewCache must exist');
    });

    await t.test('2. buildSimulationSteps produces 4 steps for uncached known domain (DNS + Web)', () => {
        const engine = window.SimulateurReseauEngine;
        assert.ok(engine, 'SimulateurReseauEngine must be exported');

        engine.setLocalCache({});
        engine.setDnsFail(false);

        const { steps, site } = engine.buildSimulationSteps('hepvs.ch');
        assert.ok(site, 'Site data must be found for hepvs.ch');
        assert.strictEqual(site.ip, '193.134.12.5');
        assert.strictEqual(steps.length, 4, 'Must have 4 steps for complete uncached resolution');
        assert.ok(steps[0].msg.includes('Requête DNS'), 'Step 1 should be DNS request');
        assert.ok(steps[1].msg.includes('Réponse DNS'), 'Step 2 should be DNS response');
        assert.ok(steps[2].msg.includes('requête HTTP'), 'Step 3 should be HTTP request');
        assert.ok(steps[3].msg.includes('réponse HTTP'), 'Step 4 should be HTTP response');
    });

    await t.test('3. buildSimulationSteps skips DNS step when domain is cached', () => {
        const engine = window.SimulateurReseauEngine;
        engine.setLocalCache({ 'hepvs.ch': '193.134.12.5' });

        const { steps } = engine.buildSimulationSteps('hepvs.ch');
        assert.strictEqual(steps.length, 3, 'Must have 3 steps when cached (1 cache hit + 2 HTTP steps)');
        assert.ok(steps[0].msg.includes('cache DNS'), 'Step 1 should be DNS Cache hit');
    });

    await t.test('4. Direct IP input bypasses DNS resolution entirely', () => {
        const engine = window.SimulateurReseauEngine;
        engine.setLocalCache({});
        engine.setDnsFail(false);

        const { steps } = engine.buildSimulationSteps('194.230.79.10');
        assert.ok(steps[0].msg.includes('Connexion directe par IP'), 'Step 1 should be direct IP connection');
        assert.strictEqual(steps[steps.length - 1].result.directIp, '194.230.79.10');
    });

    await t.test('5. DNS server failure stops resolution when uncached', () => {
        const engine = window.SimulateurReseauEngine;
        engine.setLocalCache({});
        engine.setDnsFail(true);

        const { steps } = engine.buildSimulationSteps('rts.ch');
        assert.strictEqual(steps.length, 2, 'Should fail at step 2 when DNS is down');
        assert.ok(steps[1].msg.includes('Panne réseau'), 'Step 2 should report DNS failure');
        assert.strictEqual(steps[1].result.success, false);
    });

    await t.test('6. Missions mode contains 4 progressive challenges', () => {
        const engine = window.SimulateurReseauEngine;
        const missions = engine.getMissions();
        assert.strictEqual(missions.length, 4, 'Must have 4 missions');
        assert.ok(missions[0].title.includes('Mission 1'));
        assert.ok(missions[1].title.includes('Mission 2'));
        assert.ok(missions[2].title.includes('Mission 3'));
        assert.ok(missions[3].title.includes('Mission 4'));
    });

    await t.test('7. #options-menu-btn uses semicolon in data-i18n-attr and translates title & aria-label in German', () => {
        const doc = window.document;
        const optionsBtn = doc.getElementById('options-menu-btn');
        assert.ok(optionsBtn, '#options-menu-btn must exist');
        assert.strictEqual(
            optionsBtn.getAttribute('data-i18n-attr'),
            'title:common.options;aria-label:common.options'
        );

        const alphaBadge = doc.querySelector('.badge-level.alpha');
        assert.ok(alphaBadge, '.badge-level.alpha must exist');
        assert.strictEqual(alphaBadge.hasAttribute('data-i18n'), false, 'Alpha badge must not carry orphan data-i18n');

        const i18nSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n.js'), 'utf8');
        const deSrc = fs.readFileSync(path.resolve(__dirname, '../../../assets/js/i18n/de.js'), 'utf8');
        const deWin = setupSimulateurReseauDOM('http://localhost/alpha/webapps/simulateur_reseau_dns.html?lang=de');
        try {
            deWin.eval(i18nSrc);
            deWin.eval(deSrc);
            deWin.I18N.apply(deWin.document);

            const deOptionsBtn = deWin.document.getElementById('options-menu-btn');
            assert.strictEqual(deOptionsBtn.getAttribute('title'), 'Optionen');
            assert.strictEqual(deOptionsBtn.getAttribute('aria-label'), 'Optionen');
        } finally {
            deWin.close();
        }
    });
});
