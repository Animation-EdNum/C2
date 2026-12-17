/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const test = require('node:test');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

const htmlPath = path.resolve(__dirname, '../../../alpha/webapps/teacher/tableau_blanc.html');
const htmlSrc = fs.readFileSync(htmlPath, 'utf-8');
const cssPath = path.resolve(__dirname, '../../../alpha/assets/css/tableau_blanc.css');
const cssSrc = fs.readFileSync(cssPath, 'utf-8');
const jsPath = path.resolve(__dirname, '../../../alpha/assets/js/tableau_blanc.js');
const jsSrc = fs.readFileSync(jsPath, 'utf-8');

function createMockCanvasContext() {
    const noop = () => { };
    return {
        save: noop,
        restore: noop,
        scale: noop,
        translate: noop,
        rotate: noop,
        setTransform: noop,
        beginPath: noop,
        closePath: noop,
        moveTo: noop,
        lineTo: noop,
        bezierCurveTo: noop,
        quadraticCurveTo: noop,
        ellipse: noop,
        arc: noop,
        rect: noop,
        roundRect: noop,
        clip: noop,
        fill: noop,
        stroke: noop,
        fillRect: noop,
        strokeRect: noop,
        fillText: noop,
        drawImage: noop,
        setLineDash: noop,
        measureText: (txt) => ({ width: String(txt || '').length * 10 }),
        fillStyle: '#000000',
        strokeStyle: '#000000',
        lineWidth: 2,
        lineCap: 'round',
        lineJoin: 'round',
        globalAlpha: 1,
        font: '20px Outfit',
        textAlign: 'center',
        textBaseline: 'middle',
        shadowColor: 'transparent',
        shadowBlur: 0,
        shadowOffsetY: 0
    };
}

function setupDOM() {
    const dom = new JSDOM(htmlSrc, {
        runScripts: 'dangerously',
        url: 'http://localhost/alpha/webapps/teacher/tableau_blanc.html'
    });
    const win = dom.window;

    win.HTMLCanvasElement.prototype.getContext = function () {
        return createMockCanvasContext();
    };
    win.HTMLCanvasElement.prototype.getBoundingClientRect = function () {
        return { left: 0, top: 0, width: 1200, height: 720, right: 1200, bottom: 720 };
    };
    win.HTMLCanvasElement.prototype.toBlob = function (cb) {
        cb(new win.Blob(['mock-png'], { type: 'image/png' }));
    };
    win.HTMLCanvasElement.prototype.toDataURL = function () {
        return 'data:image/png;base64,AAAA';
    };
    const workspace = win.document.getElementById('main-content');
    if (workspace) {
        workspace.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1200, height: 720, right: 1200, bottom: 720 });
    }

    win.URL.createObjectURL = () => 'blob:mock-url';
    win.URL.revokeObjectURL = () => { };
    win.eval(jsSrc);
    return new Promise((resolve) => {
        setTimeout(() => resolve(win), 80);
    });
}

