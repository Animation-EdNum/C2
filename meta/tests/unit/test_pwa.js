/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const fs = require('fs');

const pwaSrc = fs.readFileSync('assets/js/pwa.js', 'utf-8');

function setupDOM(userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', rootHref = null) {
    const rootTag = rootHref ? `<link rel="root" href="${rootHref}">` : '';
    const html = `<!DOCTYPE html><html><head>${rootTag}</head><body></body></html>`;

    let registeredPath = null;
    let registerCalled = false;

    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url: 'http://localhost/'
    });

    const window = dom.window;

    Object.defineProperty(window.navigator, 'userAgent', {
        value: userAgent,
        configurable: true
    });

    // Mock navigator.serviceWorker
    window.navigator.serviceWorker = {
        controller: null,
        addEventListener: () => {},
        register: (swPath) => {
            registerCalled = true;
            registeredPath = swPath;
            return Promise.resolve({
                addEventListener: () => {},
                update: () => {}
            });
        }
    };

    return {
        dom,
        window,
        evalPwa: () => window.eval(pwaSrc),
        getRegisteredPath: () => registeredPath,
        isRegisterCalled: () => registerCalled
    };
}

test('pwa.js - Service Worker Registration and Crawler Bypass', async (t) => {
    await t.test('registers service worker for normal browser user agent', () => {
        const { dom, window, evalPwa, getRegisteredPath, isRegisterCalled } = setupDOM();
        try {
            evalPwa();
            window.dispatchEvent(new window.Event('load'));

            assert.strictEqual(isRegisterCalled(), true, 'Service worker should be registered for normal browsers');
            assert.strictEqual(getRegisteredPath(), './sw.js', 'Default relative root should be ./sw.js');
        } finally {
            dom.window.close();
        }
    });

    await t.test('resolves relative path correctly with link rel="root"', () => {
        const { dom, window, evalPwa, getRegisteredPath, isRegisterCalled } = setupDOM(
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
            '../../'
        );
        try {
            evalPwa();
            window.dispatchEvent(new window.Event('load'));

            assert.strictEqual(isRegisterCalled(), true);
            assert.strictEqual(getRegisteredPath(), '../../sw.js', 'Should append sw.js to root href');
        } finally {
            dom.window.close();
        }
    });

    await t.test('bypasses service worker registration for search crawlers (Googlebot)', () => {
        const { dom, window, evalPwa, isRegisterCalled } = setupDOM(
            'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
        );
        try {
            evalPwa();
            window.dispatchEvent(new window.Event('load'));

            assert.strictEqual(isRegisterCalled(), false, 'Googlebot should not register service worker');
        } finally {
            dom.window.close();
        }
    });

    await t.test('bypasses service worker registration for bingbot', () => {
        const { dom, window, evalPwa, isRegisterCalled } = setupDOM(
            'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'
        );
        try {
            evalPwa();
            window.dispatchEvent(new window.Event('load'));

            assert.strictEqual(isRegisterCalled(), false, 'bingbot should not register service worker');
        } finally {
            dom.window.close();
        }
    });

    await t.test('automatically posts skipWaiting when registration.waiting is already present on portal', async () => {
        let skipWaitingCalled = false;
        const mockWorker = {
            postMessage: (msg) => {
                if (msg === 'skipWaiting') skipWaitingCalled = true;
            }
        };

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
            runScripts: 'dangerously',
            url: 'http://localhost/index.html'
        });
        const window = dom.window;

        window.navigator.serviceWorker = {
            controller: { state: 'activated' },
            addEventListener: () => {},
            register: () => Promise.resolve({
                waiting: mockWorker,
                addEventListener: () => {},
                update: () => Promise.resolve()
            })
        };

        try {
            window.eval(pwaSrc);
            window.dispatchEvent(new window.Event('load'));
            // Wait microtask for register().then()
            await new Promise(r => setTimeout(r, 10));

            assert.strictEqual(skipWaitingCalled, true, 'skipWaiting should be sent immediately to waiting worker');
        } finally {
            dom.window.close();
        }
    });

    await t.test('automatically posts skipWaiting on portal when newWorker becomes installed', async () => {
        let skipWaitingCalled = false;
        let updatefoundCb = null;
        let statechangeCb = null;

        const mockInstallingWorker = {
            state: 'installing',
            addEventListener: (evt, cb) => {
                if (evt === 'statechange') statechangeCb = cb;
            },
            postMessage: (msg) => {
                if (msg === 'skipWaiting') skipWaitingCalled = true;
            }
        };

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
            runScripts: 'dangerously',
            url: 'http://localhost/index.html'
        });
        const window = dom.window;

        window.navigator.serviceWorker = {
            controller: { state: 'activated' },
            addEventListener: () => {},
            register: () => Promise.resolve({
                waiting: null,
                installing: mockInstallingWorker,
                addEventListener: (evt, cb) => {
                    if (evt === 'updatefound') updatefoundCb = cb;
                },
                update: () => Promise.resolve()
            })
        };

        try {
            window.eval(pwaSrc);
            window.dispatchEvent(new window.Event('load'));
            await new Promise(r => setTimeout(r, 10));

            // Simulate updatefound and worker installation
            assert.ok(updatefoundCb, 'updatefound listener should be registered');
            updatefoundCb();

            mockInstallingWorker.state = 'installed';
            assert.ok(statechangeCb, 'statechange listener should be registered');
            statechangeCb();

            assert.strictEqual(skipWaitingCalled, true, 'skipWaiting should be sent to newly installed worker on portal');
        } finally {
            dom.window.close();
        }
    });

    await t.test('automatically tracks worker that was already installing before registration resolved', async () => {
        let skipWaitingCalled = false;
        let statechangeCb = null;

        const mockInstallingWorker = {
            state: 'installing',
            addEventListener: (evt, cb) => {
                if (evt === 'statechange') statechangeCb = cb;
            },
            postMessage: (msg) => {
                if (msg === 'skipWaiting') skipWaitingCalled = true;
            }
        };

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
            runScripts: 'dangerously',
            url: 'http://localhost/index.html'
        });
        const window = dom.window;

        window.navigator.serviceWorker = {
            controller: { state: 'activated' },
            addEventListener: () => {},
            register: () => Promise.resolve({
                waiting: null,
                installing: mockInstallingWorker,
                addEventListener: () => {},
                update: () => Promise.resolve()
            })
        };

        try {
            window.eval(pwaSrc);
            window.dispatchEvent(new window.Event('load'));
            await new Promise(r => setTimeout(r, 10));

            assert.ok(statechangeCb, 'statechange listener should be attached directly to already installing worker');
            mockInstallingWorker.state = 'installed';
            statechangeCb();

            assert.strictEqual(skipWaitingCalled, true, 'skipWaiting should be sent to worker that was already installing');
        } finally {
            dom.window.close();
        }
    });

    await t.test('controllerchange triggers window.location.reload when controller existed', async () => {
        let reloadCalled = false;
        let controllerChangeCb = null;

        const { VirtualConsole } = require('jsdom');
        const virtualConsole = new VirtualConsole();
        virtualConsole.on('jsdomError', (err) => {
            if (err.message && err.message.includes('navigation to another Document')) {
                reloadCalled = true;
            }
        });

        const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
            runScripts: 'dangerously',
            url: 'http://localhost/index.html',
            virtualConsole
        });
        const window = dom.window;

        window.navigator.serviceWorker = {
            controller: { state: 'activated' },
            addEventListener: (evt, cb) => {
                if (evt === 'controllerchange') controllerChangeCb = cb;
            },
            register: () => Promise.resolve({
                waiting: null,
                addEventListener: () => {},
                update: () => Promise.resolve()
            })
        };

        try {
            window.eval(pwaSrc);
            window.dispatchEvent(new window.Event('load'));
            await new Promise(r => setTimeout(r, 10));

            assert.ok(controllerChangeCb, 'controllerchange listener should be registered');
            controllerChangeCb();

            assert.strictEqual(reloadCalled, true, 'window.location.reload should be called on controller change');
        } finally {
            dom.window.close();
        }
    });
});

test('sw.js - Pre-cache Manifest Exclusions and On-Demand Caching', async (t) => {
    const swPath = path.resolve(__dirname, '..', '..', '..', 'sw.js');
    const swSrc = fs.readFileSync(swPath, 'utf-8');

    function loadServiceWorker(customGlobals = {}) {
        const listeners = {};
        const sandbox = {
            self: {
                addEventListener: (type, handler) => {
                    listeners[type] = handler;
                },
                clients: {
                    claim: () => Promise.resolve()
                },
                skipWaiting: () => {}
            },
            ...customGlobals
        };
        vm.runInNewContext(`${swSrc}\nglobalThis.__ASSETS = ASSETS;\nglobalThis.__CACHE_NAME = CACHE_NAME;`, sandbox);
        return {
            assets: sandbox.__ASSETS,
            cacheName: sandbox.__CACHE_NAME,
            listeners
        };
    }

    await t.test('excludes alpha/, crediter images, and heavy xlsx vendor bundle from initial pre-cache ASSETS', () => {
        const { assets, cacheName } = loadServiceWorker();

        assert.ok(Array.isArray(assets) && assets.length > 0, 'ASSETS should be a non-empty array');
        assert.match(cacheName, /^ednum-[0-9a-f]{8}$/, 'CACHE_NAME should carry an 8-char SHA-256 hash');

        for (const entry of assets) {
            assert.strictEqual(
                entry.startsWith('./alpha/'),
                false,
                `Alpha asset should not be pre-cached: ${entry}`
            );
            assert.strictEqual(
                entry.startsWith('./assets/img/crediter/'),
                false,
                `Crediter image asset should not be pre-cached: ${entry}`
            );
        }

        assert.strictEqual(
            assets.includes('./assets/js/vendor/xlsx.full.min.js'),
            false,
            'xlsx.full.min.js (861 KB) should be excluded from initial pre-cache'
        );
    });

    await t.test('retains essential portal, core JS, and production webapps in ASSETS', () => {
        const { assets } = loadServiceWorker();
        const requiredAssets = [
            './',
            './index.html',
            './indexC1.html',
            './manifest.json',
            './assets/js/pwa.js',
            './assets/js/theme.js',
            './assets/js/roster-import.js',
            './webapps/simulateur_automate.html',
            './webapps/teacher/anonymiseur.html',
            './webapps/teacher/tirage.html'
        ];

        for (const reqAsset of requiredAssets) {
            assert.strictEqual(
                assets.includes(reqAsset),
                true,
                `Essential asset should be present in ASSETS: ${reqAsset}`
            );
        }
    });

    await t.test('caches xlsx.full.min.js dynamically on first teacher-tool fetch and serves it offline', async () => {
        const cacheStore = new Map();
        let networkOnline = true;
        const xlsxUrl = './assets/js/vendor/xlsx.full.min.js';

        const { listeners } = loadServiceWorker({
            caches: {
                match: (req) => Promise.resolve(cacheStore.get(req)),
                open: () => Promise.resolve({
                    put: (req, res) => {
                        cacheStore.set(req, res);
                        return Promise.resolve();
                    }
                })
            },
            fetch: () => {
                if (!networkOnline) {
                    return Promise.reject(new Error('Network offline'));
                }
                const response = {
                    status: 200,
                    type: 'basic',
                    body: 'XLSX_VENDOR_PAYLOAD',
                    clone() {
                        return { ...this };
                    }
                };
                return Promise.resolve(response);
            }
        });

        assert.strictEqual(typeof listeners.fetch, 'function', 'fetch listener should be registered');

        // 1. First request (online): cache miss -> fetched from network and stored in cache
        let firstResponsePromise = null;
        const firstWaitPromises = [];
        listeners.fetch({
            request: xlsxUrl,
            respondWith: (p) => {
                firstResponsePromise = p;
            },
            waitUntil: (p) => {
                firstWaitPromises.push(p);
            }
        });

        const firstResponse = await firstResponsePromise;
        await Promise.all(firstWaitPromises);
        // Allow nested caches.open().then(cache.put) microtask to settle
        await new Promise(r => setTimeout(r, 0));

        assert.strictEqual(firstResponse.body, 'XLSX_VENDOR_PAYLOAD');
        assert.strictEqual(cacheStore.has(xlsxUrl), true, 'xlsx.full.min.js should be cached after first fetch');

        // 2. Subsequent request (offline): cache hit -> served from cache without error
        networkOnline = false;
        let offlineResponsePromise = null;
        const offlineWaitPromises = [];
        listeners.fetch({
            request: xlsxUrl,
            respondWith: (p) => {
                offlineResponsePromise = p;
            },
            waitUntil: (p) => {
                offlineWaitPromises.push(p);
            }
        });

        const offlineResponse = await offlineResponsePromise;
        await Promise.all(offlineWaitPromises);

        assert.strictEqual(offlineResponse.body, 'XLSX_VENDOR_PAYLOAD', 'Cached xlsx.full.min.js should be served offline');
    });
});