test('tableau_blanc.html - structure, engine, tools, pages and export', async (t) => {
    let win;
    let engine;

    t.beforeEach(async () => {
        win = await setupDOM();
        engine = win.WhiteboardEngine;
        assert.ok(engine, 'WhiteboardEngine should be exposed on window');
    });

    t.afterEach(() => {
        if (win) {
            win.close();
        }
    });

    await t.test('1. Header, badges, footer links and toast hygiene', () => {
        const backBtn = win.document.querySelector('.header-back-btn');
        assert.ok(backBtn, 'Header back button must exist');
        assert.strictEqual(backBtn.getAttribute('href'), '../../../index.html#teachers');

        const title = win.document.querySelector('h1');
        assert.ok(title.textContent.includes('Tableau blanc'));
        assert.ok(title.textContent.includes('Outil enseignant'));
        assert.ok(title.textContent.includes('Alpha'));

        const footer = win.document.querySelector('footer');
        assert.ok(footer, 'Footer must exist');
        assert.ok(footer.innerHTML.includes('../../../mentions-legales.html'));
        assert.strictEqual(win.document.getElementById('toast-container'), null, 'Must rely on shared toast.js without legacy #toast-container');
    });

    await t.test('2. Adding shapes, sticky note, freehand pen, and bound connector updates', () => {
        const rect = engine.addElement({ type: 'rect', x: 100, y: 100, width: 140, height: 80 });
        const diamond = engine.addElement({ type: 'diamond', x: 320, y: 100, width: 120, height: 80 });
        const ellipse = engine.addElement({ type: 'ellipse', x: 500, y: 100, width: 100, height: 80 });
        const sticky = engine.addElement({ type: 'sticky', x: 100, y: 240, width: 200, height: 160, text: 'Note TBI' });
        const pen = engine.addElement({ type: 'pen', x: 40, y: 40, points: [[0, 0], [18, 12], [42, 20]] });

        assert.ok(rect && diamond && ellipse && sticky && pen);
        assert.strictEqual(engine.getActivePage().elements.length, 5);

        const arrow = engine.addElement({
            type: 'arrow',
            x: rect.x + rect.width,
            y: rect.y + rect.height / 2,
            points: [[0, 0], [80, 0]],
            startBinding: { elementId: rect.id, side: 'right' },
            endBinding: { elementId: diamond.id, side: 'left' }
        });
        assert.ok(arrow);

        // Moving bound rect updates arrow start endpoint
        rect.x += 45;
        rect.y += 20;
        engine.updateBoundConnectors();
        assert.strictEqual(arrow.x, rect.x + rect.width);
        assert.strictEqual(arrow.y, rect.y + rect.height / 2);
        assert.strictEqual(arrow.x + arrow.points[1][0], diamond.x);
    });

    await t.test('3. Switching renderStyle and school backgrounds', () => {
        const rect = engine.addElement({ type: 'rect', x: 50, y: 50, width: 120, height: 70 });
        assert.strictEqual(rect.renderStyle, 'sketch');

        engine.selectedIds = new Set([rect.id]);
        engine.setRenderStyle('clean');
        assert.strictEqual(rect.renderStyle, 'clean');

        for (const bg of ['plain', 'dots', 'grid', 'lined']) {
            engine.setBackground(bg);
            assert.strictEqual(engine.getActivePage().background, bg);
        }
    });

    await t.test('4. Multi-page deck lifecycle and single-page guard', () => {
        assert.strictEqual(engine.state.pages.length, 1);
        assert.strictEqual(engine.deletePage(), false, 'Cannot delete the sole remaining page');

        engine.addElement({ type: 'rect', x: 20, y: 20, width: 80, height: 60 });
        engine.addPage();
        assert.strictEqual(engine.state.pages.length, 2);
        assert.strictEqual(engine.state.activePageIndex, 1);
        assert.strictEqual(engine.getActivePage().elements.length, 0);

        engine.switchPage(0);
        assert.strictEqual(engine.state.activePageIndex, 0);
        assert.strictEqual(engine.getActivePage().elements.length, 1);

        engine.duplicatePage();
        assert.strictEqual(engine.state.pages.length, 3);
        assert.strictEqual(engine.getActivePage().elements.length, 1);

        assert.strictEqual(engine.deletePage(), true);
        assert.strictEqual(engine.state.pages.length, 2);
    });

    await t.test('5. Undo / Redo history and clearPage recovery', () => {
        engine.addElement({ type: 'rect', x: 10, y: 10, width: 100, height: 60 });
        engine.addElement({ type: 'ellipse', x: 180, y: 10, width: 90, height: 60 });
        assert.strictEqual(engine.getActivePage().elements.length, 2);

        assert.strictEqual(engine.undo(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 1);

        assert.strictEqual(engine.redo(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 2);

        assert.strictEqual(engine.clearPage(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 0);
        assert.strictEqual(engine.undo(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 2);
    });

    await t.test('6. JSON export/import validation and XML-safe SVG export', () => {
        engine.addElement({
            type: 'text',
            x: 60,
            y: 60,
            width: 220,
            height: 50,
            text: 'Algorithme <A & B>'
        });

        const svg = engine.exportSVG();
        assert.ok(svg.startsWith('<?xml version="1.0"'));
        assert.ok(svg.includes('<svg xmlns="http://www.w3.org/2000/svg"'));
        assert.ok(svg.includes('Algorithme &lt;A &amp; B&gt;'), 'SVG text must escape special XML characters');

        const exported = engine.exportJSON();
        engine.clearPage();
        assert.strictEqual(engine.importJSON(exported), true);
        assert.strictEqual(engine.getActivePage().elements.length, 1);
        assert.strictEqual(engine.getActivePage().elements[0].text, 'Algorithme <A & B>');

        assert.strictEqual(engine.importJSON('{"invalid":true}'), false, 'Invalid schema must be rejected');

        // Reject unsafe image data URL protocol
        const badImg = JSON.stringify({
            pages: [{ elements: [{ type: 'image', x: 0, y: 0, width: 50, height: 50, dataUrl: 'javascript:alert(1)' }] }]
        });
        assert.strictEqual(engine.importJSON(badImg), true);
        assert.strictEqual(engine.getActivePage().elements.length, 0, 'Unsafe image URL must be stripped');
    });

    await t.test('7. LocalStorage persistence and window.__onResetApp()', () => {
        engine.addElement({ type: 'rect', x: 15, y: 15, width: 90, height: 90 });
        engine.saveNow();

        const stored = win.localStorage.getItem('c2_tableau_blanc_v1');
        assert.ok(stored && stored.includes('"type":"rect"') || stored.includes('"type": "rect"'));

        win.__onResetApp();
        assert.strictEqual(engine.state.pages.length, 1);
        assert.strictEqual(engine.getActivePage().elements.length, 0);
        assert.strictEqual(win.localStorage.getItem('c2_tableau_blanc_v1'), null);
    });

    await t.test('8. Curved and elbow connectors, midpoint bend handle, double-click straighten, and SVG/JSON round-trip', () => {
        const routingGroup = win.document.getElementById('wbPropLineRouting');
        assert.ok(routingGroup, '#wbPropLineRouting inspector group must exist');

        const rectA = engine.addElement({ type: 'rect', x: 80, y: 120, width: 120, height: 70 });
        const rectB = engine.addElement({ type: 'rect', x: 340, y: 200, width: 120, height: 70 });

        engine.selectedIds = new Set([rectA.id]);
        engine.syncInspectorUi();
        assert.strictEqual(routingGroup.hidden, true, 'Routing group must stay hidden when a rectangle is selected');

        engine.selectedIds.clear();
        engine.setTool('arrow');
        assert.strictEqual(routingGroup.hidden, false, 'Routing group must appear when arrow tool is active');

        const arrow = engine.addElement({
            type: 'arrow',
            x: rectA.x + rectA.width,
            y: rectA.y + rectA.height / 2,
            points: [[0, 0], [rectB.x - (rectA.x + rectA.width), (rectB.y + rectB.height / 2) - (rectA.y + rectA.height / 2)]],
            startBinding: { elementId: rectA.id, side: 'right' },
            endBinding: { elementId: rectB.id, side: 'left' }
        });
        assert.strictEqual(arrow.lineRouting, 'straight');
        assert.strictEqual(arrow.curveOffset, null);

        engine.setTool('select');
        engine.selectedIds = new Set([arrow.id]);
        engine.syncInspectorUi();
        assert.strictEqual(routingGroup.hidden, false, 'Routing group must appear when an arrow is selected');

        // Dragging midpoint handle bends a straight arrow into curved
        const midX = arrow.x + arrow.points[1][0] / 2;
        const midY = arrow.y + arrow.points[1][1] / 2;
        assert.strictEqual(engine.hitTestResizeHandle(arrow, midX, midY), 'midpoint');

        engine.handlePointerDown({ button: 0, pointerType: 'mouse', pointerId: 1, clientX: midX, clientY: midY });
        engine.handlePointerMove({ pointerType: 'mouse', pointerId: 1, clientX: midX, clientY: midY - 60 });
        engine.handlePointerUp({ pointerType: 'mouse', pointerId: 1, clientX: midX, clientY: midY - 60 });

        assert.strictEqual(arrow.lineRouting, 'curved');
        assert.deepStrictEqual(Array.from(arrow.curveOffset), [0, -60]);

        const curvedSvg = engine.exportSVG();
        assert.ok(/<path d="M [^"]+ Q [^"]+"/.test(curvedSvg), 'Curved arrow SVG must use quadratic Bezier <path>');

        // Double-clicking midpoint handle resets arrow back to straight
        engine.handleDoubleClick({ clientX: midX, clientY: midY - 60 });
        assert.strictEqual(arrow.lineRouting, 'straight');
        assert.strictEqual(arrow.curveOffset, null);

        // Switching to elbow routing via applyProperty emits 4-vertex orthogonal polyline
        engine.applyProperty('lineRouting', 'elbow');
        assert.strictEqual(arrow.lineRouting, 'elbow');
        const elbowSvg = engine.exportSVG();
        const polyMatch = elbowSvg.match(/<polyline points="([^"]+)"/);
        assert.ok(polyMatch, 'Elbow arrow SVG must emit a <polyline>');
        assert.strictEqual(polyMatch[1].trim().split(/\s+/).length, 4, 'Elbow polyline must have 4 vertices');

        // Bound connector preserves routing & curveOffset when attached shape moves
        engine.applyProperty('lineRouting', 'curved');
        arrow.curveOffset = [15, -45];
        rectA.x += 30;
        engine.updateBoundConnectors();
        assert.strictEqual(arrow.x, rectA.x + rectA.width);
        assert.strictEqual(arrow.lineRouting, 'curved');
        assert.deepStrictEqual(Array.from(arrow.curveOffset), [15, -45]);

        // JSON export/import round-trip preserves lineRouting and curveOffset
        const exported = engine.exportJSON();
        engine.clearPage();
        assert.strictEqual(engine.importJSON(exported), true);
        const restoredArrow = engine.getActivePage().elements.find(el => el.type === 'arrow');
        assert.ok(restoredArrow);
        assert.strictEqual(restoredArrow.lineRouting, 'curved');
        assert.deepStrictEqual(Array.from(restoredArrow.curveOffset), [15, -45]);
    });

    await t.test('9. Port-normal elbow routing respects entry/exit faces (right->top, right->right, backtracking)', () => {
        const parsePolyPts = (svg) => {
            const matches = Array.from(svg.matchAll(/<polyline points="([^"]+)"/g));
            assert.ok(matches.length >= 2, 'Expected connector polyline + arrowhead polyline in SVG');
            const bodyPts = matches[0][1].trim().split(/\s+/).map(s => s.split(',').map(Number));
            const headPts = matches[1][1].trim().split(/\s+/).map(s => s.split(',').map(Number));
            return { bodyPts, headPts };
        };

        // Case 1: right -> top (Box B down-right of Box A) -> 3-point L-bend arriving downward
        engine.clearPage();
        const boxA = engine.addElement({ type: 'rect', x: 100, y: 120, width: 150, height: 80 });
        const boxB = engine.addElement({ type: 'rect', x: 400, y: 260, width: 220, height: 140 });
        const rtArrow = engine.addElement({
            type: 'arrow',
            x: boxA.x + boxA.width,
            y: boxA.y + boxA.height / 2,
            points: [[0, 0], [(boxB.x + boxB.width / 2) - (boxA.x + boxA.width), boxB.y - (boxA.y + boxA.height / 2)]],
            startBinding: { elementId: boxA.id, side: 'right' },
            endBinding: { elementId: boxB.id, side: 'top' },
            lineRouting: 'elbow'
        });
        assert.ok(rtArrow);
        const rt = parsePolyPts(engine.exportSVG());
        assert.strictEqual(rt.bodyPts.length, 3, 'right->top L-bend must have 3 vertices');
        assert.strictEqual(rt.bodyPts[1][0], boxB.x + boxB.width / 2, 'L corner X must align above target top center');
        assert.strictEqual(rt.bodyPts[1][1], boxA.y + boxA.height / 2, 'L corner Y must exit horizontally from source right');
        // Arrowhead wings must sit ABOVE the top border (pointing straight DOWN)
        assert.ok(rt.headPts[0][1] < boxB.y && rt.headPts[2][1] < boxB.y, 'right->top arrowhead must point downward from above');

        // Case 2: right -> right (Box B down-right of Box A) -> wraps outside right edge and arrives leftward
        engine.clearPage();
        const rA = engine.addElement({ type: 'rect', x: 100, y: 120, width: 150, height: 80 });
        const rB = engine.addElement({ type: 'rect', x: 400, y: 260, width: 220, height: 140 });
        const rrArrow = engine.addElement({
            type: 'arrow',
            x: rA.x + rA.width,
            y: rA.y + rA.height / 2,
            points: [[0, 0], [(rB.x + rB.width) - (rA.x + rA.width), (rB.y + rB.height / 2) - (rA.y + rA.height / 2)]],
            startBinding: { elementId: rA.id, side: 'right' },
            endBinding: { elementId: rB.id, side: 'right' },
            lineRouting: 'elbow'
        });
        assert.ok(rrArrow);
        const rr = parsePolyPts(engine.exportSVG());
        assert.strictEqual(rr.bodyPts.length, 4, 'right->right must have 4 vertices');
        assert.ok(rr.bodyPts[1][0] > rB.x + rB.width, 'bridge X must lie strictly outside right edge of Box B');
        assert.ok(rr.bodyPts[2][0] > rB.x + rB.width, 'second bridge corner must stay outside Box B');
        // Arrowhead wings must sit RIGHT of the right border (pointing LEFT)
        assert.ok(rr.headPts[0][0] > rB.x + rB.width && rr.headPts[2][0] > rB.x + rB.width, 'right->right arrowhead must point leftward from right');

        // Case 3: right -> left backtracking (target box to the left of source box) -> wraps cleanly around (> 4 pts)
        engine.clearPage();
        const bSrc = engine.addElement({ type: 'rect', x: 420, y: 140, width: 140, height: 80 });
        const bDst = engine.addElement({ type: 'rect', x: 120, y: 260, width: 140, height: 80 });
        engine.addElement({
            type: 'arrow',
            x: bSrc.x + bSrc.width,
            y: bSrc.y + bSrc.height / 2,
            points: [[0, 0], [bDst.x - (bSrc.x + bSrc.width), (bDst.y + bDst.height / 2) - (bSrc.y + bSrc.height / 2)]],
            startBinding: { elementId: bSrc.id, side: 'right' },
            endBinding: { elementId: bDst.id, side: 'left' },
            lineRouting: 'elbow'
        });
        const rl = parsePolyPts(engine.exportSVG());
        assert.ok(rl.bodyPts.length > 4, 'backtracking right->left must wrap around with >4 vertices');
        assert.ok(rl.bodyPts[1][0] > bSrc.x + bSrc.width, 'must exit rightward first');
        assert.ok(rl.bodyPts[rl.bodyPts.length - 2][0] < bDst.x, 'must approach left port from the left');
        assert.ok(rl.headPts[0][0] < bDst.x && rl.headPts[2][0] < bDst.x, 'backtracking right->left arrowhead must point rightward');
    });

    await t.test('10. No laser pointer tool, eraser SVG icon, and distinct highlighter widths (Fin/Moyen/Epais)', () => {
        assert.strictEqual(win.document.querySelector('[data-tool="laser"]'), null, 'Laser tool button must be removed');
        const eraserSvg = win.document.querySelector('[data-tool="eraser"] svg');
        assert.ok(eraserSvg, 'Eraser button must use an inline SVG icon');
        assert.strictEqual(win.document.querySelector('[data-tool="eraser"] [data-fa="delete-left"]'), null);

        engine.clearPage();
        for (const [idx, val] of ['2', '4', '7'].entries()) {
            engine.selectedIds.clear();
            engine.setTool('highlighter');
            engine.applyProperty('strokeWidth', val);
            const hl = engine.addElement({
                type: 'highlighter',
                x: 100,
                y: 120 + idx * 60,
                points: [[0, 0], [180, 0]]
            });
            assert.strictEqual(hl.strokeWidth, Number(val), 'Highlighter must store selected width value');
        }

        const svg = engine.exportSVG();
        const hlPaths = Array.from(svg.matchAll(/<path [^>]*stroke-opacity="0\.36"[^>]*>/g)).map(m => Number(m[0].match(/stroke-width="(\d+)"/)[1]));
        assert.deepStrictEqual(hlPaths, [12, 22, 36], 'Highlighter rendered/SVG stroke widths must be distinctly 12, 22, 36');
    });

    await t.test('11. Modern 6x2 color palettes and custom color picker with single undo', () => {
        const strokeButtons = win.document.querySelectorAll('#wbStrokeSwatches .wb-swatch:not(.wb-swatch-custom)');
        const strokeCustom = win.document.querySelector('#wbStrokeSwatches .wb-swatch-custom');
        const fillButtons = win.document.querySelectorAll('#wbFillSwatches .wb-swatch:not(.wb-swatch-custom)');
        const fillCustom = win.document.querySelector('#wbFillSwatches .wb-swatch-custom');

        assert.strictEqual(strokeButtons.length, 11, 'Stroke palette must contain 11 preset swatches');
        assert.ok(strokeCustom, 'Stroke palette must include a 12th custom color picker swatch');
        assert.strictEqual(fillButtons.length, 11, 'Fill palette must contain 11 preset swatches');
        assert.ok(fillCustom, 'Fill palette must include a 12th custom color picker swatch');

        // Regression guard against base.css `button { min-width: 44px; min-height: 44px; }` overflow
        const inspectorBlock = cssSrc.match(/\.wb-inspector\s*\{[\s\S]*?\}/);
        const swatchBlock = cssSrc.match(/\.wb-swatch\s*\{[\s\S]*?\}/);
        const segBtnBlock = cssSrc.match(/\.wb-seg-btn\s*\{[\s\S]*?\}/);
        assert.ok(inspectorBlock && /overflow-x:\s*hidden/.test(inspectorBlock[0]), '.wb-inspector must enforce overflow-x: hidden');
        assert.ok(swatchBlock && /min-width:\s*0/.test(swatchBlock[0]) && /min-height:\s*0/.test(swatchBlock[0]), '.wb-swatch must override base.css min-width/min-height');
        assert.ok(segBtnBlock && /min-width:\s*0/.test(segBtnBlock[0]) && /min-height:\s*0/.test(segBtnBlock[0]), '.wb-seg-btn must override base.css min-width/min-height');

        const rect = engine.addElement({ type: 'rect', x: 50, y: 50, width: 140, height: 90 });
        engine.selectedIds = new Set([rect.id]);

        assert.strictEqual(engine.setCustomColor('strokeColor', '#12ab56'), true);
        assert.strictEqual(engine.setCustomColor('fillColor', '#ff88cc'), true);
        assert.strictEqual(rect.strokeColor, '#12ab56');
        assert.strictEqual(rect.fillColor, '#ff88cc');
        assert.strictEqual(strokeCustom.classList.contains('active'), true);
        assert.strictEqual(fillCustom.classList.contains('active'), true);

        const svg = engine.exportSVG();
        assert.ok(svg.includes('#12ab56'), 'SVG export must use custom stroke color');
        assert.ok(svg.includes('#ff88cc'), 'SVG export must use custom fill color');

        const exported = engine.exportJSON();
        engine.clearPage();
        assert.strictEqual(engine.importJSON(exported), true);
        const restored = engine.getActivePage().elements.find(el => el.type === 'rect');
        assert.strictEqual(restored.strokeColor, '#12ab56');
        assert.strictEqual(restored.fillColor, '#ff88cc');

        // Re-select restored shape after importJSON (which clears selectedIds), then test single undo
        engine.selectedIds = new Set([restored.id]);
        assert.strictEqual(engine.setCustomColor('fillColor', '#00aaff'), true);
        assert.strictEqual(engine.getActivePage().elements.find(el => el.type === 'rect').fillColor, '#00aaff');
        assert.strictEqual(engine.undo(), true);
        assert.strictEqual(engine.getActivePage().elements.find(el => el.type === 'rect').fillColor, '#ff88cc');
    });

    await t.test('12. Curtain (4 edges) and answer cover patches (without spotlight)', () => {
        const curtainOverlay = win.document.getElementById('wbCurtainOverlay');
        const curtainShade = win.document.getElementById('wbCurtainShade');
        assert.strictEqual(curtainOverlay.hidden, true);
        assert.strictEqual(win.document.getElementById('wbSpotlightOverlay'), null, 'Spotlight overlay must be removed (YAGNI)');
        assert.strictEqual(typeof engine.toggleSpotlight, 'undefined', 'Spotlight engine methods must be removed (YAGNI)');

        engine.toggleCurtain(true);
        assert.strictEqual(curtainOverlay.hidden, false);
        engine.setCurtainBounds({ top: 0.2, left: 0.1, right: 0.85, bottom: 0.9 });
        assert.strictEqual(parseFloat(curtainShade.style.top), 20);
        assert.strictEqual(parseFloat(curtainShade.style.left), 10);
        engine.resetCurtain();
        assert.strictEqual(parseFloat(curtainShade.style.top), 0);
        engine.toggleCurtain(false);
        assert.strictEqual(curtainOverlay.hidden, true);

        // Cover patches: add, reveal/hide, remove, clearAllMasks
        const cover = engine.addCoverPatch({ x: 100, y: 120, width: 200, height: 100 });
        assert.strictEqual(win.document.querySelectorAll('#wbCoversLayer .wb-cover-patch').length, 1);
        assert.strictEqual(win.document.getElementById('wbMaskBtn').classList.contains('active'), true);
        assert.strictEqual(engine.toggleCoverReveal(cover.id), true);
        assert.strictEqual(win.document.querySelector('#wbCoversLayer .wb-cover-patch').classList.contains('is-revealed'), true);
        assert.strictEqual(engine.removeCoverPatch(cover.id), true);
        assert.strictEqual(win.document.querySelectorAll('#wbCoversLayer .wb-cover-patch').length, 0);

        engine.addCoverPatch();
        engine.clearAllMasks();
        assert.strictEqual(win.document.querySelectorAll('#wbCoversLayer .wb-cover-patch').length, 0);
        assert.strictEqual(win.document.getElementById('wbMaskBtn').classList.contains('active'), false);
    });

    await t.test('13. 5 corner teacher widgets (without bareme) and __onResetApp cleanup', () => {
        const menuIds = Array.from(win.document.querySelectorAll('#wbWidgetsPopover [data-widget]'))
            .map(el => el.dataset.widget);
        assert.deepStrictEqual(menuIds, ['timer', 'tirage', 'roue', 'qrcode', 'groupes']);
        assert.strictEqual(menuIds.includes('bareme'), false, 'Barème must not be included in whiteboard widgets');

        const w = engine.openWidget('timer');
        assert.ok(w && w.iframe);
        assert.ok(w.iframe.getAttribute('src').includes('time_timer.html?embed=1'));
        assert.strictEqual(win.document.querySelectorAll('#wbWidgetsLayer .wb-widget-win').length, 1);

        assert.strictEqual(engine.toggleMinimizeWidget('timer'), true);
        assert.strictEqual(w.el.classList.contains('is-minimized'), true);
        assert.ok(win.document.querySelector('#wbWidgetsLayer iframe'), 'Minimizing must keep iframe mounted so timer keeps ticking');

        assert.strictEqual(engine.snapWidgetToCorner('timer', 'top-left'), true);
        assert.strictEqual(w.x, 16);

        engine.toggleCurtain(true);
        engine.addCoverPatch();
        win.__onResetApp();

        assert.strictEqual(win.document.querySelectorAll('#wbWidgetsLayer .wb-widget-win').length, 0);
        assert.strictEqual(win.document.getElementById('wbCurtainOverlay').hidden, true);
        assert.strictEqual(win.document.querySelectorAll('#wbCoversLayer .wb-cover-patch').length, 0);
    });

    await t.test('14. Bottom toolbar positioning and writing-tools-first order', () => {
        const toolbarBlock = cssSrc.match(/\.wb-toolbar\s*\{[\s\S]*?\}/);
        const pagesBlock = cssSrc.match(/\.wb-pages-bar\s*\{[\s\S]*?\}/);
        assert.ok(toolbarBlock && /bottom:\s*16px/.test(toolbarBlock[0]), '.wb-toolbar must be anchored at bottom');
        assert.ok(toolbarBlock && !/\btop:\s*16px/.test(toolbarBlock[0]), '.wb-toolbar must not be anchored at top');
        assert.ok(pagesBlock && /top:\s*16px/.test(pagesBlock[0]), '.wb-pages-bar must move to top-center');

        const toolOrder = Array.from(win.document.querySelectorAll('.wb-toolbar [data-tool]'))
            .map(el => el.dataset.tool);
        assert.deepStrictEqual(
            toolOrder,
            ['pen', 'highlighter', 'text', 'eraser', 'select', 'hand', 'rect', 'diamond', 'ellipse', 'arrow', 'line', 'sticky'],
            'Writing tools (pen, highlighter, text, eraser) must come first in the toolbar'
        );

        // Numeric shortcuts match the new writing-first order
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '1', bubbles: true }));
        assert.strictEqual(engine.activeTool, 'pen');
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '2', bubbles: true }));
        assert.strictEqual(engine.activeTool, 'highlighter');
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '3', bubbles: true }));
        assert.strictEqual(engine.activeTool, 'text');
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '4', bubbles: true }));
        assert.strictEqual(engine.activeTool, 'eraser');
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '5', bubbles: true }));
        assert.strictEqual(engine.activeTool, 'select');

        // Dynamic widget corner inset clears raised bottom islands on narrow viewports (< 1180px)
        const bottomLeft = win.document.querySelector('.wb-bottom-left');
        const bottomRight = win.document.querySelector('.wb-bottom-right');
        bottomLeft.getBoundingClientRect = () => ({ left: 16, right: 279, top: 602, bottom: 648, width: 263, height: 46 });
        bottomRight.getBoundingClientRect = () => ({ left: 850, right: 991, top: 602, bottom: 648, width: 141, height: 46 });
        const insets = engine.getWidgetSafeInsets();
        assert.strictEqual(insets.bottom, 130, 'Bottom inset must clear raised bottom islands (720 - 602 + 12)');
        const pos = engine.computeCornerPosition('bottom-left', 340, 320, 16);
        assert.ok(pos.y + 320 <= 602, 'Bottom-snapped widget must not overlap raised .wb-bottom-left island');

        // Single-source TOOLS generates shortcuts modal and static buttons mirror aria-label to data-tooltip
        const shortcutRows = win.document.querySelectorAll('#wbShortcutsGrid .wb-shortcut-row');
        assert.strictEqual(shortcutRows.length, 19, 'Shortcuts grid must list all 14 toolbar entries + 5 global rows');
        assert.strictEqual(win.document.getElementById('wbUndoBtn').getAttribute('data-tooltip'), 'Annuler (Ctrl+Z)');
        assert.strictEqual(win.document.querySelector('[data-tool="pen"]').getAttribute('data-tooltip'), 'Crayon (P / 1)');
    });

    await t.test('15. Text tool prevents canvas focus steal and dotted stroke renders circular dots', () => {
        // Text tool calls preventDefault() on pointerdown so <canvas tabindex="0"> does not steal focus from #wbTextEditor
        engine.clearPage();
        engine.setTool('text');
        let prevented = false;
        engine.handlePointerDown({
            button: 0,
            pointerType: 'mouse',
            pointerId: 1,
            clientX: 300,
            clientY: 220,
            preventDefault: () => { prevented = true; }
        });
        assert.strictEqual(prevented, true, 'Text tool pointerdown must call preventDefault() to keep editor focused');
        const editor = win.document.getElementById('wbTextEditor');
        assert.strictEqual(editor.hidden, false, 'Text editor must stay open after clicking with text tool');
        editor.value = 'Bonjour classe';
        engine.commitTextEditor();
        const textEl = engine.getActivePage().elements.find(el => el.type === 'text');
        assert.ok(textEl && textEl.text === 'Bonjour classe', 'Typed text must be saved on commit');

        // Dotted stroke emits near-zero dash with round linecap (true circular dots) in SVG export
        engine.addElement({
            type: 'line',
            x: 100,
            y: 100,
            points: [[0, 0], [200, 0]],
            strokeWidth: 4,
            strokeDash: 'dotted'
        });
        const svg = engine.exportSVG();
        assert.ok(svg.includes('stroke-dasharray="0.01 10"'), 'Dotted line SVG must emit 0.01 dash length for true round dots');
        assert.ok(svg.includes('stroke-linecap="round"'), 'Dotted line SVG must enforce round linecap');
    });

    await t.test('16. Font family bounds/live editor sync, pen dblclick guard, exclusive popovers, lock guard and eraser binding cleanup', () => {
        // Switching fontFamily on an active text editor updates live style without closing, and recomputes text bounds
        engine.clearPage();
        const txt = engine.addElement({ type: 'text', x: 100, y: 100, width: 140, height: 44, text: 'Bonjour DYS', fontFamily: 'school' });
        engine.selectedIds = new Set([txt.id]);
        engine.openTextEditor(txt);
        const editor = win.document.getElementById('wbTextEditor');
        engine.applyProperty('fontFamily', 'dys');
        assert.strictEqual(txt.fontFamily, 'dys');
        assert.ok(editor.style.fontFamily.includes('OpenDyslexic'), 'Open text editor must live-update to OpenDyslexic');
        engine.commitTextEditor();

        // Locked elements ignore applyProperty edits
        txt.locked = true;
        engine.selectedIds = new Set([txt.id]);
        engine.applyProperty('fontFamily', 'code');
        assert.strictEqual(txt.fontFamily, 'dys', 'Locked element must not be modified by applyProperty');
        txt.locked = false;

        // Double-click while Pen tool is active must NOT open text editor or switch tool
        engine.setTool('pen');
        engine.handleDoubleClick({ clientX: 500, clientY: 400 });
        assert.strictEqual(engine.activeTool, 'pen');
        assert.strictEqual(editor.hidden, true);

        // Opening a top popover closes any open bottom popover
        win.document.getElementById('wbMaskBtn').click();
        assert.strictEqual(win.document.getElementById('wbMaskPopover').hidden, false);
        win.document.getElementById('wbBgBtn').click();
        assert.strictEqual(win.document.getElementById('wbBgPopover').hidden, false);
        assert.strictEqual(win.document.getElementById('wbMaskPopover').hidden, true);
        assert.strictEqual(win.document.getElementById('wbMaskBtn').getAttribute('aria-expanded'), 'false');

        // Sticky editor adds .is-sticky class so dark mode preserves yellow sticky readability
        const sticky = engine.addElement({ type: 'sticky', x: 200, y: 200, width: 200, height: 150, text: 'Note' });
        engine.openTextEditor(sticky);
        assert.strictEqual(editor.classList.contains('is-sticky'), true);
        engine.addPage();
        assert.strictEqual(editor.hidden, true, 'addPage must commit and close open text editor');
        assert.strictEqual(editor.classList.contains('is-sticky'), false);

        // Erasing a bound shape clears dangling bindings on attached arrow
        engine.clearPage();
        const box = engine.addElement({ type: 'rect', x: 100, y: 100, width: 120, height: 80 });
        const arrow = engine.addElement({
            type: 'arrow',
            x: 220,
            y: 140,
            points: [[0, 0], [100, 0]],
            startBinding: { elementId: box.id, side: 'right' }
        });
        assert.strictEqual(engine.eraseAt(160, 140), true);
        assert.strictEqual(arrow.startBinding, null, 'Erasing bound shape must clear dangling startBinding');
    });

    await t.test('17. New backgrounds (seyes, millimeter, music, coords), darkness levels and magnetic snapping', () => {
        for (const bg of ['plain', 'dots', 'grid', 'lined', 'seyes', 'millimeter', 'music', 'coords']) {
            engine.setBackground(bg);
            assert.strictEqual(engine.getActivePage().background, bg);
            engine.render();
        }

        // Intensity control clamps to [1, 4], updates active button, and survives JSON export/import
        engine.setBackgroundIntensity(4);
        assert.strictEqual(engine.state.defaults.bgIntensity, 4);
        assert.strictEqual(win.document.querySelector('#wbBgIntensityRow [data-bg-intensity="4"]').classList.contains('active'), true);
        engine.setBackgroundIntensity(99);
        assert.strictEqual(engine.state.defaults.bgIntensity, 4);

        // Snap toggle updates UI & pill
        assert.strictEqual(engine.state.defaults.snapToGrid, false);
        engine.toggleSnapToGrid();
        assert.strictEqual(engine.state.defaults.snapToGrid, true);
        assert.strictEqual(win.document.getElementById('wbSnapPill').textContent, 'ON');
        assert.strictEqual(win.document.getElementById('wbBgBtn').classList.contains('has-snap'), true);

        // Per-background snapping geometry
        const snap = (x, y, bypass) => ({ ...engine.snapPoint(x, y, bypass) });
        engine.setBackground('dots');
        assert.deepStrictEqual(snap(51, 70), { x: 48, y: 72, snapped: true });
        assert.deepStrictEqual(snap(51, 70, true), { x: 51, y: 70, snapped: false }, 'Alt bypass disables snap');

        engine.setBackground('seyes');
        assert.deepStrictEqual(snap(135, 35), { x: 128, y: 32, snapped: true });

        engine.setBackground('millimeter');
        assert.deepStrictEqual(snap(124, 87), { x: 120, y: 90, snapped: true });

        engine.setBackground('music');
        const mSnap = snap(213, 67); // 60 + 6 = 66 (space between line 1 & 2)
        assert.strictEqual(mSnap.x, 213, 'Music snap keeps X free');
        assert.strictEqual(mSnap.y, 66, 'Music snap aligns Y to nearest staff line or space');

        engine.setBackground('coords');
        assert.deepStrictEqual(snap(643, 318), { x: 640, y: 320, snapped: true });

        // Drawing a rectangle with snap active on coords snaps both origin and opposite corner to 40px grid
        engine.clearPage();
        engine.setTool('rect');
        engine.handlePointerDown({ button: 0, pointerType: 'mouse', pointerId: 1, clientX: 603, clientY: 358 });
        engine.handlePointerMove({ pointerType: 'mouse', pointerId: 1, clientX: 722, clientY: 438 });
        engine.handlePointerUp({ pointerType: 'mouse', pointerId: 1, clientX: 722, clientY: 438 });
        const snappedRect = engine.getActivePage().elements.find(el => el.type === 'rect');
        assert.ok(snappedRect);
        assert.strictEqual(snappedRect.x, 600);
        assert.strictEqual(snappedRect.y, 360);
        assert.strictEqual(snappedRect.width, 120);
        assert.strictEqual(snappedRect.height, 80);

        // JSON round-trip preserves bgIntensity, snapToGrid, and new background type
        const exported = engine.exportJSON();
        engine.setBackgroundIntensity(1);
        engine.setSnapToGrid(false);
        engine.setBackground('plain');
        assert.strictEqual(engine.importJSON(exported), true);
        assert.strictEqual(engine.state.defaults.bgIntensity, 4);
        assert.strictEqual(engine.state.defaults.snapToGrid, true);
        assert.strictEqual(engine.getActivePage().background, 'coords');

        // Eraser tool opens contextual inspector with "Effacer les tracés" + "Tout effacer" (both undoable)
        engine.addElement({ type: 'pen', x: 50, y: 50, points: [[0, 0], [40, 20]] });
        engine.addElement({ type: 'highlighter', x: 60, y: 80, points: [[0, 0], [60, 0]] });
        engine.setTool('eraser');
        assert.strictEqual(win.document.getElementById('wbInspector').hidden, false);
        assert.strictEqual(win.document.getElementById('wbPropEraser').hidden, false);
        assert.strictEqual(win.document.getElementById('wbPropStrokeColor').hidden, true);
        const clearInkBtn = win.document.getElementById('wbEraserClearInkBtn');
        const clearAllBtn = win.document.getElementById('wbEraserClearAllBtn');
        assert.strictEqual(clearInkBtn.disabled, false);
        assert.strictEqual(clearAllBtn.disabled, false);

        // Clear annotations removes only pen + highlighter, keeping the snapped rectangle
        clearInkBtn.click();
        assert.strictEqual(engine.getActivePage().elements.length, 1);
        assert.strictEqual(engine.getActivePage().elements[0].type, 'rect');
        assert.strictEqual(clearInkBtn.disabled, true);
        assert.strictEqual(engine.undo(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 3);

        // Clear all removes everything and is undoable
        clearAllBtn.click();
        assert.strictEqual(engine.getActivePage().elements.length, 0);
        assert.strictEqual(clearAllBtn.disabled, true);
        assert.strictEqual(engine.undo(), true);
        assert.strictEqual(engine.getActivePage().elements.length, 3);

        // G shortcut toggles snapToGrid
        const beforeSnap = engine.state.defaults.snapToGrid;
        win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'g', bubbles: true }));
        assert.strictEqual(engine.state.defaults.snapToGrid, !beforeSnap);

        // Shift constrains straight line angle to 0 / 45 / 90 degrees
        engine.setSnapToGrid(false);
        engine.clearPage();
        engine.setTool('line');
        engine.handlePointerDown({ button: 0, pointerType: 'mouse', pointerId: 1, clientX: 200, clientY: 200 });
        engine.handlePointerMove({ pointerType: 'mouse', pointerId: 1, clientX: 350, clientY: 215, shiftKey: true });
        engine.handlePointerUp({ pointerType: 'mouse', pointerId: 1, clientX: 350, clientY: 215, shiftKey: true });
        const hLine = engine.getActivePage().elements.find(el => el.type === 'line');
        assert.ok(hLine && Math.abs(hLine.points[1][1]) < 0.01, 'Shift on nearly horizontal line must snap exactly to 0 deg');

        // Print / PDF button invokes window.print()
        let printed = false;
        win.print = () => { printed = true; };
        win.document.getElementById('wbPrintBtn').click();
        assert.strictEqual(printed, true, '#wbPrintBtn must trigger window.print()');
    });
});