test('active webapps - all 35/35 webapps include pwa.js', () => {
    const repoRoot = path.resolve(__dirname, '..', '..', '..');
    const stubRelativePath = 'alpha/webapps/teacher/anonymiseur.html';

    function collectHtmlFiles(dirPath, outList) {
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dirPath, entry.name);
            if (entry.isDirectory()) {
                collectHtmlFiles(fullPath, outList);
            } else if (entry.isFile() && entry.name.endsWith('.html')) {
                const relPath = path.relative(repoRoot, fullPath).replace(/\\/g, '/');
                if (relPath !== stubRelativePath) {
                    outList.push({ relPath, fullPath });
                }
            }
        }
    }

    const activeWebapps = [];
    collectHtmlFiles(path.join(repoRoot, 'webapps'), activeWebapps);
    collectHtmlFiles(path.join(repoRoot, 'alpha', 'webapps'), activeWebapps);

    assert.strictEqual(activeWebapps.length, 35, `Expected 35 active webapps, found ${activeWebapps.length}`);

    const missing = [];
    for (const app of activeWebapps) {
        const html = fs.readFileSync(app.fullPath, 'utf-8');
        if (!/<script\s+[^>]*src=["'][^"']*assets\/js\/pwa\.js["']/.test(html)) {
            missing.push(app.relPath);
        }
    }

    assert.deepStrictEqual(missing, [], `Active webapps missing pwa.js: ${missing.join(', ')}`);
});
