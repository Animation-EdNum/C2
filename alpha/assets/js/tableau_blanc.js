/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */

(function () {
    'use strict';

    const STORAGE_KEY = 'c2_tableau_blanc_v1';
    const FONT_MAP = {
        school: '"Didact Gothic", "Outfit", sans-serif',
        modern: '"Outfit", sans-serif',
        code: '"JetBrains Mono", monospace',
        dys: '"OpenDyslexic", "Didact Gothic", sans-serif'
    };

    const STROKE_PALETTE = [
        '#0f172a', '#64748b', '#f43f5e', '#f97316', '#eab308', '#10b981',
        '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'
    ];
    const FILL_PALETTE = [
        'transparent', '#fde047', '#fdba74', '#fda4af', '#f9a8d4', '#d8b4fe',
        '#c4b5fd', '#93c5fd', '#67e8f9', '#6ee7b7', '#cbd5e1'
    ];

    const TOOLBAR_GROUPS = [
        [
            { tool: 'pen', key: 'p', digit: '1', hint: '1', icon: 'pen', labelKey: 'tableau_blanc.tool_pen', fallback: 'Crayon' },
            { tool: 'highlighter', key: 'm', digit: '2', hint: '2', icon: 'marker', labelKey: 'tableau_blanc.tool_highlighter', fallback: 'Surligneur' },
            { tool: 'text', key: 't', digit: '3', hint: '3', icon: 'a', labelKey: 'tableau_blanc.tool_text', fallback: 'Texte' },
            { tool: 'eraser', key: 'e', digit: '4', hint: '4', svg: 'eraser', labelKey: 'tableau_blanc.tool_eraser', fallback: 'Gomme' }
        ],
        [
            { tool: 'select', key: 'v', digit: '5', hint: '5', icon: 'hand-pointer', labelKey: 'tableau_blanc.tool_select', fallback: 'Sélectionner' },
            { tool: 'hand', key: 'h', hint: 'H', extraKey: 'Espace', extraKeyDe: 'Leertaste', icon: 'hand', labelKey: 'tableau_blanc.tool_hand', fallback: 'Déplacer la vue' }
        ],
        [
            { tool: 'rect', key: 'r', digit: '6', hint: '6', icon: 'square', labelKey: 'tableau_blanc.tool_rect', fallback: 'Rectangle' },
            { tool: 'diamond', key: 'd', digit: '7', hint: '7', icon: 'diamond', labelKey: 'tableau_blanc.tool_diamond', fallback: 'Losange' },
            { tool: 'ellipse', key: 'o', digit: '8', hint: '8', icon: 'circle', labelKey: 'tableau_blanc.tool_ellipse', fallback: 'Ellipse / Cercle' },
            { tool: 'arrow', key: 'a', digit: '9', hint: '9', icon: 'arrow-right', labelKey: 'tableau_blanc.tool_arrow', fallback: 'Flèche' },
            { tool: 'line', key: 'l', digit: '0', hint: '0', svg: 'line', labelKey: 'tableau_blanc.tool_line', fallback: 'Ligne droite' }
        ],
        [
            { tool: 'sticky', key: 'n', hint: 'N', icon: 'message', labelKey: 'tableau_blanc.tool_sticky', fallback: 'Post-it' },
            { action: 'insert-image', id: 'wbInsertImageBtn', key: 'i', hint: 'I', icon: 'image', labelKey: 'tableau_blanc.tool_image', fallback: 'Insérer une image' }
        ],
        [
            { action: 'lock-tool', id: 'wbLockToolBtn', key: 'q', hint: 'Q', lockIcons: true, labelKey: 'tableau_blanc.tool_lock', fallback: "Garder l'outil actif" }
        ]
    ];

    const TOOLBAR_ITEMS = TOOLBAR_GROUPS.flat();
    const TOOL_KEY_MAP = {};
    for (const spec of TOOLBAR_ITEMS) {
        if (spec.tool) {
            if (spec.key) {
                TOOL_KEY_MAP[spec.key] = spec.tool;
            }
            if (spec.digit) {
                TOOL_KEY_MAP[spec.digit] = spec.tool;
            }
        }
    }

    const EXTRA_SHORTCUT_ROWS = [
        { labelKey: 'tableau_blanc.sc_snap', fallback: 'Magnétiser le fond', kbd: 'G' },
        { labelKey: 'tableau_blanc.sc_undo', fallback: 'Annuler / Rétablir', kbd: 'Ctrl+Z / Y' },
        { labelKey: 'tableau_blanc.sc_dup', fallback: 'Dupliquer / Supprimer', kbd: 'Ctrl+D / Suppr', kbdDe: 'Ctrl+D / Entf' },
        { labelKey: 'tableau_blanc.sc_zoom', fallback: 'Zoomer / Ajuster', kbd: 'Molette / Ctrl+0', kbdDe: 'Mausrad / Ctrl+0' },
        { labelKey: 'tableau_blanc.sc_paste', fallback: 'Coller image / Glisser-déposer', kbd: 'Ctrl+V' }
    ];

    function formatToolShortcut(spec) {
        const isDe = typeof window !== 'undefined' && window.I18N && window.I18N.locale === 'de';
        const parts = [];
        if (spec.key) {
            parts.push(spec.key.toUpperCase());
        }
        if (spec.digit) {
            parts.push(spec.digit);
        } else if (spec.extraKey) {
            parts.push(isDe && spec.extraKeyDe ? spec.extraKeyDe : spec.extraKey);
        }
        return parts.join(' / ');
    }

    function formatToolLabel(spec) {
        const base = t(spec.labelKey, spec.fallback);
        const sc = formatToolShortcut(spec);
        return sc ? `${base} (${sc})` : base;
    }

    function createToolbarSvg(kind) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('aria-hidden', 'true');
        if (kind === 'line') {
            svg.setAttribute('stroke-width', '2.2');
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', '5');
            line.setAttribute('y1', '19');
            line.setAttribute('x2', '19');
            line.setAttribute('y2', '5');
            svg.appendChild(line);
        } else if (kind === 'eraser') {
            svg.setAttribute('stroke-width', '2');
            svg.setAttribute('stroke-linejoin', 'round');
            const paths = [
                'm7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21',
                'M22 21H7',
                'm5 11 9 9'
            ];
            for (const d of paths) {
                const p = document.createElementNS(ns, 'path');
                p.setAttribute('d', d);
                svg.appendChild(p);
            }
        }
        return svg;
    }

    const TEACHER_WIDGETS = [
        {
            id: 'timer',
            icon: 'timer',
            labelKey: 'tableau_blanc.widget_timer',
            fallback: 'Minuteur visuel',
            url: '../../../webapps/teacher/time_timer.html',
            width: 390,
            height: 450,
            corner: 'top-right'
        },
        {
            id: 'tirage',
            icon: 'shuffle',
            labelKey: 'tableau_blanc.widget_tirage',
            fallback: 'Tirage au sort',
            url: '../../../webapps/teacher/tirage.html',
            width: 390,
            height: 440,
            corner: 'top-left'
        },
        {
            id: 'roue',
            icon: 'bullseye',
            labelKey: 'tableau_blanc.widget_roue',
            fallback: 'Roue de la chance',
            url: '../../../webapps/teacher/roue_de_la_chance.html',
            width: 420,
            height: 470,
            corner: 'top-right'
        },
        {
            id: 'qrcode',
            icon: 'qrcode',
            labelKey: 'tableau_blanc.widget_qrcode',
            fallback: 'Créateur de QR codes',
            url: '../../../webapps/teacher/qrcode.html',
            width: 400,
            height: 460,
            corner: 'bottom-left'
        },
        {
            id: 'groupes',
            icon: 'users',
            labelKey: 'tableau_blanc.widget_groupes',
            fallback: 'Créateur de groupes',
            url: './createur_groupes.html',
            width: 430,
            height: 470,
            corner: 'bottom-right'
        }
    ];

    const VALID_TYPES = new Set([
        'rect', 'diamond', 'ellipse', 'sticky', 'line', 'arrow', 'pen', 'highlighter', 'text', 'image'
    ]);
    const VALID_BACKGROUNDS = new Set([
        'plain', 'dots', 'grid', 'lined', 'seyes', 'millimeter', 'music', 'coords'
    ]);
    const BG_INTENSITY_MULT = { 1: 0.85, 2: 1.55, 3: 2.45, 4: 3.6 };
    const COORDS_ORIGIN = { x: 600, y: 360, step: 40 };
    const MUSIC_LAYOUT = { startY: 60, lineGap: 12, staffPitch: 112 };
    const VALID_FILL_STYLES = new Set(['none', 'hachure', 'semi', 'solid']);
    const VALID_RENDER_STYLES = new Set(['sketch', 'clean']);
    const VALID_DASH_STYLES = new Set(['solid', 'dashed', 'dotted']);
    const VALID_LINE_ROUTINGS = new Set(['straight', 'curved', 'elbow']);
    const VALID_FONTS = new Set(['school', 'modern', 'code', 'dys']);

    const ONE_SHOT_TOOLS = new Set(['rect', 'diamond', 'ellipse', 'arrow', 'line', 'text', 'sticky']);
    const CREATION_INSPECTOR_TOOLS = new Set([
        'rect', 'diamond', 'ellipse', 'arrow', 'line', 'pen', 'highlighter', 'text', 'sticky'
    ]);

    function t(key, fallback, vars) {
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t(key, fallback, vars);
        }
        if (vars && typeof fallback === 'string') {
            let out = fallback;
            for (const k of Object.keys(vars)) {
                out = out.replace('{' + k + '}', String(vars[k]));
            }
            return out;
        }
        return fallback;
    }

    function notify(msg, type) {
        if (typeof window !== 'undefined' && typeof window.showToast === 'function') {
            window.showToast(msg, type || 'info');
        }
    }

    function announce(msg) {
        const el = document.getElementById('wbLiveAnnounce');
        if (el) {
            el.textContent = msg;
        }
    }

    function playUiSound(name) {
        if (typeof window !== 'undefined' && typeof window.playSound === 'function') {
            window.playSound(name);
        }
    }

    function makeId() {
        return 'el_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    function mulberry32(seed) {
        let a = (seed >>> 0) || 1;
        return function () {
            a = (a + 0x6D2B79F5) | 0;
            let z = Math.imul(a ^ (a >>> 15), 1 | a);
            z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
            return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
        };
    }

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function cloneValue(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeXml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function defaultSettings() {
        return {
            strokeColor: '#0f172a',
            fillColor: '#fde047',
            customStrokeColor: null,
            customFillColor: null,
            fillStyle: 'hachure',
            strokeWidth: 2,
            renderStyle: 'sketch',
            strokeDash: 'solid',
            lineRouting: 'straight',
            fontFamily: 'school',
            fontSize: 26,
            bgIntensity: 2,
            snapToGrid: false
        };
    }

    function createBlankPage(index, background) {
        return {
            id: 'page_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
            name: 'Page ' + (index + 1),
            background: VALID_BACKGROUNDS.has(background) ? background : 'dots',
            panX: 0,
            panY: 0,
            zoom: 1,
            elements: []
        };
    }

    function createDefaultBoardState() {
        return {
            type: 'ednum-whiteboard',
            version: 1,
            activePageIndex: 0,
            toolLock: false,
            defaults: defaultSettings(),
            pages: [createBlankPage(0, 'dots')]
        };
    }

    function sanitizeElement(raw) {
        if (!raw || typeof raw !== 'object' || !VALID_TYPES.has(raw.type)) {
            return null;
        }
        const type = raw.type;
        const x = Number.isFinite(Number(raw.x)) ? Number(raw.x) : 0;
        const y = Number.isFinite(Number(raw.y)) ? Number(raw.y) : 0;
        const seed = Number.isFinite(Number(raw.seed)) ? (Number(raw.seed) >>> 0) : Math.floor(Math.random() * 1e9);

        const base = {
            id: typeof raw.id === 'string' && raw.id ? raw.id.slice(0, 64) : makeId(),
            type,
            x,
            y,
            angle: Number.isFinite(Number(raw.angle)) ? Number(raw.angle) : 0,
            strokeColor: typeof raw.strokeColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.strokeColor) ? raw.strokeColor : '#0f172a',
            strokeWidth: clamp(Number(raw.strokeWidth) || 2, 1, 48),
            renderStyle: VALID_RENDER_STYLES.has(raw.renderStyle) ? raw.renderStyle : 'sketch',
            strokeDash: VALID_DASH_STYLES.has(raw.strokeDash) ? raw.strokeDash : 'solid',
            locked: Boolean(raw.locked),
            seed
        };

        if (type === 'pen' || type === 'highlighter') {
            if (!Array.isArray(raw.points) || raw.points.length === 0) {
                return null;
            }
            base.points = raw.points
                .filter(pt => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(Number(pt[0])) && Number.isFinite(Number(pt[1])))
                .slice(0, 8000)
                .map(pt => [Number(pt[0]), Number(pt[1])]);
            if (base.points.length === 0) {
                return null;
            }
            base.opacity = type === 'highlighter' ? 0.36 : 1;
            return base;
        }

        if (type === 'line' || type === 'arrow') {
            if (!Array.isArray(raw.points) || raw.points.length < 2) {
                return null;
            }
            base.points = raw.points
                .slice(0, 2)
                .map(pt => [Number(pt[0]) || 0, Number(pt[1]) || 0]);
            base.lineRouting = VALID_LINE_ROUTINGS.has(raw.lineRouting) ? raw.lineRouting : 'straight';
            if (Array.isArray(raw.curveOffset) && raw.curveOffset.length >= 2
                && Number.isFinite(Number(raw.curveOffset[0])) && Number.isFinite(Number(raw.curveOffset[1]))) {
                base.curveOffset = [
                    clamp(Number(raw.curveOffset[0]), -4000, 4000),
                    clamp(Number(raw.curveOffset[1]), -4000, 4000)
                ];
            } else {
                base.curveOffset = null;
            }
            if (raw.startBinding && typeof raw.startBinding.elementId === 'string') {
                base.startBinding = {
                    elementId: raw.startBinding.elementId.slice(0, 64),
                    side: typeof raw.startBinding.side === 'string' ? raw.startBinding.side : 'center'
                };
            } else {
                base.startBinding = null;
            }
            if (raw.endBinding && typeof raw.endBinding.elementId === 'string') {
                base.endBinding = {
                    elementId: raw.endBinding.elementId.slice(0, 64),
                    side: typeof raw.endBinding.side === 'string' ? raw.endBinding.side : 'center'
                };
            } else {
                base.endBinding = null;
            }
            return base;
        }

        base.width = clamp(Number(raw.width) || 120, 8, 8000);
        base.height = clamp(Number(raw.height) || 80, 8, 8000);

        if (type === 'image') {
            if (typeof raw.dataUrl !== 'string' || !/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(raw.dataUrl)) {
                return null;
            }
            base.dataUrl = raw.dataUrl;
            base.naturalWidth = Number(raw.naturalWidth) || base.width;
            base.naturalHeight = Number(raw.naturalHeight) || base.height;
            return base;
        }

        base.fontFamily = VALID_FONTS.has(raw.fontFamily) ? raw.fontFamily : 'school';
        base.fontSize = clamp(Number(raw.fontSize) || 26, 10, 120);
        base.text = typeof raw.text === 'string' ? raw.text.slice(0, 5000) : '';

        if (type === 'text') {
            return base;
        }

        base.fillColor = (raw.fillColor === 'transparent' || (typeof raw.fillColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.fillColor)))
            ? raw.fillColor
            : (type === 'sticky' ? '#fde047' : 'transparent');
        base.fillStyle = VALID_FILL_STYLES.has(raw.fillStyle) ? raw.fillStyle : (type === 'sticky' ? 'solid' : 'hachure');
        return base;
    }

    function sanitizeBoardData(raw) {
        if (!raw || typeof raw !== 'object' || !Array.isArray(raw.pages) || raw.pages.length === 0) {
            return null;
        }
        const defs = defaultSettings();
        if (raw.defaults && typeof raw.defaults === 'object') {
            if (typeof raw.defaults.strokeColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.defaults.strokeColor)) {
                defs.strokeColor = raw.defaults.strokeColor;
            }
            if (raw.defaults.fillColor === 'transparent' || (typeof raw.defaults.fillColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.defaults.fillColor))) {
                defs.fillColor = raw.defaults.fillColor;
            }
            if (typeof raw.defaults.customStrokeColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.defaults.customStrokeColor)) {
                defs.customStrokeColor = raw.defaults.customStrokeColor;
            }
            if (typeof raw.defaults.customFillColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.defaults.customFillColor)) {
                defs.customFillColor = raw.defaults.customFillColor;
            }
            if (VALID_FILL_STYLES.has(raw.defaults.fillStyle)) {
                defs.fillStyle = raw.defaults.fillStyle;
            }
            if (Number.isFinite(Number(raw.defaults.strokeWidth))) {
                defs.strokeWidth = clamp(Number(raw.defaults.strokeWidth), 1, 20);
            }
            if (VALID_RENDER_STYLES.has(raw.defaults.renderStyle)) {
                defs.renderStyle = raw.defaults.renderStyle;
            }
            if (VALID_DASH_STYLES.has(raw.defaults.strokeDash)) {
                defs.strokeDash = raw.defaults.strokeDash;
            }
            if (VALID_LINE_ROUTINGS.has(raw.defaults.lineRouting)) {
                defs.lineRouting = raw.defaults.lineRouting;
            }
            if (VALID_FONTS.has(raw.defaults.fontFamily)) {
                defs.fontFamily = raw.defaults.fontFamily;
            }
            if (Number.isFinite(Number(raw.defaults.fontSize))) {
                defs.fontSize = clamp(Number(raw.defaults.fontSize), 12, 96);
            }
            if (Number.isFinite(Number(raw.defaults.bgIntensity))) {
                defs.bgIntensity = clamp(Math.round(Number(raw.defaults.bgIntensity)), 1, 4);
            }
            if (typeof raw.defaults.snapToGrid === 'boolean') {
                defs.snapToGrid = raw.defaults.snapToGrid;
            }
        }

        const pages = [];
        for (let i = 0; i < raw.pages.length && i < 60; i++) {
            const rp = raw.pages[i];
            if (!rp || typeof rp !== 'object') {
                continue;
            }
            const page = createBlankPage(i, rp.background);
            if (typeof rp.id === 'string' && rp.id) {
                page.id = rp.id.slice(0, 64);
            }
            if (typeof rp.name === 'string' && rp.name.trim()) {
                page.name = rp.name.trim().slice(0, 64);
            }
            page.panX = Number.isFinite(Number(rp.panX)) ? Number(rp.panX) : 0;
            page.panY = Number.isFinite(Number(rp.panY)) ? Number(rp.panY) : 0;
            page.zoom = Number.isFinite(Number(rp.zoom)) ? clamp(Number(rp.zoom), 0.1, 5) : 1;
            if (Array.isArray(rp.elements)) {
                for (const rawEl of rp.elements) {
                    const clean = sanitizeElement(rawEl);
                    if (clean) {
                        page.elements.push(clean);
                    }
                }
            }
            pages.push(page);
        }
        if (pages.length === 0) {
            return null;
        }
        const activeIdx = clamp(Number(raw.activePageIndex) || 0, 0, pages.length - 1);
        return {
            type: 'ednum-whiteboard',
            version: 1,
            activePageIndex: activeIdx,
            toolLock: Boolean(raw.toolLock),
            defaults: defs,
            pages
        };
    }

    function isDarkTheme() {
        return typeof document !== 'undefined' && document.body.classList.contains('dark');
    }

    function resolveRenderColor(hexColor, darkTheme) {
        if (!hexColor || hexColor === 'transparent') {
            return 'transparent';
        }
        const low = hexColor.toLowerCase();
        if (darkTheme && (low === '#1e293b' || low === '#000000' || low === '#0f172a')) {
            return '#f8fafc';
        }
        if (!darkTheme && low === '#ffffff') {
            return '#ffffff';
        }
        return hexColor;
    }

    function isBindableShape(el) {
        return el && (el.type === 'rect' || el.type === 'diamond' || el.type === 'ellipse' || el.type === 'sticky');
    }

    function getAnchorPointOnShape(shape, side) {
        const cx = shape.x + shape.width / 2;
        const cy = shape.y + shape.height / 2;
        let lx = 0;
        let ly = 0;
        if (side === 'top') {
            ly = -shape.height / 2;
        } else if (side === 'bottom') {
            ly = shape.height / 2;
        } else if (side === 'left') {
            lx = -shape.width / 2;
        } else if (side === 'right') {
            lx = shape.width / 2;
        }
        const angle = shape.angle || 0;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        return {
            x: cx + lx * cos - ly * sin,
            y: cy + lx * sin + ly * cos
        };
    }

    function getSideNormal(side) {
        if (side === 'right') { return [1, 0]; }
        if (side === 'left') { return [-1, 0]; }
        if (side === 'bottom') { return [0, 1]; }
        if (side === 'top') { return [0, -1]; }
        return null;
    }

    function pruneOrthogonalPoints(pts) {
        if (!Array.isArray(pts) || pts.length === 0) {
            return [];
        }
        const deduped = [pts[0]];
        for (let i = 1; i < pts.length; i++) {
            const prev = deduped[deduped.length - 1];
            if (Math.hypot(pts[i][0] - prev[0], pts[i][1] - prev[1]) >= 0.5) {
                deduped.push(pts[i]);
            }
        }
        if (deduped.length === 1 && pts.length >= 2) {
            deduped.push(pts[pts.length - 1]);
        }
        if (deduped.length <= 2) {
            return deduped;
        }
        const pruned = [deduped[0]];
        for (let i = 1; i < deduped.length - 1; i++) {
            const a = pruned[pruned.length - 1];
            const b = deduped[i];
            const c = deduped[i + 1];
            const sameX = Math.abs(a[0] - b[0]) < 0.5 && Math.abs(b[0] - c[0]) < 0.5 && (b[1] - a[1]) * (c[1] - b[1]) >= 0;
            const sameY = Math.abs(a[1] - b[1]) < 0.5 && Math.abs(b[1] - c[1]) < 0.5 && (b[0] - a[0]) * (c[0] - b[0]) >= 0;
            if (!sameX && !sameY) {
                pruned.push(b);
            }
        }
        pruned.push(deduped[deduped.length - 1]);
        return pruned;
    }

    function getConnectorGeometry(el, byId) {
        const x1 = el.x + el.points[0][0];
        const y1 = el.y + el.points[0][1];
        const x2 = el.x + el.points[1][0];
        const y2 = el.y + el.points[1][1];
        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        const routing = VALID_LINE_ROUTINGS.has(el.lineRouting) ? el.lineRouting : 'straight';

        if (routing === 'curved') {
            let ox;
            let oy;
            const hasCustom = Array.isArray(el.curveOffset)
                && (Math.abs(el.curveOffset[0]) > 0.01 || Math.abs(el.curveOffset[1]) > 0.01);
            if (hasCustom) {
                ox = el.curveOffset[0];
                oy = el.curveOffset[1];
            } else if (len > 1) {
                const arch = clamp(len * 0.22, 24, 90);
                ox = (dy / len) * arch;
                oy = (-dx / len) * arch;
            } else {
                ox = 0;
                oy = -32;
            }
            const handleX = midX + ox;
            const handleY = midY + oy;
            const ctrlX = midX + 2 * ox;
            const ctrlY = midY + 2 * oy;
            const endAngle = Math.hypot(x2 - ctrlX, y2 - ctrlY) > 0.5
                ? Math.atan2(y2 - ctrlY, x2 - ctrlX)
                : Math.atan2(dy, dx);
            const samplePoints = [];
            for (let i = 0; i <= 16; i++) {
                const t = i / 16;
                const u = 1 - t;
                samplePoints.push([
                    u * u * x1 + 2 * u * t * ctrlX + t * t * x2,
                    u * u * y1 + 2 * u * t * ctrlY + t * t * y2
                ]);
            }
            return { routing, x1, y1, x2, y2, midX, midY, ctrlX, ctrlY, handleX, handleY, endAngle, samplePoints };
        }

        if (routing === 'elbow') {
            const PAD = 32;
            const startSide = el.startBinding && el.startBinding.side;
            const endSide = el.endBinding && el.endBinding.side;
            const startShape = (el.startBinding && byId) ? byId.get(el.startBinding.elementId) : null;
            const endShape = (el.endBinding && byId) ? byId.get(el.endBinding.elementId) : null;
            const startRect = startShape ? getElementBounds(startShape) : null;
            const endRect = endShape ? getElementBounds(endShape) : null;

            let dir1 = getSideNormal(startSide);
            let dir2 = getSideNormal(endSide);
            if (!dir1 && !dir2) {
                if (Math.abs(dx) >= Math.abs(dy)) {
                    const s = dx >= 0 ? 1 : -1;
                    dir1 = [s, 0];
                    dir2 = [-s, 0];
                } else {
                    const s = dy >= 0 ? 1 : -1;
                    dir1 = [0, s];
                    dir2 = [0, -s];
                }
            } else if (dir1 && !dir2) {
                dir2 = [-dir1[0], -dir1[1]];
            } else if (!dir1 && dir2) {
                if (dir2[0] === 0 && Math.abs(dx) > Math.abs(dy) * 0.4) {
                    dir1 = [dx >= 0 ? 1 : -1, 0];
                } else if (dir2[1] === 0 && Math.abs(dy) > Math.abs(dx) * 0.4) {
                    dir1 = [0, dy >= 0 ? 1 : -1];
                } else {
                    dir1 = [-dir2[0], -dir2[1]];
                }
            }

            const ox = Array.isArray(el.curveOffset) ? el.curveOffset[0] : 0;
            const oy = Array.isArray(el.curveOffset) ? el.curveOffset[1] : 0;
            const hasOffset = Math.hypot(ox, oy) >= 1;

            let rawPts;
            let handleX = midX;
            let handleY = midY;
            let baseHandleX = midX;
            let baseHandleY = midY;

            if (dir1[0] === dir2[0] && dir1[1] === dir2[1]) {
                // Case A: Same-direction ports (e.g. right -> right, top -> top)
                if (dir1[0] !== 0) {
                    const sx = dir1[0];
                    const baseX = sx > 0
                        ? Math.max(x1, x2, startRect ? startRect.x + startRect.width : -Infinity, endRect ? endRect.x + endRect.width : -Infinity) + PAD
                        : Math.min(x1, x2, startRect ? startRect.x : Infinity, endRect ? endRect.x : Infinity) - PAD;
                    const bridgeX = baseX + ox;
                    rawPts = [[x1, y1], [bridgeX, y1], [bridgeX, y2], [x2, y2]];
                    handleX = bridgeX;
                    handleY = midY;
                    baseHandleX = baseX;
                    baseHandleY = midY;
                } else {
                    const sy = dir1[1];
                    const baseY = sy > 0
                        ? Math.max(y1, y2, startRect ? startRect.y + startRect.height : -Infinity, endRect ? endRect.y + endRect.height : -Infinity) + PAD
                        : Math.min(y1, y2, startRect ? startRect.y : Infinity, endRect ? endRect.y : Infinity) - PAD;
                    const bridgeY = baseY + oy;
                    rawPts = [[x1, y1], [x1, bridgeY], [x2, bridgeY], [x2, y2]];
                    handleX = midX;
                    handleY = bridgeY;
                    baseHandleX = midX;
                    baseHandleY = baseY;
                }
            } else if (dir1[0] === -dir2[0] && dir1[1] === -dir2[1]) {
                // Case B: Opposite-direction ports (e.g. right -> left, bottom -> top)
                if (dir1[0] !== 0) {
                    const sx = dir1[0];
                    if ((x2 - x1) * sx >= PAD) {
                        if (Math.abs(dy) < 8 && Math.abs(oy) >= 8) {
                            const bridgeY = y1 + oy;
                            if (!startShape && !endShape) {
                                rawPts = [[x1, y1], [x1, bridgeY], [x2, bridgeY], [x2, y2]];
                            } else {
                                const s1x = x1 + sx * (PAD * 0.6);
                                const s2x = x2 - sx * (PAD * 0.6);
                                rawPts = [[x1, y1], [s1x, y1], [s1x, bridgeY], [s2x, bridgeY], [s2x, y2], [x2, y2]];
                            }
                            handleX = midX;
                            handleY = bridgeY;
                            baseHandleX = midX;
                            baseHandleY = y1;
                        } else {
                            const bridgeX = midX + ox;
                            rawPts = [[x1, y1], [bridgeX, y1], [bridgeX, y2], [x2, y2]];
                            handleX = bridgeX;
                            handleY = midY;
                            baseHandleX = midX;
                            baseHandleY = midY;
                        }
                    } else {
                        const s1x = x1 + sx * PAD;
                        const s2x = x2 - sx * PAD;
                        let baseY;
                        if (startRect && endRect) {
                            if (startRect.y + startRect.height + PAD <= endRect.y) {
                                baseY = (startRect.y + startRect.height + endRect.y) / 2;
                            } else if (endRect.y + endRect.height + PAD <= startRect.y) {
                                baseY = (endRect.y + endRect.height + startRect.y) / 2;
                            } else {
                                const topClear = Math.min(startRect.y, endRect.y) - PAD;
                                const botClear = Math.max(startRect.y + startRect.height, endRect.y + endRect.height) + PAD;
                                baseY = Math.abs(midY - topClear) <= Math.abs(botClear - midY) ? topClear : botClear;
                            }
                        } else {
                            baseY = Math.min(y1, y2) - PAD;
                        }
                        const bridgeY = baseY + oy;
                        rawPts = [[x1, y1], [s1x, y1], [s1x, bridgeY], [s2x, bridgeY], [s2x, y2], [x2, y2]];
                        handleX = (s1x + s2x) / 2;
                        handleY = bridgeY;
                        baseHandleX = handleX;
                        baseHandleY = baseY;
                    }
                } else {
                    const sy = dir1[1];
                    if ((y2 - y1) * sy >= PAD) {
                        if (Math.abs(dx) < 8 && Math.abs(ox) >= 8) {
                            const bridgeX = x1 + ox;
                            if (!startShape && !endShape) {
                                rawPts = [[x1, y1], [bridgeX, y1], [bridgeX, y2], [x2, y2]];
                            } else {
                                const s1y = y1 + sy * (PAD * 0.6);
                                const s2y = y2 - sy * (PAD * 0.6);
                                rawPts = [[x1, y1], [x1, s1y], [bridgeX, s1y], [bridgeX, s2y], [x2, s2y], [x2, y2]];
                            }
                            handleX = bridgeX;
                            handleY = midY;
                            baseHandleX = x1;
                            baseHandleY = midY;
                        } else {
                            const bridgeY = midY + oy;
                            rawPts = [[x1, y1], [x1, bridgeY], [x2, bridgeY], [x2, y2]];
                            handleX = midX;
                            handleY = bridgeY;
                            baseHandleX = midX;
                            baseHandleY = midY;
                        }
                    } else {
                        const s1y = y1 + sy * PAD;
                        const s2y = y2 - sy * PAD;
                        let baseX;
                        if (startRect && endRect) {
                            if (startRect.x + startRect.width + PAD <= endRect.x) {
                                baseX = (startRect.x + startRect.width + endRect.x) / 2;
                            } else if (endRect.x + endRect.width + PAD <= startRect.x) {
                                baseX = (endRect.x + endRect.width + startRect.x) / 2;
                            } else {
                                const leftClear = Math.min(startRect.x, endRect.x) - PAD;
                                const rightClear = Math.max(startRect.x + startRect.width, endRect.x + endRect.width) + PAD;
                                baseX = Math.abs(midX - leftClear) <= Math.abs(rightClear - midX) ? leftClear : rightClear;
                            }
                        } else {
                            baseX = Math.min(x1, x2) - PAD;
                        }
                        const bridgeX = baseX + ox;
                        rawPts = [[x1, y1], [x1, s1y], [bridgeX, s1y], [bridgeX, s2y], [x2, s2y], [x2, y2]];
                        handleX = bridgeX;
                        handleY = (s1y + s2y) / 2;
                        baseHandleX = baseX;
                        baseHandleY = handleY;
                    }
                }
            } else if (dir1[0] !== 0 && dir2[1] !== 0) {
                // Case C (Horizontal exit -> Vertical entry, e.g. right -> top)
                const sx = dir1[0];
                const ey = dir2[1];
                const aheadX = (x2 - x1) * sx >= PAD * 0.5;
                const outsideY = (y1 - y2) * ey >= PAD * 0.5;
                if (aheadX && outsideY) {
                    baseHandleX = x2;
                    baseHandleY = y1;
                    if (!hasOffset || Math.hypot(ox, oy) < 10) {
                        rawPts = [[x1, y1], [x2, y1], [x2, y2]];
                        handleX = x2;
                        handleY = y1;
                    } else {
                        const hx = x2 + ox;
                        const hy = y1 + oy;
                        const entryY = (hy - y2) * ey >= PAD * 0.5 ? hy : y2 + ey * PAD;
                        rawPts = [[x1, y1], [hx, y1], [hx, entryY], [x2, entryY], [x2, y2]];
                        handleX = hx;
                        handleY = entryY;
                    }
                } else if (aheadX && !outsideY) {
                    const s2y = y2 + ey * PAD;
                    const endEdge = endRect ? (sx > 0 ? endRect.x : endRect.x + endRect.width) : x2;
                    let baseX;
                    if (endRect && (endEdge - x1) * sx >= PAD) {
                        baseX = (x1 + endEdge) / 2;
                    } else {
                        baseX = x1 + sx * PAD;
                        if (endRect && baseX >= endRect.x - 4 && baseX <= endRect.x + endRect.width + 4) {
                            baseX = sx > 0 ? endRect.x + endRect.width + PAD : endRect.x - PAD;
                        }
                    }
                    const bridgeX = baseX + ox;
                    rawPts = [[x1, y1], [bridgeX, y1], [bridgeX, s2y], [x2, s2y], [x2, y2]];
                    handleX = bridgeX;
                    handleY = (y1 + s2y) / 2;
                    baseHandleX = baseX;
                    baseHandleY = handleY;
                } else if (!aheadX && outsideY) {
                    const s1x = x1 + sx * PAD;
                    const startEdge = startRect ? (ey > 0 ? startRect.y : startRect.y + startRect.height) : y1;
                    let baseY;
                    if (startRect && (startEdge - y2) * ey >= PAD) {
                        baseY = (startEdge + y2) / 2;
                    } else {
                        baseY = y2 + ey * PAD;
                    }
                    const bridgeY = baseY + oy;
                    rawPts = [[x1, y1], [s1x, y1], [s1x, bridgeY], [x2, bridgeY], [x2, y2]];
                    handleX = (s1x + x2) / 2;
                    handleY = bridgeY;
                    baseHandleX = handleX;
                    baseHandleY = baseY;
                } else {
                    const s1x = x1 + sx * PAD;
                    const baseY = ey < 0
                        ? Math.min(y2, startRect ? startRect.y : y1) - PAD
                        : Math.max(y2, startRect ? startRect.y + startRect.height : y1) + PAD;
                    const bridgeY = baseY + oy;
                    rawPts = [[x1, y1], [s1x, y1], [s1x, bridgeY], [x2, bridgeY], [x2, y2]];
                    handleX = (s1x + x2) / 2;
                    handleY = bridgeY;
                    baseHandleX = handleX;
                    baseHandleY = baseY;
                }
            } else {
                // Case C symmetric (Vertical exit -> Horizontal entry, e.g. bottom -> left)
                const sy = dir1[1];
                const ex = dir2[0];
                const aheadY = (y2 - y1) * sy >= PAD * 0.5;
                const outsideX = (x1 - x2) * ex >= PAD * 0.5;
                if (aheadY && outsideX) {
                    baseHandleX = x1;
                    baseHandleY = y2;
                    if (!hasOffset || Math.hypot(ox, oy) < 10) {
                        rawPts = [[x1, y1], [x1, y2], [x2, y2]];
                        handleX = x1;
                        handleY = y2;
                    } else {
                        const hx = x1 + ox;
                        const hy = y2 + oy;
                        const entryX = (hx - x2) * ex >= PAD * 0.5 ? hx : x2 + ex * PAD;
                        rawPts = [[x1, y1], [x1, hy], [entryX, hy], [entryX, y2], [x2, y2]];
                        handleX = entryX;
                        handleY = hy;
                    }
                } else if (aheadY && !outsideX) {
                    const s2x = x2 + ex * PAD;
                    const endEdge = endRect ? (sy > 0 ? endRect.y : endRect.y + endRect.height) : y2;
                    let baseY;
                    if (endRect && (endEdge - y1) * sy >= PAD) {
                        baseY = (y1 + endEdge) / 2;
                    } else {
                        baseY = y1 + sy * PAD;
                        if (endRect && baseY >= endRect.y - 4 && baseY <= endRect.y + endRect.height + 4) {
                            baseY = sy > 0 ? endRect.y + endRect.height + PAD : endRect.y - PAD;
                        }
                    }
                    const bridgeY = baseY + oy;
                    rawPts = [[x1, y1], [x1, bridgeY], [s2x, bridgeY], [s2x, y2], [x2, y2]];
                    handleX = (x1 + s2x) / 2;
                    handleY = bridgeY;
                    baseHandleX = handleX;
                    baseHandleY = baseY;
                } else if (!aheadY && outsideX) {
                    const s1y = y1 + sy * PAD;
                    const startEdge = startRect ? (ex > 0 ? startRect.x : startRect.x + startRect.width) : x1;
                    let baseX;
                    if (startRect && (startEdge - x2) * ex >= PAD) {
                        baseX = (startEdge + x2) / 2;
                    } else {
                        baseX = x2 + ex * PAD;
                    }
                    const bridgeX = baseX + ox;
                    rawPts = [[x1, y1], [x1, s1y], [bridgeX, s1y], [bridgeX, y2], [x2, y2]];
                    handleX = bridgeX;
                    handleY = (s1y + y2) / 2;
                    baseHandleX = baseX;
                    baseHandleY = handleY;
                } else {
                    const s1y = y1 + sy * PAD;
                    const baseX = ex < 0
                        ? Math.min(x2, startRect ? startRect.x : x1) - PAD
                        : Math.max(x2, startRect ? startRect.x + startRect.width : x1) + PAD;
                    const bridgeX = baseX + ox;
                    rawPts = [[x1, y1], [x1, s1y], [bridgeX, s1y], [bridgeX, y2], [x2, y2]];
                    handleX = bridgeX;
                    handleY = (s1y + y2) / 2;
                    baseHandleX = baseX;
                    baseHandleY = handleY;
                }
            }

            const elbowPoints = pruneOrthogonalPoints(rawPts);
            let endAngle = Math.atan2(dy, dx);
            for (let i = elbowPoints.length - 1; i >= 1; i--) {
                const pA = elbowPoints[i - 1];
                const pB = elbowPoints[i];
                if (Math.hypot(pB[0] - pA[0], pB[1] - pA[1]) > 0.5) {
                    endAngle = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]);
                    break;
                }
            }
            return {
                routing,
                x1,
                y1,
                x2,
                y2,
                midX,
                midY,
                elbowPoints,
                handleX,
                handleY,
                baseHandleX,
                baseHandleY,
                endAngle,
                samplePoints: elbowPoints
            };
        }

        return {
            routing: 'straight',
            x1,
            y1,
            x2,
            y2,
            midX,
            midY,
            handleX: midX,
            handleY: midY,
            endAngle: Math.atan2(dy, dx),
            samplePoints: [[x1, y1], [x2, y2]]
        };
    }

    function getElementBounds(el, byId) {
        if (el.type === 'pen' || el.type === 'highlighter') {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            for (const pt of el.points) {
                const px = el.x + pt[0];
                const py = el.y + pt[1];
                if (px < minX) { minX = px; }
                if (py < minY) { minY = py; }
                if (px > maxX) { maxX = px; }
                if (py > maxY) { maxY = py; }
            }
            if (!Number.isFinite(minX)) {
                return { x: el.x, y: el.y, width: 1, height: 1 };
            }
            return {
                x: minX,
                y: minY,
                width: Math.max(4, maxX - minX),
                height: Math.max(4, maxY - minY)
            };
        }
        if (el.type === 'line' || el.type === 'arrow') {
            const pts = getConnectorGeometry(el, byId).samplePoints;
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            for (const [px, py] of pts) {
                if (px < minX) { minX = px; }
                if (py < minY) { minY = py; }
                if (px > maxX) { maxX = px; }
                if (py > maxY) { maxY = py; }
            }
            return {
                x: minX,
                y: minY,
                width: Math.max(4, maxX - minX),
                height: Math.max(4, maxY - minY)
            };
        }
        if (!el.angle) {
            return { x: el.x, y: el.y, width: el.width, height: el.height };
        }
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const cos = Math.cos(el.angle);
        const sin = Math.sin(el.angle);
        const corners = [
            [-el.width / 2, -el.height / 2],
            [el.width / 2, -el.height / 2],
            [el.width / 2, el.height / 2],
            [-el.width / 2, el.height / 2]
        ];
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (const [lx, ly] of corners) {
            const wx = cx + lx * cos - ly * sin;
            const wy = cy + lx * sin + ly * cos;
            if (wx < minX) { minX = wx; }
            if (wy < minY) { minY = wy; }
            if (wx > maxX) { maxX = wx; }
            if (wy > maxY) { maxY = wy; }
        }
        return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }

    function pointToSegmentDist(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) {
            return Math.hypot(px - x1, py - y1);
        }
        const u = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
        return Math.hypot(px - (x1 + u * dx), py - (y1 + u * dy));
    }

    function hitTestElement(el, wx, wy, tolerance, byId) {
        const tol = Math.max(6, tolerance || 8);
        if (el.type === 'pen' || el.type === 'highlighter') {
            const pts = el.points;
            const effWidth = getEffectiveStrokeWidth(el);
            if (pts.length === 1) {
                return Math.hypot(wx - (el.x + pts[0][0]), wy - (el.y + pts[0][1])) <= tol + effWidth * 0.55;
            }
            for (let i = 1; i < pts.length; i++) {
                const d = pointToSegmentDist(
                    wx, wy,
                    el.x + pts[i - 1][0], el.y + pts[i - 1][1],
                    el.x + pts[i][0], el.y + pts[i][1]
                );
                if (d <= tol + effWidth * 0.6) {
                    return true;
                }
            }
            return false;
        }
        if (el.type === 'line' || el.type === 'arrow') {
            const pts = getConnectorGeometry(el, byId).samplePoints;
            for (let i = 1; i < pts.length; i++) {
                const d = pointToSegmentDist(wx, wy, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
                if (d <= tol + el.strokeWidth * 0.6) {
                    return true;
                }
            }
            return false;
        }

        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const angle = el.angle || 0;
        const cos = Math.cos(-angle);
        const sin = Math.sin(-angle);
        const dx = wx - cx;
        const dy = wy - cy;
        const lx = dx * cos - dy * sin + el.width / 2;
        const ly = dx * sin + dy * cos + el.height / 2;

        if (lx < -tol || lx > el.width + tol || ly < -tol || ly > el.height + tol) {
            return false;
        }
        if (el.type === 'diamond') {
            const nx = Math.abs(lx - el.width / 2) / Math.max(1, el.width / 2);
            const ny = Math.abs(ly - el.height / 2) / Math.max(1, el.height / 2);
            return nx + ny <= 1.08;
        }
        if (el.type === 'ellipse') {
            const nx = (lx - el.width / 2) / Math.max(1, el.width / 2);
            const ny = (ly - el.height / 2) / Math.max(1, el.height / 2);
            return nx * nx + ny * ny <= 1.12;
        }
        return true;
    }

    function getEffectiveStrokeWidth(el) {
        const sw = Number(el && el.strokeWidth) || 2;
        if (el && el.type === 'highlighter') {
            if (sw <= 3) { return 12; }
            if (sw <= 5) { return 22; }
            if (sw <= 9) { return 36; }
            return sw;
        }
        return sw;
    }

    function constrainLineAngle(ax, ay, tx, ty) {
        const dx = tx - ax;
        const dy = ty - ay;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) {
            return { x: tx, y: ty };
        }
        const step = Math.PI / 4;
        const ang = Math.round(Math.atan2(dy, dx) / step) * step;
        return {
            x: ax + Math.cos(ang) * dist,
            y: ay + Math.sin(ang) * dist
        };
    }

    function getArrowheadPoints(x2, y2, endAngle, headLen) {
        return {
            p1x: x2 - headLen * Math.cos(endAngle - Math.PI / 6),
            p1y: y2 - headLen * Math.sin(endAngle - Math.PI / 6),
            p2x: x2 - headLen * Math.cos(endAngle + Math.PI / 6),
            p2y: y2 - headLen * Math.sin(endAngle + Math.PI / 6)
        };
    }

    function getSvgFillAttrs(el, fillRaw) {
        const fillAttr = el.type === 'sticky' ? fillRaw : (el.fillStyle === 'none' ? 'none' : fillRaw);
        const fillOpacity = el.fillStyle === 'semi'
            ? ' fill-opacity="0.32"'
            : (el.fillStyle === 'hachure' ? ' fill-opacity="0.24"' : '');
        return `fill="${fillAttr}"${fillOpacity}`;
    }

    function applyStrokeDash(ctx, dashStyle, strokeWidth) {
        if (dashStyle === 'dashed') {
            ctx.setLineDash([Math.max(8, strokeWidth * 3.5), Math.max(6, strokeWidth * 2.5)]);
        } else if (dashStyle === 'dotted') {
            // With lineCap='round', a ~0-length dash renders as a true circular dot of diameter strokeWidth
            ctx.setLineDash([0.01, Math.max(8, strokeWidth * 2.6)]);
        } else {
            ctx.setLineDash([]);
        }
    }

    function sketchLinePath(ctx, x1, y1, x2, y2, rng, roughness) {
        const len = Math.hypot(x2 - x1, y2 - y1);
        const amp = Math.min(roughness, len * 0.045);
        const offset1 = (rng() - 0.5) * 2 * amp;
        const offset2 = (rng() - 0.5) * 2 * amp;
        const t1 = 0.3 + rng() * 0.15;
        const t2 = 0.65 + rng() * 0.15;
        const mx1 = x1 + (x2 - x1) * t1 + offset1;
        const my1 = y1 + (y2 - y1) * t1 + offset2;
        const mx2 = x1 + (x2 - x1) * t2 + (rng() - 0.5) * 2 * amp;
        const my2 = y1 + (y2 - y1) * t2 + (rng() - 0.5) * 2 * amp;
        ctx.moveTo(x1 + (rng() - 0.5) * amp * 0.4, y1 + (rng() - 0.5) * amp * 0.4);
        ctx.bezierCurveTo(mx1, my1, mx2, my2, x2 + (rng() - 0.5) * amp * 0.4, y2 + (rng() - 0.5) * amp * 0.4);
    }

    function drawSketchLine(ctx, x1, y1, x2, y2, seed, roughness, singlePass) {
        const rng = mulberry32(seed);
        ctx.beginPath();
        sketchLinePath(ctx, x1, y1, x2, y2, rng, roughness);
        ctx.stroke();
        if (!singlePass) {
            ctx.beginPath();
            sketchLinePath(ctx, x1, y1, x2, y2, rng, roughness * 0.75);
            ctx.stroke();
        }
    }

    function drawSketchQuadratic(ctx, x1, y1, cx, cy, x2, y2, seed, roughness, singlePass) {
        const rng = mulberry32(seed);
        const len = Math.hypot(x2 - x1, y2 - y1);
        const amp = Math.min(roughness, len * 0.015);
        const passes = singlePass ? 1 : 2;
        for (let pass = 0; pass < passes; pass++) {
            const pAmp = pass === 0 ? amp : amp * 0.75;
            ctx.beginPath();
            ctx.moveTo(x1 + (rng() - 0.5) * pAmp * 0.4, y1 + (rng() - 0.5) * pAmp * 0.4);
            ctx.quadraticCurveTo(
                cx + (rng() - 0.5) * 2 * pAmp,
                cy + (rng() - 0.5) * 2 * pAmp,
                x2 + (rng() - 0.5) * pAmp * 0.4,
                y2 + (rng() - 0.5) * pAmp * 0.4
            );
            ctx.stroke();
        }
    }

    function traceCleanElbow(ctx, pts) {
        if (!pts || pts.length < 2) {
            return;
        }
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) {
            const prev = pts[i - 1];
            const curr = pts[i];
            const next = pts[i + 1];
            const dPrev = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
            const dNext = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
            const r = Math.min(10, dPrev * 0.45, dNext * 0.45);
            if (r > 1 && typeof ctx.arcTo === 'function') {
                ctx.arcTo(curr[0], curr[1], next[0], next[1], r);
            } else {
                ctx.lineTo(curr[0], curr[1]);
            }
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last[0], last[1]);
        ctx.stroke();
    }

    function traceCleanShape(ctx, type, w, h) {
        ctx.beginPath();
        if (type === 'rect') {
            const r = Math.min(10, Math.min(w, h) * 0.14);
            if (typeof ctx.roundRect === 'function') {
                ctx.roundRect(0, 0, w, h, r);
            } else {
                ctx.rect(0, 0, w, h);
            }
        } else if (type === 'diamond') {
            ctx.moveTo(w / 2, 0);
            ctx.lineTo(w, h / 2);
            ctx.lineTo(w / 2, h);
            ctx.lineTo(0, h / 2);
            ctx.closePath();
        } else if (type === 'ellipse') {
            ctx.ellipse(w / 2, h / 2, Math.max(1, w / 2), Math.max(1, h / 2), 0, 0, Math.PI * 2);
        } else if (type === 'sticky') {
            const fold = Math.min(22, Math.min(w, h) * 0.2);
            ctx.moveTo(0, 0);
            ctx.lineTo(w, 0);
            ctx.lineTo(w, h - fold);
            ctx.lineTo(w - fold, h);
            ctx.lineTo(0, h);
            ctx.closePath();
        }
    }

    function traceRoughEllipse(ctx, w, h, rng, roughness) {
        const steps = 16;
        const rx = w / 2;
        const ry = h / 2;
        const pts = [];
        for (let i = 0; i < steps; i++) {
            const ang = (i / steps) * Math.PI * 2;
            const jitterX = (rng() - 0.5) * roughness * 1.4;
            const jitterY = (rng() - 0.5) * roughness * 1.4;
            pts.push([rx + Math.cos(ang) * rx + jitterX, ry + Math.sin(ang) * ry + jitterY]);
        }
        ctx.beginPath();
        const firstMidX = (pts[steps - 1][0] + pts[0][0]) / 2;
        const firstMidY = (pts[steps - 1][1] + pts[0][1]) / 2;
        ctx.moveTo(firstMidX, firstMidY);
        for (let i = 0; i < steps; i++) {
            const next = pts[(i + 1) % steps];
            const mx = (pts[i][0] + next[0]) / 2;
            const my = (pts[i][1] + next[1]) / 2;
            ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
        }
        ctx.closePath();
    }

    function drawHachureFill(ctx, el, fillColor, seed) {
        const w = el.width;
        const h = el.height;
        const rng = mulberry32(seed + 17);
        ctx.save();
        traceCleanShape(ctx, el.type, w, h);
        ctx.clip();
        ctx.strokeStyle = fillColor;
        ctx.lineWidth = Math.max(1.2, el.strokeWidth * 0.65);
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.58;
        const gap = Math.max(8, el.strokeWidth * 3.5);
        const span = w + h;
        for (let d = -h; d <= span; d += gap) {
            const jitter = el.renderStyle === 'sketch' ? (rng() - 0.5) * 2.2 : 0;
            ctx.beginPath();
            ctx.moveTo(d + jitter, 0);
            ctx.lineTo(d - h + jitter, h);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawWrappedText(ctx, text, boxW, boxH, fontCss, fontSize, color) {
        if (!text || !text.trim()) {
            return;
        }
        ctx.save();
        ctx.font = fontSize + 'px ' + fontCss;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lineHeight = fontSize * 1.25;
        const maxWidth = Math.max(24, boxW - 20);
        const paragraphs = text.split('\n');
        const lines = [];
        for (const para of paragraphs) {
            const words = para.split(' ');
            let current = '';
            for (const word of words) {
                const candidate = current ? current + ' ' + word : word;
                if (ctx.measureText(candidate).width <= maxWidth || !current) {
                    current = candidate;
                } else {
                    lines.push(current);
                    current = word;
                }
            }
            lines.push(current);
        }
        const totalH = lines.length * lineHeight;
        let y = boxH / 2 - totalH / 2 + lineHeight / 2;
        for (const line of lines) {
            ctx.fillText(line, boxW / 2, y);
            y += lineHeight;
        }
        ctx.restore();
    }

    function drawFreehandPoints(ctx, pts) {
        if (pts.length === 1) {
            ctx.beginPath();
            ctx.arc(pts[0][0], pts[0][1], Math.max(1, ctx.lineWidth / 2), 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        if (pts.length === 2) {
            ctx.lineTo(pts[1][0], pts[1][1]);
            ctx.stroke();
            return;
        }
        for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i][0] + pts[i + 1][0]) / 2;
            const my = (pts[i][1] + pts[i + 1][1]) / 2;
            ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last[0], last[1]);
        ctx.stroke();
    }

    class WhiteboardController {
        constructor() {
            this.canvas = document.getElementById('wbCanvas');
            this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
            this.workspace = document.getElementById('main-content');
            this.textEditor = document.getElementById('wbTextEditor');

            this.state = this.loadState();
            this.activeTool = 'select';
            this.selectedIds = new Set();
            this.undoStacks = new Map();
            this.redoStacks = new Map();
            this.imageCache = new Map();

            this.interaction = null;
            this.spacePressed = false;
            this.marqueeRect = null;
            this.snapIndicator = null;
            this.clipboardElements = [];
            this.editingElementId = null;
            this.renderQueued = false;
            this.saveTimer = null;
            this.activePointers = new Map();
            this.pinchState = null;

            this.curtain = { active: false, top: 0, left: 0, right: 1, bottom: 1 };
            this.covers = [];
            this.coverSeq = 0;
            this.widgets = new Map();
            this.widgetZCounter = 1;
            this.overlayDrag = null;
            this.colorDragSnapshotPushed = false;

            this.prefersReducedMotion = typeof window !== 'undefined' &&
                window.matchMedia &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            this.renderToolbar();
            this.renderShortcutsModal();
            this.syncButtonTooltips();
            this.initPalettes();
            this.bindEvents();
            this.syncAllUi();
            this.resize();
            this.preloadFonts();
            this.requestRender();
        }

        preloadFonts() {
            if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.load !== 'function') {
                return;
            }
            const refresh = () => {
                const page = this.getActivePage();
                let resized = false;
                for (const el of page.elements) {
                    if (el.type === 'text' && el.text) {
                        this.recomputeTextBounds(el);
                        resized = true;
                    }
                }
                if (resized || page.elements.length > 0) {
                    this.requestRender();
                }
            };
            const specs = [
                '400 24px "Didact Gothic"',
                '400 24px "OpenDyslexic"',
                '700 24px "JetBrains Mono"'
            ];
            Promise.allSettled(specs.map(s => document.fonts.load(s))).then(refresh);
        }

        renderToolbar() {
            const toolbar = document.getElementById('wbToolbar') || document.querySelector('.wb-toolbar');
            if (!toolbar) {
                return;
            }
            toolbar.replaceChildren();
            TOOLBAR_GROUPS.forEach((group, groupIdx) => {
                if (groupIdx > 0) {
                    const divider = document.createElement('div');
                    divider.className = 'wb-divider';
                    divider.setAttribute('aria-hidden', 'true');
                    toolbar.appendChild(divider);
                }
                for (const spec of group) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'wb-tool-btn';
                    if (spec.id) {
                        btn.id = spec.id;
                    }
                    if (spec.tool) {
                        btn.dataset.tool = spec.tool;
                        const isActive = spec.tool === this.activeTool;
                        btn.classList.toggle('active', isActive);
                        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                    }
                    if (spec.action) {
                        btn.dataset.action = spec.action;
                        if (spec.action === 'lock-tool') {
                            btn.setAttribute('aria-pressed', 'false');
                        }
                    }
                    const label = formatToolLabel(spec);
                    btn.setAttribute('data-tooltip', label);
                    btn.setAttribute('aria-label', label);

                    if (spec.lockIcons) {
                        const openIcon = document.createElement('i');
                        openIcon.setAttribute('data-fa', 'lock-open');
                        openIcon.id = 'wbLockOpenIcon';
                        const closedIcon = document.createElement('i');
                        closedIcon.setAttribute('data-fa', 'lock');
                        closedIcon.id = 'wbLockClosedIcon';
                        closedIcon.style.display = 'none';
                        btn.appendChild(openIcon);
                        btn.appendChild(closedIcon);
                    } else if (spec.svg) {
                        btn.appendChild(createToolbarSvg(spec.svg));
                    } else if (spec.icon) {
                        const icon = document.createElement('i');
                        icon.setAttribute('data-fa', spec.icon);
                        btn.appendChild(icon);
                    }

                    if (spec.hint) {
                        const hint = document.createElement('span');
                        hint.className = 'wb-key-hint';
                        hint.textContent = spec.hint;
                        btn.appendChild(hint);
                    }
                    toolbar.appendChild(btn);
                }
            });
            if (window.fa && typeof window.fa.createIcons === 'function') {
                window.fa.createIcons(toolbar);
            }
        }

        renderShortcutsModal() {
            const grid = document.getElementById('wbShortcutsGrid');
            if (!grid) {
                return;
            }
            const isDe = typeof window !== 'undefined' && window.I18N && window.I18N.locale === 'de';
            const addRow = (label, kbd) => {
                const row = document.createElement('div');
                row.className = 'wb-shortcut-row';
                const lbl = document.createElement('span');
                lbl.textContent = label;
                const badge = document.createElement('span');
                badge.className = 'wb-kbd';
                badge.textContent = kbd;
                row.appendChild(lbl);
                row.appendChild(badge);
                grid.appendChild(row);
            };
            grid.replaceChildren();
            for (const spec of TOOLBAR_ITEMS) {
                addRow(t(spec.labelKey, spec.fallback), formatToolShortcut(spec));
            }
            for (const extra of EXTRA_SHORTCUT_ROWS) {
                addRow(t(extra.labelKey, extra.fallback), isDe && extra.kbdDe ? extra.kbdDe : extra.kbd);
            }
        }

        syncButtonTooltips() {
            const buttons = document.querySelectorAll('[data-wb-tooltip]');
            for (const btn of buttons) {
                const label = btn.getAttribute('aria-label');
                if (label) {
                    btn.setAttribute('data-tooltip', label);
                }
            }
        }

        loadState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    const clean = sanitizeBoardData(parsed);
                    if (clean) {
                        return clean;
                    }
                }
            } catch (_err) {
                // Ignore corrupted storage and start clean
            }
            return createDefaultBoardState();
        }

        saveStateSoon() {
            if (this.saveTimer) {
                clearTimeout(this.saveTimer);
            }
            this.saveTimer = setTimeout(() => {
                this.saveNow();
            }, 180);
        }

        saveNow() {
            if (this.saveTimer) {
                clearTimeout(this.saveTimer);
                this.saveTimer = null;
            }
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
            } catch (_err) {
                // Storage quota exceeded on large images
            }
        }

        getActivePage() {
            return this.state.pages[this.state.activePageIndex];
        }

        getUndoStack(pageId) {
            if (!this.undoStacks.has(pageId)) {
                this.undoStacks.set(pageId, []);
            }
            return this.undoStacks.get(pageId);
        }

        getRedoStack(pageId) {
            if (!this.redoStacks.has(pageId)) {
                this.redoStacks.set(pageId, []);
            }
            return this.redoStacks.get(pageId);
        }

        pushHistory() {
            const page = this.getActivePage();
            this.pushHistorySnapshot(cloneValue(page.elements));
        }

        pushHistorySnapshot(snapshot) {
            const page = this.getActivePage();
            const stack = this.getUndoStack(page.id);
            stack.push(snapshot);
            if (stack.length > 60) {
                stack.shift();
            }
            this.redoStacks.set(page.id, []);
            this.updateHistoryButtons();
        }

        undo() {
            this.commitTextEditor();
            const page = this.getActivePage();
            const uStack = this.getUndoStack(page.id);
            if (uStack.length === 0) {
                return false;
            }
            const rStack = this.getRedoStack(page.id);
            rStack.push(cloneValue(page.elements));
            page.elements = uStack.pop();
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            return true;
        }

        redo() {
            this.commitTextEditor();
            const page = this.getActivePage();
            const rStack = this.getRedoStack(page.id);
            if (rStack.length === 0) {
                return false;
            }
            const uStack = this.getUndoStack(page.id);
            uStack.push(cloneValue(page.elements));
            page.elements = rStack.pop();
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            return true;
        }

        getSelectedElements() {
            const page = this.getActivePage();
            return page.elements.filter(el => this.selectedIds.has(el.id));
        }

        setTool(tool) {
            this.commitTextEditor();
            this.activeTool = tool;
            if (tool !== 'select') {
                this.selectedIds.clear();
            }
            this.syncToolbarUi();
            this.syncInspectorUi();
            this.updateCursor();
            this.requestRender();
        }

        toggleToolLock() {
            this.state.toolLock = !this.state.toolLock;
            this.saveStateSoon();
            this.syncToolbarUi();
        }

        setRenderStyle(style) {
            if (!VALID_RENDER_STYLES.has(style)) {
                return;
            }
            this.applyProperty('renderStyle', style);
        }

        setBackground(bg) {
            if (!VALID_BACKGROUNDS.has(bg)) {
                return;
            }
            const page = this.getActivePage();
            page.background = bg;
            this.saveNow();
            this.syncBackgroundUi();
            this.requestRender();
        }

        setBackgroundIntensity(level) {
            const n = clamp(Math.round(Number(level)) || 2, 1, 4);
            this.state.defaults.bgIntensity = n;
            this.saveNow();
            this.syncBackgroundUi();
            this.requestRender();
        }

        setSnapToGrid(enabled) {
            this.state.defaults.snapToGrid = Boolean(enabled);
            if (!this.state.defaults.snapToGrid) {
                this.snapIndicator = null;
            }
            this.saveNow();
            this.syncBackgroundUi();
            this.requestRender();
        }

        toggleSnapToGrid() {
            this.setSnapToGrid(!this.state.defaults.snapToGrid);
        }

        snapPoint(wx, wy, bypass) {
            if (!this.state.defaults.snapToGrid || bypass) {
                return { x: wx, y: wy, snapped: false };
            }
            const page = this.getActivePage();
            const bg = page.background;
            const zoom = page.zoom || 1;
            if (bg === 'dots') {
                let step = 24;
                if (zoom < 0.45) { step = 48; }
                if (zoom < 0.22) { step = 96; }
                return { x: Math.round(wx / step) * step, y: Math.round(wy / step) * step, snapped: true };
            }
            if (bg === 'grid') {
                const step = zoom < 0.4 ? 48 : 24;
                return { x: Math.round(wx / step) * step, y: Math.round(wy / step) * step, snapped: true };
            }
            if (bg === 'lined') {
                return { x: wx, y: Math.round(wy / 36) * 36, snapped: true };
            }
            if (bg === 'seyes') {
                return { x: Math.round(wx / 64) * 64, y: Math.round(wy / 16) * 16, snapped: true };
            }
            if (bg === 'millimeter') {
                const step = zoom < 0.55 ? 50 : 10;
                return { x: Math.round(wx / step) * step, y: Math.round(wy / step) * step, snapped: true };
            }
            if (bg === 'music') {
                const { startY, lineGap, staffPitch } = MUSIC_LAYOUT;
                const halfGap = lineGap / 2;
                const staffIdx = Math.round((wy - (startY + lineGap * 2)) / staffPitch);
                const staffTop = startY + staffIdx * staffPitch;
                const localStep = clamp(Math.round((wy - staffTop) / halfGap), -4, 12);
                return { x: wx, y: staffTop + localStep * halfGap, snapped: true };
            }
            if (bg === 'coords') {
                const step = COORDS_ORIGIN.step;
                const sx = COORDS_ORIGIN.x + Math.round((wx - COORDS_ORIGIN.x) / step) * step;
                const sy = COORDS_ORIGIN.y + Math.round((wy - COORDS_ORIGIN.y) / step) * step;
                return { x: sx, y: sy, snapped: true };
            }
            return { x: Math.round(wx / 20) * 20, y: Math.round(wy / 20) * 20, snapped: true };
        }

        applyProperty(prop, rawValue, options) {
            const opts = options || {};
            let value = rawValue;
            if (prop === 'strokeWidth' || prop === 'fontSize') {
                value = Number(rawValue);
            } else if (prop === 'lineRouting') {
                value = VALID_LINE_ROUTINGS.has(rawValue) ? rawValue : 'straight';
            }
            const selected = this.getSelectedElements();
            if (selected.length > 0) {
                const editable = selected.filter(el => !el.locked);
                if (editable.length === 0) {
                    return;
                }
                if (!opts.skipHistory) {
                    this.pushHistory();
                }
                for (const el of editable) {
                    if (prop === 'lineRouting') {
                        if (el.type !== 'arrow' && el.type !== 'line') {
                            continue;
                        }
                        if (el.lineRouting !== value) {
                            el.lineRouting = value;
                            el.curveOffset = null;
                        }
                        continue;
                    }
                    if (prop === 'fillColor' && value !== 'transparent' && el.fillStyle === 'none') {
                        el.fillStyle = 'hachure';
                    }
                    el[prop] = value;
                    if ((prop === 'fontSize' || prop === 'fontFamily') && el.type === 'text') {
                        this.recomputeTextBounds(el);
                    }
                    if (this.editingElementId === el.id) {
                        this.syncTextEditorStyle(el);
                    }
                }
                if (prop === 'fontFamily' && typeof document !== 'undefined' && document.fonts && typeof document.fonts.load === 'function') {
                    const fontCss = FONT_MAP[value] || FONT_MAP.school;
                    document.fonts.load('24px ' + fontCss).then(() => {
                        for (const el of editable) {
                            if (el.type === 'text' && el.text) {
                                this.recomputeTextBounds(el);
                            }
                        }
                        this.requestRender();
                    }).catch(() => { });
                }
                if (opts.skipSave) {
                    this.saveStateSoon();
                } else {
                    this.saveNow();
                }
                this.syncInspectorUi();
                this.requestRender();
                return;
            }
            this.state.defaults[prop] = value;
            if (prop === 'fillColor' && value !== 'transparent' && this.state.defaults.fillStyle === 'none') {
                this.state.defaults.fillStyle = 'hachure';
            }
            if (prop === 'fontFamily' && typeof document !== 'undefined' && document.fonts && typeof document.fonts.load === 'function') {
                const fontCss = FONT_MAP[value] || FONT_MAP.school;
                document.fonts.load('24px ' + fontCss).catch(() => { });
            }
            this.saveStateSoon();
            this.syncInspectorUi();
        }

        setCustomColor(prop, hexColor, options) {
            if (prop !== 'strokeColor' && prop !== 'fillColor') {
                return false;
            }
            if (typeof hexColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hexColor)) {
                return false;
            }
            const normalized = hexColor.toLowerCase();
            if (prop === 'fillColor') {
                this.state.defaults.customFillColor = normalized;
            } else {
                this.state.defaults.customStrokeColor = normalized;
            }
            this.applyProperty(prop, normalized, options);
            return true;
        }

        recomputeTextBounds(el) {
            if (!this.ctx) {
                return;
            }
            const fontCss = FONT_MAP[el.fontFamily] || FONT_MAP.school;
            this.ctx.save();
            this.ctx.font = el.fontSize + 'px ' + fontCss;
            const lines = (el.text || 'Texte').split('\n');
            let maxW = 60;
            for (const line of lines) {
                const w = this.ctx.measureText(line || ' ').width;
                if (w > maxW) {
                    maxW = w;
                }
            }
            this.ctx.restore();
            el.width = Math.max(80, Math.ceil(maxW + 24));
            el.height = Math.max(36, Math.ceil(lines.length * el.fontSize * 1.3 + 12));
        }

        addElement(spec) {
            const defs = this.state.defaults;
            const el = sanitizeElement({
                seed: Math.floor(Math.random() * 1e9),
                strokeColor: defs.strokeColor,
                fillColor: spec.type === 'sticky' && defs.fillColor === 'transparent' ? '#fde047' : defs.fillColor,
                fillStyle: spec.type === 'sticky' ? 'solid' : defs.fillStyle,
                strokeWidth: defs.strokeWidth,
                renderStyle: defs.renderStyle,
                strokeDash: defs.strokeDash,
                lineRouting: defs.lineRouting,
                fontFamily: defs.fontFamily,
                fontSize: defs.fontSize,
                ...spec
            });
            if (!el) {
                return null;
            }
            const page = this.getActivePage();
            this.pushHistory();
            page.elements.push(el);
            this.updateBoundConnectors();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            return el;
        }

        updateBoundConnectors() {
            const page = this.getActivePage();
            const byId = new Map(page.elements.map(el => [el.id, el]));
            for (const el of page.elements) {
                if (el.type !== 'arrow' && el.type !== 'line') {
                    continue;
                }
                const absPts = [
                    [el.x + el.points[0][0], el.y + el.points[0][1]],
                    [el.x + el.points[1][0], el.y + el.points[1][1]]
                ];
                let changed = false;
                if (el.startBinding && byId.has(el.startBinding.elementId)) {
                    const anchor = getAnchorPointOnShape(byId.get(el.startBinding.elementId), el.startBinding.side);
                    absPts[0] = [anchor.x, anchor.y];
                    changed = true;
                }
                if (el.endBinding && byId.has(el.endBinding.elementId)) {
                    const anchor = getAnchorPointOnShape(byId.get(el.endBinding.elementId), el.endBinding.side);
                    absPts[1] = [anchor.x, anchor.y];
                    changed = true;
                }
                if (changed) {
                    el.x = absPts[0][0];
                    el.y = absPts[0][1];
                    el.points = [[0, 0], [absPts[1][0] - absPts[0][0], absPts[1][1] - absPts[0][1]]];
                }
            }
        }

        getElementMap(page) {
            const target = page || this.getActivePage();
            return new Map(target.elements.map(item => [item.id, item]));
        }

        findNearestBinding(wx, wy, ignoreId) {
            const page = this.getActivePage();
            const sides = ['top', 'right', 'bottom', 'left'];
            const threshold = 24 / page.zoom;
            let best = null;
            let bestDist = threshold;
            for (let i = page.elements.length - 1; i >= 0; i--) {
                const el = page.elements[i];
                if (el.id === ignoreId || !isBindableShape(el)) {
                    continue;
                }
                for (const side of sides) {
                    const pt = getAnchorPointOnShape(el, side);
                    const d = Math.hypot(wx - pt.x, wy - pt.y);
                    if (d <= bestDist) {
                        bestDist = d;
                        best = { elementId: el.id, side, point: pt };
                    }
                }
            }
            return best;
        }

        addPage() {
            this.commitTextEditor();
            const curBg = this.getActivePage().background;
            const newPage = createBlankPage(this.state.pages.length, curBg);
            this.state.pages.push(newPage);
            this.state.activePageIndex = this.state.pages.length - 1;
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            announce(t('tableau_blanc.announce_page_added', 'Page ajoutée ({current}/{total})', {
                current: this.state.activePageIndex + 1,
                total: this.state.pages.length
            }));
            playUiSound('click');
            return newPage;
        }

        duplicatePage() {
            this.commitTextEditor();
            const current = this.getActivePage();
            const copy = cloneValue(current);
            copy.id = createBlankPage(this.state.pages.length, current.background).id;
            copy.name = current.name + ' (2)';
            const idMap = new Map();
            for (const el of copy.elements) {
                const nextId = makeId();
                idMap.set(el.id, nextId);
                el.id = nextId;
            }
            for (const el of copy.elements) {
                if (el.startBinding && idMap.has(el.startBinding.elementId)) {
                    el.startBinding.elementId = idMap.get(el.startBinding.elementId);
                }
                if (el.endBinding && idMap.has(el.endBinding.elementId)) {
                    el.endBinding.elementId = idMap.get(el.endBinding.elementId);
                }
            }
            this.state.pages.splice(this.state.activePageIndex + 1, 0, copy);
            this.state.activePageIndex += 1;
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            playUiSound('click');
            return copy;
        }

        switchPage(index) {
            if (index < 0 || index >= this.state.pages.length) {
                return false;
            }
            this.commitTextEditor();
            this.state.activePageIndex = index;
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            announce(t('tableau_blanc.announce_page_switch', 'Page {current} sur {total}', {
                current: this.state.activePageIndex + 1,
                total: this.state.pages.length
            }));
            return true;
        }

        deletePage() {
            if (this.state.pages.length <= 1) {
                return false;
            }
            this.commitTextEditor();
            const removed = this.state.pages.splice(this.state.activePageIndex, 1)[0];
            this.undoStacks.delete(removed.id);
            this.redoStacks.delete(removed.id);
            if (this.state.activePageIndex >= this.state.pages.length) {
                this.state.activePageIndex = this.state.pages.length - 1;
            }
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            playUiSound('click');
            return true;
        }

        clearPage() {
            this.commitTextEditor();
            const page = this.getActivePage();
            if (page.elements.length === 0) {
                return false;
            }
            this.pushHistory();
            page.elements = [];
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            notify(t('tableau_blanc.toast_page_cleared', 'Page effacée'), 'info');
            return true;
        }

        clearAnnotations() {
            this.commitTextEditor();
            const page = this.getActivePage();
            const isRemovableInk = (el) => !el.locked && (el.type === 'pen' || el.type === 'highlighter');
            if (!page.elements.some(isRemovableInk)) {
                return false;
            }
            this.pushHistory();
            const removedIds = new Set(page.elements.filter(isRemovableInk).map(el => el.id));
            page.elements = page.elements.filter(el => !removedIds.has(el.id));
            for (const id of removedIds) {
                this.selectedIds.delete(id);
            }
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            notify(t('tableau_blanc.toast_ink_cleared', 'Tracés effacés'), 'info');
            return true;
        }

        printBoard() {
            this.commitTextEditor();
            this.closePopovers();
            this.render();
            if (typeof window !== 'undefined' && typeof window.print === 'function') {
                window.print();
            }
        }

        deleteSelection() {
            const selected = this.getSelectedElements().filter(el => !el.locked);
            if (selected.length === 0) {
                return false;
            }
            const delIds = new Set(selected.map(el => el.id));
            const page = this.getActivePage();
            this.pushHistory();
            page.elements = page.elements.filter(el => !delIds.has(el.id));
            for (const el of page.elements) {
                if (el.startBinding && delIds.has(el.startBinding.elementId)) {
                    el.startBinding = null;
                }
                if (el.endBinding && delIds.has(el.endBinding.elementId)) {
                    el.endBinding = null;
                }
            }
            this.selectedIds.clear();
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            return true;
        }

        duplicateSelection() {
            const selected = this.getSelectedElements();
            if (selected.length === 0) {
                return [];
            }
            const page = this.getActivePage();
            this.pushHistory();
            const created = [];
            this.selectedIds.clear();
            for (const el of selected) {
                const copy = cloneValue(el);
                copy.id = makeId();
                copy.seed = Math.floor(Math.random() * 1e9);
                copy.x += 24;
                copy.y += 24;
                copy.locked = false;
                if (copy.startBinding) { copy.startBinding = null; }
                if (copy.endBinding) { copy.endBinding = null; }
                page.elements.push(copy);
                this.selectedIds.add(copy.id);
                created.push(copy);
            }
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
            return created;
        }

        bringSelectionToFront() {
            if (this.selectedIds.size === 0) {
                return;
            }
            const page = this.getActivePage();
            this.pushHistory();
            const stay = page.elements.filter(el => !this.selectedIds.has(el.id));
            const move = page.elements.filter(el => this.selectedIds.has(el.id));
            page.elements = stay.concat(move);
            this.saveNow();
            this.requestRender();
        }

        sendSelectionToBack() {
            if (this.selectedIds.size === 0) {
                return;
            }
            const page = this.getActivePage();
            this.pushHistory();
            const stay = page.elements.filter(el => !this.selectedIds.has(el.id));
            const move = page.elements.filter(el => this.selectedIds.has(el.id));
            page.elements = move.concat(stay);
            this.saveNow();
            this.requestRender();
        }

        toggleLockSelection() {
            const selected = this.getSelectedElements();
            if (selected.length === 0) {
                return;
            }
            this.pushHistory();
            const anyUnlocked = selected.some(el => !el.locked);
            for (const el of selected) {
                el.locked = anyUnlocked;
            }
            this.saveNow();
            this.syncInspectorUi();
            this.requestRender();
        }

        screenToWorld(sx, sy) {
            const page = this.getActivePage();
            return {
                x: (sx - page.panX) / page.zoom,
                y: (sy - page.panY) / page.zoom
            };
        }

        worldToScreen(wx, wy) {
            const page = this.getActivePage();
            return {
                x: wx * page.zoom + page.panX,
                y: wy * page.zoom + page.panY
            };
        }

        zoomAt(factor, clientCenterX, clientCenterY) {
            const page = this.getActivePage();
            const prevZoom = page.zoom;
            const nextZoom = clamp(prevZoom * factor, 0.1, 5.0);
            if (nextZoom === prevZoom) {
                return;
            }
            const rect = this.canvas ? this.canvas.getBoundingClientRect() : { left: 0, top: 0, width: 800, height: 600 };
            const cx = clientCenterX !== undefined ? clientCenterX - rect.left : rect.width / 2;
            const cy = clientCenterY !== undefined ? clientCenterY - rect.top : rect.height / 2;
            const wx = (cx - page.panX) / prevZoom;
            const wy = (cy - page.panY) / prevZoom;
            page.zoom = nextZoom;
            page.panX = cx - wx * nextZoom;
            page.panY = cy - wy * nextZoom;
            this.saveStateSoon();
            this.syncZoomUi();
            this.requestRender();
        }

        resetZoom() {
            const page = this.getActivePage();
            const rect = this.canvas ? this.canvas.getBoundingClientRect() : { width: 800, height: 600 };
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const wx = (cx - page.panX) / page.zoom;
            const wy = (cy - page.panY) / page.zoom;
            page.zoom = 1;
            page.panX = cx - wx;
            page.panY = cy - wy;
            this.saveStateSoon();
            this.syncZoomUi();
            this.requestRender();
        }

        fitToContent() {
            const page = this.getActivePage();
            if (page.elements.length === 0) {
                page.zoom = 1;
                page.panX = 0;
                page.panY = 0;
                this.saveStateSoon();
                this.syncZoomUi();
                this.requestRender();
                return;
            }
            const bbox = this.getContentBounds(page.elements);
            const rect = this.canvas ? this.canvas.getBoundingClientRect() : { width: 900, height: 600 };
            const pad = 80;
            const availW = Math.max(120, rect.width - pad * 2);
            const availH = Math.max(120, rect.height - pad * 2);
            const zoom = clamp(Math.min(availW / bbox.width, availH / bbox.height), 0.15, 2.0);
            page.zoom = zoom;
            page.panX = rect.width / 2 - (bbox.x + bbox.width / 2) * zoom;
            page.panY = rect.height / 2 - (bbox.y + bbox.height / 2) * zoom;
            this.saveStateSoon();
            this.syncZoomUi();
            this.requestRender();
        }

        getContentBounds(elements, byId) {
            if (!elements || elements.length === 0) {
                return { x: 0, y: 0, width: 800, height: 500 };
            }
            const map = byId || this.getElementMap();
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            for (const el of elements) {
                const b = getElementBounds(el, map);
                if (b.x < minX) { minX = b.x; }
                if (b.y < minY) { minY = b.y; }
                if (b.x + b.width > maxX) { maxX = b.x + b.width; }
                if (b.y + b.height > maxY) { maxY = b.y + b.height; }
            }
            return {
                x: minX,
                y: minY,
                width: Math.max(16, maxX - minX),
                height: Math.max(16, maxY - minY)
            };
        }

        exportJSON() {
            return JSON.stringify(this.state, null, 2);
        }

        importJSON(jsonStr) {
            try {
                const parsed = JSON.parse(jsonStr);
                const clean = sanitizeBoardData(parsed);
                if (!clean) {
                    notify(t('tableau_blanc.toast_invalid_file', 'Fichier de tableau invalide'), 'error');
                    return false;
                }
                this.state = clean;
                this.selectedIds.clear();
                this.undoStacks.clear();
                this.redoStacks.clear();
                this.saveNow();
                this.syncAllUi();
                this.requestRender();
                notify(t('tableau_blanc.toast_loaded', 'Tableau importé avec succès'), 'success');
                return true;
            } catch (_err) {
                notify(t('tableau_blanc.toast_invalid_file', 'Fichier de tableau invalide'), 'error');
                return false;
            }
        }

        exportSVG() {
            const page = this.getActivePage();
            const dark = isDarkTheme();
            const pad = 32;
            const bbox = this.getContentBounds(page.elements);
            const vx = bbox.x - pad;
            const vy = bbox.y - pad;
            const vw = Math.ceil(bbox.width + pad * 2);
            const vh = Math.ceil(bbox.height + pad * 2);
            const bgColor = dark ? '#0f172a' : '#fcfcfd';

            const byId = this.getElementMap(page);
            const parts = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                `<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="${vx} ${vy} ${vw} ${vh}">`,
                `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="${bgColor}"/>`
            ];

            for (const el of page.elements) {
                const stroke = resolveRenderColor(el.strokeColor, dark);
                const fillRaw = el.fillColor === 'transparent' ? 'none' : resolveRenderColor(el.fillColor, dark);
                const dotGap = Math.max(8, Math.round((el.strokeWidth || 2) * 2.6));
                const dashAttr = el.strokeDash === 'dashed'
                    ? ' stroke-dasharray="10 7" stroke-linecap="round"'
                    : (el.strokeDash === 'dotted' ? ` stroke-dasharray="0.01 ${dotGap}" stroke-linecap="round"` : '');
                const cx = el.x + (el.width || 0) / 2;
                const cy = el.y + (el.height || 0) / 2;
                const rotAttr = el.angle ? ` transform="rotate(${(el.angle * 180 / Math.PI).toFixed(2)} ${cx} ${cy})"` : '';

                if (el.type === 'rect' || el.type === 'sticky') {
                    const rx = el.type === 'rect' ? 8 : 2;
                    parts.push(`<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" rx="${rx}" ${getSvgFillAttrs(el, fillRaw)} stroke="${stroke}" stroke-width="${el.strokeWidth}"${dashAttr}${rotAttr}/>`);
                    if (el.text) {
                        parts.push(this.renderSvgText(el, dark));
                    }
                } else if (el.type === 'diamond') {
                    const pts = `${cx},${el.y} ${el.x + el.width},${cy} ${cx},${el.y + el.height} ${el.x},${cy}`;
                    parts.push(`<polygon points="${pts}" ${getSvgFillAttrs(el, fillRaw)} stroke="${stroke}" stroke-width="${el.strokeWidth}"${dashAttr}${rotAttr}/>`);
                    if (el.text) {
                        parts.push(this.renderSvgText(el, dark));
                    }
                } else if (el.type === 'ellipse') {
                    parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${el.width / 2}" ry="${el.height / 2}" ${getSvgFillAttrs(el, fillRaw)} stroke="${stroke}" stroke-width="${el.strokeWidth}"${dashAttr}${rotAttr}/>`);
                    if (el.text) {
                        parts.push(this.renderSvgText(el, dark));
                    }
                } else if (el.type === 'line' || el.type === 'arrow') {
                    const geom = getConnectorGeometry(el, byId);
                    if (geom.routing === 'curved') {
                        const d = `M ${geom.x1.toFixed(1)} ${geom.y1.toFixed(1)} Q ${geom.ctrlX.toFixed(1)} ${geom.ctrlY.toFixed(1)} ${geom.x2.toFixed(1)} ${geom.y2.toFixed(1)}`;
                        parts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${el.strokeWidth}" stroke-linecap="round"${dashAttr}/>`);
                    } else if (geom.routing === 'elbow') {
                        const ptsAttr = geom.elbowPoints.map(pt => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
                        parts.push(`<polyline points="${ptsAttr}" fill="none" stroke="${stroke}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`);
                    } else {
                        parts.push(`<line x1="${geom.x1}" y1="${geom.y1}" x2="${geom.x2}" y2="${geom.y2}" stroke="${stroke}" stroke-width="${el.strokeWidth}" stroke-linecap="round"${dashAttr}/>`);
                    }
                    if (el.type === 'arrow') {
                        const ah = getArrowheadPoints(geom.x2, geom.y2, geom.endAngle, 12 + el.strokeWidth * 1.4);
                        parts.push(`<polyline points="${ah.p1x},${ah.p1y} ${geom.x2},${geom.y2} ${ah.p2x},${ah.p2y}" fill="none" stroke="${stroke}" stroke-width="${el.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`);
                    }
                } else if (el.type === 'pen' || el.type === 'highlighter') {
                    const d = el.points.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${(el.x + pt[0]).toFixed(1)} ${(el.y + pt[1]).toFixed(1)}`).join(' ');
                    const op = el.type === 'highlighter' ? ' stroke-opacity="0.36"' : '';
                    const effWidth = getEffectiveStrokeWidth(el);
                    const penDash = el.type === 'highlighter' ? '' : dashAttr;
                    parts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${effWidth}" stroke-linecap="round" stroke-linejoin="round"${penDash}${op}/>`);
                } else if (el.type === 'text') {
                    parts.push(this.renderSvgText(el, dark));
                } else if (el.type === 'image') {
                    parts.push(`<image x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" href="${escapeXml(el.dataUrl)}"${rotAttr}/>`);
                }
            }
            parts.push('</svg>');
            return parts.join('\n');
        }

        renderSvgText(el, dark) {
            const stroke = resolveRenderColor(el.strokeColor, dark);
            const fontCss = escapeXml(FONT_MAP[el.fontFamily] || FONT_MAP.school);
            const lines = (el.text || '').split('\n');
            const cx = el.x + el.width / 2;
            const cy = el.y + el.height / 2;
            const rotAttr = el.angle ? ` transform="rotate(${(el.angle * 180 / Math.PI).toFixed(2)} ${cx} ${cy})"` : '';
            const lineH = el.fontSize * 1.25;
            const startY = cy - (lines.length * lineH) / 2 + el.fontSize * 0.65;
            return lines.map((line, i) =>
                `<text x="${cx}" y="${(startY + i * lineH).toFixed(1)}" text-anchor="middle" fill="${stroke}" font-family="${fontCss}" font-size="${el.fontSize}"${rotAttr}>${escapeXml(line)}</text>`
            ).join('\n');
        }

        renderToExportCanvas() {
            const page = this.getActivePage();
            const dark = isDarkTheme();
            const pad = 32;
            const scale = 2;
            const bbox = this.getContentBounds(page.elements);
            const w = Math.ceil(bbox.width + pad * 2);
            const h = Math.ceil(bbox.height + pad * 2);
            const off = document.createElement('canvas');
            off.width = w * scale;
            off.height = h * scale;
            const octx = off.getContext('2d');
            if (!octx) {
                return null;
            }
            octx.scale(scale, scale);
            octx.fillStyle = dark ? '#0f172a' : '#fcfcfd';
            octx.fillRect(0, 0, w, h);
            const byId = this.getElementMap(page);
            octx.save();
            octx.translate(-bbox.x + pad, -bbox.y + pad);
            for (const el of page.elements) {
                this.drawElement(octx, el, dark, byId);
            }
            octx.restore();
            return off;
        }

        exportPNG() {
            const off = this.renderToExportCanvas();
            if (!off) {
                return;
            }
            off.toBlob((blob) => {
                if (!blob) {
                    return;
                }
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `tableau-blanc-page-${this.state.activePageIndex + 1}.png`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                notify(t('tableau_blanc.toast_exported_png', 'Image PNG exportée'), 'success');
            }, 'image/png');
        }

        copyPNG() {
            const off = this.renderToExportCanvas();
            if (!off || !navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
                notify(t('tableau_blanc.toast_copy_unsupported', 'Copie directe indisponible sur ce navigateur'), 'warning');
                return;
            }
            off.toBlob(async (blob) => {
                if (!blob) {
                    return;
                }
                try {
                    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
                    notify(t('tableau_blanc.toast_copied_png', 'Image copiée dans le presse-papiers'), 'success');
                } catch (_err) {
                    notify(t('tableau_blanc.toast_copy_unsupported', 'Copie directe indisponible sur ce navigateur'), 'warning');
                }
            }, 'image/png');
        }

        downloadFile(filename, content, mimeType) {
            const blob = new Blob([content], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        resize() {
            if (!this.canvas || !this.workspace) {
                return;
            }
            const rect = this.workspace.getBoundingClientRect();
            const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
            this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            this.requestRender();
        }

        requestRender() {
            if (this.renderQueued) {
                return;
            }
            this.renderQueued = true;
            const raf = typeof window !== 'undefined' && window.requestAnimationFrame
                ? window.requestAnimationFrame.bind(window)
                : (cb) => setTimeout(cb, 0);
            raf(() => {
                this.renderQueued = false;
                this.render();
            });
        }

        render() {
            if (!this.ctx || !this.canvas) {
                return;
            }
            const ctx = this.ctx;
            const page = this.getActivePage();
            const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
            const viewW = this.canvas.width / dpr;
            const viewH = this.canvas.height / dpr;
            const dark = isDarkTheme();

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.fillStyle = dark ? '#0f172a' : (document.body.classList.contains('high-contrast') ? '#ffffff' : '#fcfcfd');
            ctx.fillRect(0, 0, viewW, viewH);

            this.drawBackground(ctx, page, viewW, viewH, dark);

            ctx.save();
            ctx.translate(page.panX, page.panY);
            ctx.scale(page.zoom, page.zoom);

            const byId = this.getElementMap(page);
            for (const el of page.elements) {
                this.drawElement(ctx, el, dark, byId);
            }

            if (this.selectedIds.size > 0 && this.activeTool === 'select') {
                this.drawSelectionOverlay(ctx, page, byId);
            }

            if (this.marqueeRect) {
                ctx.save();
                ctx.fillStyle = 'rgba(37, 99, 235, 0.10)';
                ctx.strokeStyle = '#2563eb';
                ctx.lineWidth = 1.2 / page.zoom;
                ctx.setLineDash([6 / page.zoom, 4 / page.zoom]);
                ctx.fillRect(this.marqueeRect.x, this.marqueeRect.y, this.marqueeRect.width, this.marqueeRect.height);
                ctx.strokeRect(this.marqueeRect.x, this.marqueeRect.y, this.marqueeRect.width, this.marqueeRect.height);
                ctx.restore();
            }

            if (this.snapIndicator) {
                const r = 5.5 / page.zoom;
                ctx.save();
                ctx.strokeStyle = '#2563eb';
                ctx.fillStyle = 'rgba(37, 99, 235, 0.20)';
                ctx.lineWidth = 1.6 / page.zoom;
                ctx.beginPath();
                ctx.arc(this.snapIndicator.x, this.snapIndicator.y, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }

            ctx.restore();

            const emptyHint = document.getElementById('wbEmptyHint');
            if (emptyHint) {
                emptyHint.hidden = page.elements.length > 0;
            }
        }

        drawBackground(ctx, page, viewW, viewH, dark) {
            const bg = page.background;
            if (bg === 'plain') {
                return;
            }
            const zoom = page.zoom;
            const intensity = clamp(Math.round(Number(this.state.defaults.bgIntensity)) || 2, 1, 4);
            const mult = BG_INTENSITY_MULT[intensity] || 1.55;
            const tone = (rgbLight, rgbDark, baseAlpha, maxAlpha) => {
                const rgb = dark ? rgbDark : rgbLight;
                const alpha = clamp(baseAlpha * mult, 0.05, maxAlpha || 0.90);
                return `rgba(${rgb}, ${alpha.toFixed(3)})`;
            };
            const gridColor = tone('15, 23, 42', '248, 250, 252', 0.14, 0.72);
            const majorColor = tone('15, 23, 42', '248, 250, 252', 0.24, 0.90);
            const marginColor = tone('225, 29, 72', '251, 113, 133', 0.26, 0.85);

            const left = -page.panX / zoom;
            const top = -page.panY / zoom;
            const right = (viewW - page.panX) / zoom;
            const bottom = (viewH - page.panY) / zoom;

            ctx.save();
            ctx.translate(page.panX, page.panY);
            ctx.scale(zoom, zoom);

            if (bg === 'dots') {
                let step = 24;
                if (zoom < 0.45) { step = 48; }
                if (zoom < 0.22) { step = 96; }
                const startX = Math.floor(left / step) * step;
                const startY = Math.floor(top / step) * step;
                const size = Math.max(1.4, (1.45 + (intensity - 1) * 0.22) / Math.sqrt(zoom));
                ctx.fillStyle = tone('15, 23, 42', '248, 250, 252', 0.20, 0.88);
                for (let gx = startX; gx <= right; gx += step) {
                    for (let gy = startY; gy <= bottom; gy += step) {
                        ctx.beginPath();
                        ctx.arc(gx, gy, size * 0.65, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            } else if (bg === 'grid') {
                let step = 24;
                if (zoom < 0.4) { step = 48; }
                const major = step * 5;
                const startX = Math.floor(left / step) * step;
                const startY = Math.floor(top / step) * step;
                ctx.lineWidth = 1 / zoom;
                for (let gx = startX; gx <= right; gx += step) {
                    ctx.strokeStyle = (Math.round(gx) % major === 0) ? majorColor : gridColor;
                    ctx.beginPath();
                    ctx.moveTo(gx, top);
                    ctx.lineTo(gx, bottom);
                    ctx.stroke();
                }
                for (let gy = startY; gy <= bottom; gy += step) {
                    ctx.strokeStyle = (Math.round(gy) % major === 0) ? majorColor : gridColor;
                    ctx.beginPath();
                    ctx.moveTo(left, gy);
                    ctx.lineTo(right, gy);
                    ctx.stroke();
                }
            } else if (bg === 'lined') {
                const step = 36;
                const startY = Math.floor(top / step) * step;
                ctx.lineWidth = 1 / zoom;
                ctx.strokeStyle = majorColor;
                for (let gy = startY; gy <= bottom; gy += step) {
                    ctx.beginPath();
                    ctx.moveTo(left, gy);
                    ctx.lineTo(right, gy);
                    ctx.stroke();
                }
                ctx.strokeStyle = marginColor;
                ctx.lineWidth = 1.6 / zoom;
                ctx.beginPath();
                ctx.moveTo(110, top);
                ctx.lineTo(110, bottom);
                ctx.stroke();
            } else if (bg === 'seyes') {
                const major = 64;
                const minor = 16;
                const startX = Math.floor(left / major) * major;
                const startY = Math.floor(top / minor) * minor;
                const minorCol = tone('37, 99, 235', '125, 211, 252', 0.13, 0.56);
                const majorCol = tone('67, 56, 202', '165, 180, 252', 0.28, 0.90);
                const vertCol = tone('59, 130, 246', '147, 197, 253', 0.18, 0.72);

                // Vertical Seyès columns (every 64 px)
                ctx.lineWidth = 1 / zoom;
                ctx.strokeStyle = vertCol;
                for (let gx = startX; gx <= right; gx += major) {
                    ctx.beginPath();
                    ctx.moveTo(gx, top);
                    ctx.lineTo(gx, bottom);
                    ctx.stroke();
                }
                // Horizontal interlignes (every 16 px) and major baselines (every 64 px)
                for (let gy = startY; gy <= bottom; gy += minor) {
                    const isMajor = Math.round(gy) % major === 0;
                    ctx.strokeStyle = isMajor ? majorCol : minorCol;
                    ctx.lineWidth = (isMajor ? 1.5 : 0.85) / zoom;
                    ctx.beginPath();
                    ctx.moveTo(left, gy);
                    ctx.lineTo(right, gy);
                    ctx.stroke();
                }
                // Left red Seyès margin line
                ctx.strokeStyle = marginColor;
                ctx.lineWidth = 1.8 / zoom;
                ctx.beginPath();
                ctx.moveTo(128, top);
                ctx.lineTo(128, bottom);
                ctx.stroke();
            } else if (bg === 'millimeter') {
                const fine = 10;
                const mid = 50;
                const major = 100;
                const showFine = zoom >= 0.55;
                const step = showFine ? fine : mid;
                const startX = Math.floor(left / step) * step;
                const startY = Math.floor(top / step) * step;
                const fineCol = tone('15, 23, 42', '248, 250, 252', 0.08, 0.42);
                const midCol = tone('15, 23, 42', '248, 250, 252', 0.16, 0.68);
                const majCol = tone('15, 23, 42', '248, 250, 252', 0.28, 0.90);

                for (let gx = startX; gx <= right; gx += step) {
                    const rx = Math.round(gx);
                    const isMaj = rx % major === 0;
                    const isMid = !isMaj && rx % mid === 0;
                    ctx.strokeStyle = isMaj ? majCol : (isMid ? midCol : fineCol);
                    ctx.lineWidth = (isMaj ? 1.5 : (isMid ? 1.05 : 0.7)) / zoom;
                    ctx.beginPath();
                    ctx.moveTo(gx, top);
                    ctx.lineTo(gx, bottom);
                    ctx.stroke();
                }
                for (let gy = startY; gy <= bottom; gy += step) {
                    const ry = Math.round(gy);
                    const isMaj = ry % major === 0;
                    const isMid = !isMaj && ry % mid === 0;
                    ctx.strokeStyle = isMaj ? majCol : (isMid ? midCol : fineCol);
                    ctx.lineWidth = (isMaj ? 1.5 : (isMid ? 1.05 : 0.7)) / zoom;
                    ctx.beginPath();
                    ctx.moveTo(left, gy);
                    ctx.lineTo(right, gy);
                    ctx.stroke();
                }
            } else if (bg === 'music') {
                const { startY, lineGap, staffPitch } = MUSIC_LAYOUT;
                const firstStaff = Math.floor((top - startY) / staffPitch) - 1;
                const lastStaff = Math.ceil((bottom - startY) / staffPitch) + 1;
                ctx.strokeStyle = majorColor;
                ctx.lineWidth = 1.25 / zoom;
                for (let s = firstStaff; s <= lastStaff; s++) {
                    const base = startY + s * staffPitch;
                    for (let l = 0; l < 5; l++) {
                        const y = base + l * lineGap;
                        if (y < top - 20 || y > bottom + 20) {
                            continue;
                        }
                        ctx.beginPath();
                        ctx.moveTo(left, y);
                        ctx.lineTo(right, y);
                        ctx.stroke();
                    }
                }
            } else if (bg === 'coords') {
                const { x: ox, y: oy, step } = COORDS_ORIGIN;
                const startX = ox + Math.floor((left - ox) / step) * step;
                const startY = oy + Math.floor((top - oy) / step) * step;
                const axisCol = tone('15, 23, 42', '248, 250, 252', 0.42, 0.94);

                // Unit grid
                ctx.lineWidth = 1 / zoom;
                ctx.strokeStyle = gridColor;
                for (let gx = startX; gx <= right; gx += step) {
                    if (Math.round(gx) === ox) { continue; }
                    ctx.beginPath();
                    ctx.moveTo(gx, top);
                    ctx.lineTo(gx, bottom);
                    ctx.stroke();
                }
                for (let gy = startY; gy <= bottom; gy += step) {
                    if (Math.round(gy) === oy) { continue; }
                    ctx.beginPath();
                    ctx.moveTo(left, gy);
                    ctx.lineTo(right, gy);
                    ctx.stroke();
                }

                // Axes X & Y
                ctx.strokeStyle = axisCol;
                ctx.fillStyle = axisCol;
                ctx.lineWidth = 2 / zoom;
                if (oy >= top - 40 && oy <= bottom + 40) {
                    ctx.beginPath();
                    ctx.moveTo(left, oy);
                    ctx.lineTo(right - 14 / zoom, oy);
                    ctx.stroke();
                    // +X arrowhead
                    const ax = right - 10 / zoom;
                    const ah = 7 / zoom;
                    ctx.beginPath();
                    ctx.moveTo(ax, oy);
                    ctx.lineTo(ax - ah * 1.4, oy - ah * 0.65);
                    ctx.lineTo(ax - ah * 1.4, oy + ah * 0.65);
                    ctx.closePath();
                    ctx.fill();
                }
                if (ox >= left - 40 && ox <= right + 40) {
                    ctx.beginPath();
                    ctx.moveTo(ox, bottom);
                    ctx.lineTo(ox, top + 14 / zoom);
                    ctx.stroke();
                    // +Y arrowhead
                    const ay = top + 10 / zoom;
                    const ah = 7 / zoom;
                    ctx.beginPath();
                    ctx.moveTo(ox, ay);
                    ctx.lineTo(ox - ah * 0.65, ay + ah * 1.4);
                    ctx.lineTo(ox + ah * 0.65, ay + ah * 1.4);
                    ctx.closePath();
                    ctx.fill();
                }

                // Unit ticks & numeric labels
                const labelEvery = zoom < 0.45 ? 5 : (zoom < 0.8 ? 2 : 1);
                const tickHalf = 4 / zoom;
                const fontPx = Math.round(11 / zoom);
                ctx.font = `600 ${fontPx}px "Outfit", sans-serif`;
                ctx.lineWidth = 1.4 / zoom;

                if (oy >= top - 40 && oy <= bottom + 40) {
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'top';
                    for (let gx = startX; gx <= right; gx += step) {
                        const unit = Math.round((gx - ox) / step);
                        if (unit === 0) { continue; }
                        ctx.beginPath();
                        ctx.moveTo(gx, oy - tickHalf);
                        ctx.lineTo(gx, oy + tickHalf);
                        ctx.stroke();
                        if (unit % labelEvery === 0 && gx < right - 26 / zoom) {
                            ctx.fillText(String(unit), gx, oy + tickHalf + 3 / zoom);
                        }
                    }
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText('x', right - 14 / zoom, oy - 8 / zoom);
                }

                if (ox >= left - 40 && ox <= right + 40) {
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'middle';
                    for (let gy = startY; gy <= bottom; gy += step) {
                        const unit = Math.round((oy - gy) / step);
                        if (unit === 0) { continue; }
                        ctx.beginPath();
                        ctx.moveTo(ox - tickHalf, gy);
                        ctx.lineTo(ox + tickHalf, gy);
                        ctx.stroke();
                        if (unit % labelEvery === 0 && gy > top + 26 / zoom) {
                            ctx.fillText(String(unit), ox - tickHalf - 4 / zoom, gy);
                        }
                    }
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'top';
                    ctx.fillText('y', ox + 10 / zoom, top + 12 / zoom);
                }

                if (ox >= left && ox <= right && oy >= top && oy <= bottom) {
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'top';
                    ctx.fillText('0', ox - 6 / zoom, oy + 6 / zoom);
                }
            }
            ctx.restore();
        }

        drawElement(ctx, el, dark, byId) {
            if (el.type === 'pen' || el.type === 'highlighter') {
                const effWidth = getEffectiveStrokeWidth(el);
                ctx.save();
                ctx.translate(el.x, el.y);
                const stroke = resolveRenderColor(el.strokeColor, dark);
                ctx.strokeStyle = stroke;
                ctx.fillStyle = stroke;
                ctx.lineWidth = effWidth;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.globalAlpha = el.type === 'highlighter' ? 0.36 : 1;
                if (el.type === 'highlighter') {
                    ctx.setLineDash([]);
                } else {
                    applyStrokeDash(ctx, el.strokeDash, effWidth);
                }
                drawFreehandPoints(ctx, el.points);
                ctx.restore();
                return;
            }

            if (el.type === 'line' || el.type === 'arrow') {
                const geom = getConnectorGeometry(el, byId || this.getElementMap());
                const stroke = resolveRenderColor(el.strokeColor, dark);
                ctx.save();
                ctx.strokeStyle = stroke;
                ctx.lineWidth = el.strokeWidth;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                applyStrokeDash(ctx, el.strokeDash, el.strokeWidth);
                const singlePass = el.strokeDash === 'dotted' || el.strokeDash === 'dashed';
                if (geom.routing === 'curved') {
                    if (el.renderStyle === 'sketch') {
                        drawSketchQuadratic(ctx, geom.x1, geom.y1, geom.ctrlX, geom.ctrlY, geom.x2, geom.y2, el.seed, 2.2, singlePass);
                    } else {
                        ctx.beginPath();
                        ctx.moveTo(geom.x1, geom.y1);
                        ctx.quadraticCurveTo(geom.ctrlX, geom.ctrlY, geom.x2, geom.y2);
                        ctx.stroke();
                    }
                } else if (geom.routing === 'elbow') {
                    if (el.renderStyle === 'sketch') {
                        for (let i = 1; i < geom.elbowPoints.length; i++) {
                            const pA = geom.elbowPoints[i - 1];
                            const pB = geom.elbowPoints[i];
                            if (Math.hypot(pB[0] - pA[0], pB[1] - pA[1]) > 0.5) {
                                drawSketchLine(ctx, pA[0], pA[1], pB[0], pB[1], el.seed + i * 31, 2.0, singlePass);
                            }
                        }
                    } else {
                        traceCleanElbow(ctx, geom.elbowPoints);
                    }
                } else if (el.renderStyle === 'sketch') {
                    drawSketchLine(ctx, geom.x1, geom.y1, geom.x2, geom.y2, el.seed, 2.2, singlePass);
                } else {
                    ctx.beginPath();
                    ctx.moveTo(geom.x1, geom.y1);
                    ctx.lineTo(geom.x2, geom.y2);
                    ctx.stroke();
                }
                if (el.type === 'arrow') {
                    const ah = getArrowheadPoints(geom.x2, geom.y2, geom.endAngle, 11 + el.strokeWidth * 1.5);
                    ctx.setLineDash([]);
                    ctx.beginPath();
                    ctx.moveTo(ah.p1x, ah.p1y);
                    ctx.lineTo(geom.x2, geom.y2);
                    ctx.lineTo(ah.p2x, ah.p2y);
                    ctx.stroke();
                }
                ctx.restore();
                return;
            }

            const cx = el.x + el.width / 2;
            const cy = el.y + el.height / 2;
            const stroke = resolveRenderColor(el.strokeColor, dark);

            ctx.save();
            ctx.translate(cx, cy);
            if (el.angle) {
                ctx.rotate(el.angle);
            }
            ctx.translate(-el.width / 2, -el.height / 2);

            if (el.type === 'image') {
                const img = this.getOrLoadImage(el);
                if (img && img.complete && img.naturalWidth > 0) {
                    ctx.drawImage(img, 0, 0, el.width, el.height);
                } else {
                    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
                    ctx.fillRect(0, 0, el.width, el.height);
                    ctx.strokeStyle = '#64748b';
                    ctx.strokeRect(0, 0, el.width, el.height);
                }
                ctx.restore();
                return;
            }

            if (el.type === 'text') {
                const fontCss = FONT_MAP[el.fontFamily] || FONT_MAP.school;
                if (this.editingElementId !== el.id) {
                    drawWrappedText(ctx, el.text, el.width, el.height, fontCss, el.fontSize, stroke);
                }
                ctx.restore();
                return;
            }

            if (el.type === 'sticky') {
                const fill = el.fillColor === 'transparent' ? '#fde047' : el.fillColor;
                const fold = Math.min(22, Math.min(el.width, el.height) * 0.2);
                ctx.save();
                ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
                ctx.shadowBlur = 14;
                ctx.shadowOffsetY = 5;
                traceCleanShape(ctx, 'sticky', el.width, el.height);
                ctx.fillStyle = fill;
                ctx.fill();
                ctx.restore();

                ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
                ctx.lineWidth = 1.2;
                traceCleanShape(ctx, 'sticky', el.width, el.height);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(el.width - fold, el.height);
                ctx.lineTo(el.width - fold, el.height - fold);
                ctx.lineTo(el.width, el.height - fold);
                ctx.closePath();
                ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
                ctx.fill();

                if (this.editingElementId !== el.id) {
                    const inkColor = (el.strokeColor && el.strokeColor !== '#1e293b' && el.strokeColor !== '#0f172a' && el.strokeColor !== '#ffffff')
                        ? el.strokeColor
                        : '#0f172a';
                    drawWrappedText(ctx, el.text, el.width, el.height, FONT_MAP[el.fontFamily] || FONT_MAP.school, el.fontSize, inkColor);
                }
                ctx.restore();
                return;
            }

            const fillColor = el.fillColor === 'transparent' ? 'transparent' : resolveRenderColor(el.fillColor, dark);
            if (fillColor !== 'transparent' && el.fillStyle !== 'none') {
                if (el.fillStyle === 'solid') {
                    ctx.save();
                    traceCleanShape(ctx, el.type, el.width, el.height);
                    ctx.fillStyle = fillColor;
                    ctx.fill();
                    ctx.restore();
                } else if (el.fillStyle === 'semi') {
                    ctx.save();
                    traceCleanShape(ctx, el.type, el.width, el.height);
                    ctx.fillStyle = fillColor;
                    ctx.globalAlpha = 0.28;
                    ctx.fill();
                    ctx.restore();
                } else if (el.fillStyle === 'hachure') {
                    drawHachureFill(ctx, el, fillColor, el.seed);
                }
            }

            ctx.strokeStyle = stroke;
            ctx.lineWidth = el.strokeWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            applyStrokeDash(ctx, el.strokeDash, el.strokeWidth);

            if (el.renderStyle === 'sketch') {
                const rng = mulberry32(el.seed);
                const singlePass = el.strokeDash === 'dotted' || el.strokeDash === 'dashed';
                if (el.type === 'rect') {
                    drawSketchLine(ctx, 0, 0, el.width, 0, el.seed + 1, 2.2, singlePass);
                    drawSketchLine(ctx, el.width, 0, el.width, el.height, el.seed + 2, 2.2, singlePass);
                    drawSketchLine(ctx, el.width, el.height, 0, el.height, el.seed + 3, 2.2, singlePass);
                    drawSketchLine(ctx, 0, el.height, 0, 0, el.seed + 4, 2.2, singlePass);
                } else if (el.type === 'diamond') {
                    const hw = el.width / 2;
                    const hh = el.height / 2;
                    drawSketchLine(ctx, hw, 0, el.width, hh, el.seed + 1, 2.2, singlePass);
                    drawSketchLine(ctx, el.width, hh, hw, el.height, el.seed + 2, 2.2, singlePass);
                    drawSketchLine(ctx, hw, el.height, 0, hh, el.seed + 3, 2.2, singlePass);
                    drawSketchLine(ctx, 0, hh, hw, 0, el.seed + 4, 2.2, singlePass);
                } else if (el.type === 'ellipse') {
                    traceRoughEllipse(ctx, el.width, el.height, rng, 2.1);
                    ctx.stroke();
                    if (!singlePass) {
                        traceRoughEllipse(ctx, el.width, el.height, rng, 1.5);
                        ctx.stroke();
                    }
                }
            } else {
                traceCleanShape(ctx, el.type, el.width, el.height);
                ctx.stroke();
            }

            if (el.text && this.editingElementId !== el.id) {
                drawWrappedText(ctx, el.text, el.width, el.height, FONT_MAP[el.fontFamily] || FONT_MAP.school, el.fontSize, stroke);
            }
            ctx.restore();
        }

        getOrLoadImage(el) {
            if (this.imageCache.has(el.id)) {
                return this.imageCache.get(el.id);
            }
            if (typeof Image === 'undefined') {
                return null;
            }
            const img = new Image();
            img.onload = () => this.requestRender();
            img.src = el.dataUrl;
            this.imageCache.set(el.id, img);
            return img;
        }

        drawSelectionOverlay(ctx, page, byId) {
            const map = byId || this.getElementMap(page);
            const selected = this.getSelectedElements();
            if (selected.length === 0) {
                return;
            }
            const z = page.zoom;
            const handleSize = 8 / z;

            if (selected.length === 1) {
                const el = selected[0];
                if (el.type === 'line' || el.type === 'arrow') {
                    ctx.save();
                    ctx.strokeStyle = el.locked ? '#f59e0b' : '#2563eb';
                    ctx.fillStyle = '#ffffff';
                    ctx.lineWidth = 1.8 / z;
                    for (const pt of el.points) {
                        const px = el.x + pt[0];
                        const py = el.y + pt[1];
                        ctx.beginPath();
                        ctx.arc(px, py, handleSize * 0.7, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    }
                    if (!el.locked) {
                        const geom = getConnectorGeometry(el, map);
                        if (geom.routing === 'curved' || geom.routing === 'elbow') {
                            const r = handleSize * 0.72;
                            ctx.fillStyle = '#2563eb';
                            ctx.strokeStyle = '#ffffff';
                            ctx.lineWidth = 1.6 / z;
                            ctx.beginPath();
                            ctx.moveTo(geom.handleX, geom.handleY - r);
                            ctx.lineTo(geom.handleX + r, geom.handleY);
                            ctx.lineTo(geom.handleX, geom.handleY + r);
                            ctx.lineTo(geom.handleX - r, geom.handleY);
                            ctx.closePath();
                            ctx.fill();
                            ctx.stroke();
                        } else {
                            ctx.fillStyle = 'rgba(37, 99, 235, 0.16)';
                            ctx.strokeStyle = '#2563eb';
                            ctx.lineWidth = 1.6 / z;
                            ctx.beginPath();
                            ctx.arc(geom.handleX, geom.handleY, handleSize * 0.58, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.stroke();
                        }
                    }
                    ctx.restore();
                    return;
                }
                if (el.type !== 'pen' && el.type !== 'highlighter') {
                    const cx = el.x + el.width / 2;
                    const cy = el.y + el.height / 2;
                    ctx.save();
                    ctx.translate(cx, cy);
                    if (el.angle) { ctx.rotate(el.angle); }
                    ctx.translate(-el.width / 2, -el.height / 2);

                    ctx.strokeStyle = el.locked ? '#f59e0b' : '#2563eb';
                    ctx.lineWidth = 1.5 / z;
                    ctx.setLineDash(el.locked ? [5 / z, 4 / z] : []);
                    ctx.strokeRect(-4 / z, -4 / z, el.width + 8 / z, el.height + 8 / z);

                    if (!el.locked) {
                        ctx.setLineDash([]);
                        const handles = [
                            [-4 / z, -4 / z], [el.width / 2, -4 / z], [el.width + 4 / z, -4 / z],
                            [el.width + 4 / z, el.height / 2], [el.width + 4 / z, el.height + 4 / z],
                            [el.width / 2, el.height + 4 / z], [-4 / z, el.height + 4 / z], [-4 / z, el.height / 2]
                        ];
                        ctx.fillStyle = '#ffffff';
                        for (const [hx, hy] of handles) {
                            ctx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
                            ctx.strokeRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
                        }
                        const rotY = -24 / z;
                        ctx.beginPath();
                        ctx.moveTo(el.width / 2, -4 / z);
                        ctx.lineTo(el.width / 2, rotY);
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.arc(el.width / 2, rotY, handleSize * 0.65, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.stroke();
                    }
                    ctx.restore();
                    return;
                }
            }

            const b = this.getContentBounds(selected, map);
            ctx.save();
            ctx.strokeStyle = '#2563eb';
            ctx.lineWidth = 1.5 / z;
            ctx.setLineDash([5 / z, 4 / z]);
            ctx.strokeRect(b.x - 6 / z, b.y - 6 / z, b.width + 12 / z, b.height + 12 / z);
            ctx.restore();
        }

        hitTestResizeHandle(el, wx, wy) {
            if (el.locked) {
                return null;
            }
            const page = this.getActivePage();
            const tol = 11 / page.zoom;
            if (el.type === 'line' || el.type === 'arrow') {
                for (let i = 0; i < 2; i++) {
                    const px = el.x + el.points[i][0];
                    const py = el.y + el.points[i][1];
                    if (Math.hypot(wx - px, wy - py) <= tol) {
                        return i === 0 ? 'endpoint-0' : 'endpoint-1';
                    }
                }
                const geom = getConnectorGeometry(el, this.getElementMap(page));
                if (Math.hypot(wx - geom.handleX, wy - geom.handleY) <= tol) {
                    return 'midpoint';
                }
                return null;
            }
            if (el.type === 'pen' || el.type === 'highlighter') {
                return null;
            }
            const cx = el.x + el.width / 2;
            const cy = el.y + el.height / 2;
            const ang = -(el.angle || 0);
            const dx = wx - cx;
            const dy = wy - cy;
            const lx = dx * Math.cos(ang) - dy * Math.sin(ang) + el.width / 2;
            const ly = dx * Math.sin(ang) + dy * Math.cos(ang) + el.height / 2;

            if (Math.hypot(lx - el.width / 2, ly - (-24 / page.zoom)) <= tol) {
                return 'rotate';
            }
            const pad = 4 / page.zoom;
            const pts = [
                ['nw', -pad, -pad],
                ['n', el.width / 2, -pad],
                ['ne', el.width + pad, -pad],
                ['e', el.width + pad, el.height / 2],
                ['se', el.width + pad, el.height + pad],
                ['s', el.width / 2, el.height + pad],
                ['sw', -pad, el.height + pad],
                ['w', -pad, el.height / 2]
            ];
            for (const [name, hx, hy] of pts) {
                if (Math.hypot(lx - hx, ly - hy) <= tol) {
                    return name;
                }
            }
            return null;
        }

        syncTextEditorStyle(el) {
            if (!this.textEditor || !el) {
                return;
            }
            const page = this.getActivePage();
            const scaledFont = Math.max(16, Math.round((el.fontSize || 24) * page.zoom));
            this.textEditor.classList.toggle('is-sticky', el.type === 'sticky');
            this.textEditor.style.fontFamily = FONT_MAP[el.fontFamily] || FONT_MAP.school;
            this.textEditor.style.fontSize = scaledFont + 'px';
            this.textEditor.style.color = el.type === 'sticky'
                ? '#0f172a'
                : resolveRenderColor(el.strokeColor, isDarkTheme());
        }

        openTextEditor(el) {
            if (!this.textEditor || !el || el.locked) {
                return;
            }
            this.editingElementId = el.id;
            const page = this.getActivePage();
            const pos = this.worldToScreen(el.x, el.y);
            this.textEditor.hidden = false;
            this.textEditor.style.left = pos.x + 'px';
            this.textEditor.style.top = pos.y + 'px';
            this.textEditor.style.width = Math.max(120, Math.round(el.width * page.zoom)) + 'px';
            this.textEditor.style.height = Math.max(44, Math.round(el.height * page.zoom)) + 'px';
            this.syncTextEditorStyle(el);
            this.textEditor.style.textAlign = 'center';
            this.textEditor.value = el.text || '';
            this.textEditor.focus();
            this.textEditor.select();
            this.requestRender();
        }

        commitTextEditor() {
            if (!this.editingElementId || !this.textEditor) {
                return;
            }
            const page = this.getActivePage();
            const el = page.elements.find(item => item.id === this.editingElementId);
            const newText = this.textEditor.value;
            this.editingElementId = null;
            this.textEditor.hidden = true;
            this.textEditor.classList.remove('is-sticky');
            if (!el) {
                return;
            }
            if (el.type === 'text' && !newText.trim()) {
                this.pushHistory();
                page.elements = page.elements.filter(item => item.id !== el.id);
                this.selectedIds.delete(el.id);
            } else if (newText !== el.text) {
                this.pushHistory();
                el.text = newText;
                if (el.type === 'text') {
                    this.recomputeTextBounds(el);
                }
            }
            this.saveNow();
            this.syncAllUi();
            this.requestRender();
        }

        handlePointerDown(e) {
            if (e.button === 2) {
                return;
            }
            this.closePopovers();
            this.commitTextEditor();
            if (this.workspace) {
                this.workspace.classList.add('is-pointer-dragging');
            }

            if (e.pointerType === 'touch') {
                this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (this.activePointers.size === 2) {
                    const pts = Array.from(this.activePointers.values());
                    const page = this.getActivePage();
                    this.interaction = null;
                    this.pinchState = {
                        dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
                        midX: (pts[0].x + pts[1].x) / 2,
                        midY: (pts[0].y + pts[1].y) / 2,
                        panX: page.panX,
                        panY: page.panY,
                        zoom: page.zoom
                    };
                    return;
                }
            }

            const rect = this.canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            const wPt = this.screenToWorld(sx, sy);
            const page = this.getActivePage();

            // Prevent browser default mousedown focus on <canvas tabindex="0"> from stealing focus from #wbTextEditor
            if (this.activeTool === 'text' || this.activeTool === 'sticky') {
                if (typeof e.preventDefault === 'function') {
                    e.preventDefault();
                }
                if (this.workspace) {
                    this.workspace.classList.remove('is-pointer-dragging');
                }
                const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                const el = this.activeTool === 'text'
                    ? this.addElement({
                        type: 'text',
                        x: sp.snapped ? sp.x : wPt.x - 40,
                        y: sp.snapped ? sp.y - 22 : wPt.y - 18,
                        width: 180,
                        height: 44,
                        text: ''
                    })
                    : this.addElement({
                        type: 'sticky',
                        x: sp.snapped ? sp.x : wPt.x - 105,
                        y: sp.snapped ? sp.y : wPt.y - 90,
                        width: 210,
                        height: 180,
                        fillColor: this.state.defaults.fillColor === 'transparent' ? '#fde047' : this.state.defaults.fillColor,
                        fillStyle: 'solid',
                        text: ''
                    });
                if (el) {
                    this.selectedIds = new Set([el.id]);
                    if (!this.state.toolLock) {
                        this.setTool('select');
                        this.selectedIds = new Set([el.id]);
                    }
                    this.openTextEditor(el);
                }
                return;
            }

            if (this.canvas && this.canvas.setPointerCapture) {
                try {
                    this.canvas.setPointerCapture(e.pointerId);
                } catch (_err) {
                    // Ignore in JSDOM
                }
            }

            if (e.button === 1 || this.spacePressed || this.activeTool === 'hand') {
                this.interaction = {
                    mode: 'pan',
                    startClientX: e.clientX,
                    startClientY: e.clientY,
                    origPanX: page.panX,
                    origPanY: page.panY
                };
                this.updateCursor(true);
                return;
            }

            if (this.activeTool === 'eraser') {
                const erased = this.eraseAt(wPt.x, wPt.y);
                this.interaction = { mode: 'erase', erasedAny: erased, snapshotPushed: false };
                return;
            }

            if (this.activeTool === 'select') {
                const selected = this.getSelectedElements();
                if (selected.length === 1) {
                    const handle = this.hitTestResizeHandle(selected[0], wPt.x, wPt.y);
                    if (handle) {
                        this.interaction = {
                            mode: handle === 'rotate' ? 'rotate' : (handle === 'midpoint' ? 'midpoint' : (handle.startsWith('endpoint-') ? 'endpoint' : 'resize')),
                            handle,
                            elId: selected[0].id,
                            origEl: cloneValue(selected[0]),
                            startWx: wPt.x,
                            startWy: wPt.y,
                            historyPushed: false,
                            preSnapshot: cloneValue(page.elements)
                        };
                        return;
                    }
                }

                const hit = this.findTopElementAt(wPt.x, wPt.y);
                if (hit) {
                    if (e.shiftKey) {
                        if (this.selectedIds.has(hit.id)) {
                            this.selectedIds.delete(hit.id);
                        } else {
                            this.selectedIds.add(hit.id);
                        }
                        this.syncInspectorUi();
                        this.requestRender();
                        return;
                    }
                    if (!this.selectedIds.has(hit.id)) {
                        this.selectedIds = new Set([hit.id]);
                    }
                    const movable = this.getSelectedElements().filter(el => !el.locked);
                    if (movable.length > 0) {
                        this.interaction = {
                            mode: 'move',
                            startWx: wPt.x,
                            startWy: wPt.y,
                            origins: movable.map(el => ({ id: el.id, x: el.x, y: el.y })),
                            historyPushed: false,
                            preSnapshot: cloneValue(page.elements)
                        };
                    }
                    this.syncInspectorUi();
                    this.requestRender();
                    return;
                }

                if (!e.shiftKey) {
                    this.selectedIds.clear();
                }
                this.marqueeRect = { x: wPt.x, y: wPt.y, width: 0, height: 0 };
                this.interaction = { mode: 'marquee', startWx: wPt.x, startWy: wPt.y };
                this.syncInspectorUi();
                this.requestRender();
                return;
            }

            if (this.activeTool === 'pen' || this.activeTool === 'highlighter') {
                const el = this.addElement({
                    type: this.activeTool,
                    x: wPt.x,
                    y: wPt.y,
                    points: [[0, 0]]
                });
                if (el) {
                    this.interaction = { mode: 'draw-freehand', elId: el.id, originX: wPt.x, originY: wPt.y };
                }
                return;
            }

            if (this.activeTool === 'line' || this.activeTool === 'arrow') {
                const startBind = this.findNearestBinding(wPt.x, wPt.y, null);
                const sp = startBind ? { x: startBind.point.x, y: startBind.point.y, snapped: false } : this.snapPoint(wPt.x, wPt.y, e.altKey);
                const sxW = sp.x;
                const syW = sp.y;
                this.snapIndicator = sp.snapped ? { x: sxW, y: syW } : null;
                const el = this.addElement({
                    type: this.activeTool,
                    x: sxW,
                    y: syW,
                    points: [[0, 0], [0, 0]],
                    startBinding: startBind ? { elementId: startBind.elementId, side: startBind.side } : null,
                    endBinding: null
                });
                if (el) {
                    this.interaction = { mode: 'draw-line', elId: el.id, startWx: sxW, startWy: syW };
                }
                return;
            }

            if (this.activeTool === 'rect' || this.activeTool === 'diamond' || this.activeTool === 'ellipse') {
                const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                this.snapIndicator = sp.snapped ? { x: sp.x, y: sp.y } : null;
                const el = this.addElement({
                    type: this.activeTool,
                    x: sp.x,
                    y: sp.y,
                    width: 8,
                    height: 8
                });
                if (el) {
                    this.interaction = { mode: 'draw-box', elId: el.id, startWx: sp.x, startWy: sp.y };
                }
            }
        }

        ensureHistory(it) {
            if (!it.historyPushed) {
                this.pushHistorySnapshot(it.preSnapshot);
                it.historyPushed = true;
            }
        }

        handlePointerMove(e) {
            if (e.pointerType === 'touch' && this.activePointers.has(e.pointerId)) {
                this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                if (this.activePointers.size === 2 && this.pinchState) {
                    const pts = Array.from(this.activePointers.values());
                    const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
                    const midX = (pts[0].x + pts[1].x) / 2;
                    const midY = (pts[0].y + pts[1].y) / 2;
                    const rect = this.canvas.getBoundingClientRect();
                    const page = this.getActivePage();
                    const ratio = dist / Math.max(10, this.pinchState.dist);
                    const nextZoom = clamp(this.pinchState.zoom * ratio, 0.1, 5.0);
                    const wx = (this.pinchState.midX - rect.left - this.pinchState.panX) / this.pinchState.zoom;
                    const wy = (this.pinchState.midY - rect.top - this.pinchState.panY) / this.pinchState.zoom;
                    page.zoom = nextZoom;
                    page.panX = (midX - rect.left) - wx * nextZoom;
                    page.panY = (midY - rect.top) - wy * nextZoom;
                    this.syncZoomUi();
                    this.requestRender();
                    return;
                }
            }

            if (!this.interaction) {
                return;
            }
            const page = this.getActivePage();
            const rect = this.canvas.getBoundingClientRect();
            const wPt = this.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
            const it = this.interaction;

            if (it.mode === 'pan') {
                page.panX = it.origPanX + (e.clientX - it.startClientX);
                page.panY = it.origPanY + (e.clientY - it.startClientY);
                this.requestRender();
                return;
            }
            if (it.mode === 'erase') {
                this.eraseAt(wPt.x, wPt.y, it);
                return;
            }
            if (it.mode === 'move') {
                let dx = wPt.x - it.startWx;
                let dy = wPt.y - it.startWy;
                if (!it.historyPushed && Math.hypot(dx, dy) < 1) {
                    return;
                }
                this.ensureHistory(it);
                if (it.origins.length > 0) {
                    const primary = it.origins[0];
                    const sp = this.snapPoint(primary.x + dx, primary.y + dy, e.altKey);
                    if (sp.snapped) {
                        dx = sp.x - primary.x;
                        dy = sp.y - primary.y;
                        this.snapIndicator = { x: sp.x, y: sp.y };
                    } else {
                        this.snapIndicator = null;
                    }
                }
                const byId = this.getElementMap(page);
                for (const o of it.origins) {
                    const target = byId.get(o.id);
                    if (target) {
                        target.x = o.x + dx;
                        target.y = o.y + dy;
                    }
                }
                this.updateBoundConnectors();
                this.requestRender();
                return;
            }
            if (it.mode === 'marquee') {
                const minX = Math.min(it.startWx, wPt.x);
                const minY = Math.min(it.startWy, wPt.y);
                this.marqueeRect = {
                    x: minX,
                    y: minY,
                    width: Math.abs(wPt.x - it.startWx),
                    height: Math.abs(wPt.y - it.startWy)
                };
                this.requestRender();
                return;
            }

            const el = page.elements.find(item => item.id === it.elId);
            if (!el) {
                return;
            }

            if (it.mode === 'draw-box') {
                const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                this.snapIndicator = sp.snapped ? { x: sp.x, y: sp.y } : null;
                let dx = sp.x - it.startWx;
                let dy = sp.y - it.startWy;
                if (e.shiftKey) {
                    const side = Math.max(Math.abs(dx), Math.abs(dy));
                    dx = dx < 0 ? -side : side;
                    dy = dy < 0 ? -side : side;
                }
                el.x = dx < 0 ? it.startWx + dx : it.startWx;
                el.y = dy < 0 ? it.startWy + dy : it.startWy;
                el.width = Math.max(8, Math.abs(dx));
                el.height = Math.max(8, Math.abs(dy));
                this.requestRender();
            } else if (it.mode === 'draw-line') {
                const endBind = this.findNearestBinding(wPt.x, wPt.y, el.id);
                let ex;
                let ey;
                let snapped = false;
                if (endBind) {
                    ex = endBind.point.x;
                    ey = endBind.point.y;
                } else {
                    const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                    ex = sp.x;
                    ey = sp.y;
                    snapped = sp.snapped;
                    if (e.shiftKey) {
                        const c = constrainLineAngle(el.x, el.y, ex, ey);
                        ex = c.x;
                        ey = c.y;
                    }
                }
                this.snapIndicator = snapped ? { x: ex, y: ey } : null;
                el.points = [[0, 0], [ex - el.x, ey - el.y]];
                el.endBinding = endBind ? { elementId: endBind.elementId, side: endBind.side } : null;
                this.requestRender();
            } else if (it.mode === 'draw-freehand') {
                const lx = wPt.x - it.originX;
                const ly = wPt.y - it.originY;
                const prev = el.points[el.points.length - 1];
                if (Math.hypot(lx - prev[0], ly - prev[1]) >= 2.2) {
                    el.points.push([lx, ly]);
                    this.requestRender();
                }
            } else if (it.mode === 'endpoint') {
                this.ensureHistory(it);
                const idx = it.handle === 'endpoint-0' ? 0 : 1;
                const bind = this.findNearestBinding(wPt.x, wPt.y, el.id);
                const endAbsX = el.x + el.points[1][0];
                const endAbsY = el.y + el.points[1][1];
                let nx;
                let ny;
                let snapped = false;
                if (bind) {
                    nx = bind.point.x;
                    ny = bind.point.y;
                } else {
                    const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                    nx = sp.x;
                    ny = sp.y;
                    snapped = sp.snapped;
                    if (e.shiftKey) {
                        const anchorX = idx === 0 ? endAbsX : el.x;
                        const anchorY = idx === 0 ? endAbsY : el.y;
                        const c = constrainLineAngle(anchorX, anchorY, nx, ny);
                        nx = c.x;
                        ny = c.y;
                    }
                }
                this.snapIndicator = snapped ? { x: nx, y: ny } : null;
                if (idx === 0) {
                    el.x = nx;
                    el.y = ny;
                    el.points = [[0, 0], [endAbsX - nx, endAbsY - ny]];
                    el.startBinding = bind ? { elementId: bind.elementId, side: bind.side } : null;
                } else {
                    el.points[1] = [nx - el.x, ny - el.y];
                    el.endBinding = bind ? { elementId: bind.elementId, side: bind.side } : null;
                }
                this.requestRender();
            } else if (it.mode === 'midpoint') {
                this.ensureHistory(it);
                const midX = el.x + (el.points[0][0] + el.points[1][0]) / 2;
                const midY = el.y + (el.points[0][1] + el.points[1][1]) / 2;
                const ox = wPt.x - midX;
                const oy = wPt.y - midY;
                if (el.lineRouting === 'elbow') {
                    const baseGeom = getConnectorGeometry(
                        { ...el, curveOffset: null },
                        this.getElementMap(page)
                    );
                    el.curveOffset = [wPt.x - baseGeom.baseHandleX, wPt.y - baseGeom.baseHandleY];
                } else {
                    if (el.lineRouting !== 'curved' && Math.hypot(ox, oy) >= 6 / page.zoom) {
                        el.lineRouting = 'curved';
                        this.syncInspectorUi();
                    }
                    if (el.lineRouting === 'curved') {
                        el.curveOffset = [ox, oy];
                    }
                }
                this.requestRender();
            } else if (it.mode === 'rotate') {
                this.ensureHistory(it);
                const cx = el.x + el.width / 2;
                const cy = el.y + el.height / 2;
                let ang = Math.atan2(wPt.y - cy, wPt.x - cx) + Math.PI / 2;
                if (e.shiftKey) {
                    const step = Math.PI / 12;
                    ang = Math.round(ang / step) * step;
                }
                el.angle = ang;
                this.updateBoundConnectors();
                this.requestRender();
            } else if (it.mode === 'resize') {
                this.ensureHistory(it);
                const orig = it.origEl;
                const sp = this.snapPoint(wPt.x, wPt.y, e.altKey);
                const dx = (sp.snapped ? sp.x : wPt.x) - it.startWx;
                const dy = (sp.snapped ? sp.y : wPt.y) - it.startWy;
                let nx = orig.x;
                let ny = orig.y;
                let nw = orig.width;
                let nh = orig.height;
                if (it.handle.includes('e')) {
                    const targetRight = sp.snapped ? sp.x : orig.x + orig.width + dx;
                    nw = Math.max(16, targetRight - orig.x);
                }
                if (it.handle.includes('s')) {
                    const targetBottom = sp.snapped ? sp.y : orig.y + orig.height + dy;
                    nh = Math.max(16, targetBottom - orig.y);
                }
                if (it.handle.includes('w')) {
                    const targetLeft = sp.snapped ? sp.x : orig.x + dx;
                    nw = Math.max(16, orig.x + orig.width - targetLeft);
                    nx = orig.x + orig.width - nw;
                }
                if (it.handle.includes('n')) {
                    const targetTop = sp.snapped ? sp.y : orig.y + dy;
                    nh = Math.max(16, orig.y + orig.height - targetTop);
                    ny = orig.y + orig.height - nh;
                }
                if (e.shiftKey && orig.height > 0) {
                    const ratio = orig.width / orig.height;
                    nh = nw / ratio;
                }
                this.snapIndicator = sp.snapped ? { x: sp.x, y: sp.y } : null;
                el.x = nx;
                el.y = ny;
                el.width = nw;
                el.height = nh;
                this.updateBoundConnectors();
                this.requestRender();
            }
        }

        handlePointerUp(e) {
            if (this.workspace && !this.overlayDrag) {
                this.workspace.classList.remove('is-pointer-dragging');
            }
            if (e.pointerType === 'touch') {
                this.activePointers.delete(e.pointerId);
                if (this.activePointers.size < 2) {
                    this.pinchState = null;
                }
            }
            if (!this.interaction) {
                return;
            }
            const it = this.interaction;
            this.interaction = null;
            this.snapIndicator = null;
            this.updateCursor(false);

            const page = this.getActivePage();
            if (it.mode === 'marquee' && this.marqueeRect) {
                const m = this.marqueeRect;
                this.marqueeRect = null;
                const byId = this.getElementMap(page);
                for (const el of page.elements) {
                    const b = getElementBounds(el, byId);
                    const overlap = !(b.x + b.width < m.x || b.x > m.x + m.width || b.y + b.height < m.y || b.y > m.y + m.height);
                    if (overlap) {
                        this.selectedIds.add(el.id);
                    }
                }
                this.syncInspectorUi();
                this.requestRender();
                return;
            }

            if (it.mode === 'draw-box') {
                const el = page.elements.find(item => item.id === it.elId);
                if (el && el.width < 12 && el.height < 12) {
                    el.width = 120;
                    el.height = 80;
                }
                if (el && ONE_SHOT_TOOLS.has(el.type) && !this.state.toolLock) {
                    this.selectedIds = new Set([el.id]);
                    this.setTool('select');
                    this.selectedIds = new Set([el.id]);
                    this.syncInspectorUi();
                }
            } else if (it.mode === 'draw-line') {
                const el = page.elements.find(item => item.id === it.elId);
                if (el) {
                    const len = Math.hypot(el.points[1][0], el.points[1][1]);
                    if (len < 10) {
                        el.points[1] = [100, 0];
                    }
                    if (!this.state.toolLock) {
                        this.selectedIds = new Set([el.id]);
                        this.setTool('select');
                        this.selectedIds = new Set([el.id]);
                        this.syncInspectorUi();
                    }
                }
            } else if (it.mode === 'midpoint') {
                const el = page.elements.find(item => item.id === it.elId);
                if (el && Array.isArray(el.curveOffset)) {
                    const threshold = (el.lineRouting === 'elbow' ? 8 : 6) / page.zoom;
                    if (Math.hypot(el.curveOffset[0], el.curveOffset[1]) < threshold) {
                        if (el.lineRouting === 'curved') {
                            el.lineRouting = 'straight';
                            this.syncInspectorUi();
                        }
                        el.curveOffset = null;
                    }
                }
            }

            this.saveNow();
            this.syncAllUi();
            this.requestRender();
        }

        eraseAt(wx, wy, interaction) {
            const page = this.getActivePage();
            const tol = 10 / page.zoom;
            const victim = this.findTopElementAt(wx, wy, tol);
            if (!victim || victim.locked) {
                return false;
            }
            if (interaction && !interaction.snapshotPushed) {
                this.pushHistory();
                interaction.snapshotPushed = true;
            } else if (!interaction) {
                this.pushHistory();
            }
            page.elements = page.elements.filter(el => el.id !== victim.id);
            for (const el of page.elements) {
                if (el.startBinding && el.startBinding.elementId === victim.id) {
                    el.startBinding = null;
                }
                if (el.endBinding && el.endBinding.elementId === victim.id) {
                    el.endBinding = null;
                }
            }
            this.selectedIds.delete(victim.id);
            this.saveStateSoon();
            this.requestRender();
            return true;
        }

        findTopElementAt(wx, wy, tolerance) {
            const page = this.getActivePage();
            const tol = tolerance || (8 / page.zoom);
            const byId = this.getElementMap(page);
            for (let i = page.elements.length - 1; i >= 0; i--) {
                if (hitTestElement(page.elements[i], wx, wy, tol, byId)) {
                    return page.elements[i];
                }
            }
            return null;
        }

        handleDoubleClick(e) {
            if (this.activeTool !== 'select' && this.activeTool !== 'text') {
                return;
            }
            const rect = this.canvas.getBoundingClientRect();
            const wPt = this.screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
            const page = this.getActivePage();
            const selected = this.getSelectedElements();
            const hit = this.findTopElementAt(wPt.x, wPt.y);

            const connectorTarget = (selected.length === 1 && (selected[0].type === 'line' || selected[0].type === 'arrow'))
                ? selected[0]
                : (hit && (hit.type === 'line' || hit.type === 'arrow') ? hit : null);
            if (connectorTarget) {
                const geom = getConnectorGeometry(connectorTarget, this.getElementMap(page));
                if (Math.hypot(wPt.x - geom.handleX, wPt.y - geom.handleY) <= 14 / page.zoom) {
                    if (!connectorTarget.locked && (connectorTarget.lineRouting !== 'straight' || connectorTarget.curveOffset)) {
                        this.pushHistory();
                        connectorTarget.lineRouting = 'straight';
                        connectorTarget.curveOffset = null;
                        this.saveNow();
                        this.syncInspectorUi();
                        this.requestRender();
                    }
                    return;
                }
                this.selectedIds = new Set([connectorTarget.id]);
                this.syncInspectorUi();
                this.requestRender();
                return;
            }

            if (hit && (hit.type === 'text' || hit.type === 'sticky' || hit.type === 'rect' || hit.type === 'diamond' || hit.type === 'ellipse')) {
                this.selectedIds = new Set([hit.id]);
                this.openTextEditor(hit);
                return;
            }
            if (!hit) {
                const el = this.addElement({
                    type: 'text',
                    x: wPt.x - 40,
                    y: wPt.y - 18,
                    width: 180,
                    height: 44,
                    text: ''
                });
                if (el) {
                    this.selectedIds = new Set([el.id]);
                    this.setTool('select');
                    this.selectedIds = new Set([el.id]);
                    this.openTextEditor(el);
                }
            }
        }

        importImageFile(file) {
            if (!file || !file.type.startsWith('image/')) {
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                const rawUrl = String(reader.result || '');
                if (!rawUrl.startsWith('data:image/')) {
                    return;
                }
                const img = new Image();
                img.onload = () => {
                    let w = img.naturalWidth || 320;
                    let h = img.naturalHeight || 240;
                    let finalUrl = rawUrl;
                    const maxDim = 1280;
                    if (Math.max(w, h) > maxDim && typeof document !== 'undefined') {
                        const scale = maxDim / Math.max(w, h);
                        const tw = Math.round(w * scale);
                        const th = Math.round(h * scale);
                        const c = document.createElement('canvas');
                        c.width = tw;
                        c.height = th;
                        const cctx = c.getContext('2d');
                        if (cctx) {
                            cctx.drawImage(img, 0, 0, tw, th);
                            finalUrl = c.toDataURL('image/png');
                            w = tw;
                            h = th;
                        }
                    }
                    const dispScale = Math.min(1, 420 / Math.max(w, h));
                    const dw = Math.round(w * dispScale);
                    const dh = Math.round(h * dispScale);
                    const rect = this.canvas.getBoundingClientRect();
                    const center = this.screenToWorld(rect.width / 2, rect.height / 2);
                    const created = this.addElement({
                        type: 'image',
                        x: center.x - dw / 2,
                        y: center.y - dh / 2,
                        width: dw,
                        height: dh,
                        naturalWidth: w,
                        naturalHeight: h,
                        dataUrl: finalUrl
                    });
                    if (created) {
                        this.selectedIds = new Set([created.id]);
                        this.setTool('select');
                        this.selectedIds = new Set([created.id]);
                        this.syncInspectorUi();
                    }
                };
                img.src = rawUrl;
            };
            reader.readAsDataURL(file);
        }

        updateCursor(isPanning) {
            if (!this.canvas) {
                return;
            }
            if (isPanning) {
                this.canvas.setAttribute('data-cursor', 'grabbing');
                return;
            }
            if (this.activeTool === 'hand' || this.spacePressed) {
                this.canvas.setAttribute('data-cursor', 'grab');
            } else if (this.activeTool === 'text') {
                this.canvas.setAttribute('data-cursor', 'text');
            } else if (this.activeTool === 'select') {
                this.canvas.removeAttribute('data-cursor');
            } else {
                this.canvas.setAttribute('data-cursor', 'crosshair');
            }
        }

        initPalettes() {
            const createCustomPickerSwatch = (prop, ariaLabel) => {
                const label = document.createElement('label');
                label.className = 'wb-swatch wb-swatch-custom';
                label.dataset.prop = prop;
                label.dataset.custom = '1';
                label.title = ariaLabel;
                label.setAttribute('aria-label', ariaLabel);

                const core = document.createElement('span');
                core.className = 'wb-swatch-custom-core';
                core.setAttribute('aria-hidden', 'true');

                const input = document.createElement('input');
                input.type = 'color';
                input.className = 'wb-color-input';
                input.setAttribute('aria-label', ariaLabel);
                input.value = prop === 'fillColor'
                    ? (this.state.defaults.customFillColor || '#38bdf8')
                    : (this.state.defaults.customStrokeColor || '#2563eb');

                input.addEventListener('pointerdown', () => {
                    this.colorDragSnapshotPushed = false;
                });
                input.addEventListener('input', (e) => {
                    if (!this.colorDragSnapshotPushed && this.getSelectedElements().length > 0) {
                        this.pushHistory();
                        this.colorDragSnapshotPushed = true;
                    }
                    this.setCustomColor(prop, e.target.value, { skipHistory: true, skipSave: true });
                });
                input.addEventListener('change', (e) => {
                    const skip = this.colorDragSnapshotPushed;
                    this.colorDragSnapshotPushed = false;
                    this.setCustomColor(prop, e.target.value, { skipHistory: skip });
                });

                label.appendChild(core);
                label.appendChild(input);
                return label;
            };

            const strokeWrap = document.getElementById('wbStrokeSwatches');
            const fillWrap = document.getElementById('wbFillSwatches');
            if (strokeWrap) {
                strokeWrap.replaceChildren();
                for (const color of STROKE_PALETTE) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'wb-swatch';
                    btn.dataset.prop = 'strokeColor';
                    btn.dataset.val = color;
                    btn.style.backgroundColor = color;
                    btn.setAttribute('aria-label', color);
                    strokeWrap.appendChild(btn);
                }
                strokeWrap.appendChild(createCustomPickerSwatch(
                    'strokeColor',
                    t('tableau_blanc.custom_color', 'Couleur personnalisée')
                ));
            }
            if (fillWrap) {
                fillWrap.replaceChildren();
                for (const color of FILL_PALETTE) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'wb-swatch' + (color === 'transparent' ? ' wb-swatch-transparent' : '');
                    btn.dataset.prop = 'fillColor';
                    btn.dataset.val = color;
                    if (color !== 'transparent') {
                        btn.style.backgroundColor = color;
                    }
                    btn.setAttribute('aria-label', color);
                    fillWrap.appendChild(btn);
                }
                fillWrap.appendChild(createCustomPickerSwatch(
                    'fillColor',
                    t('tableau_blanc.custom_color', 'Couleur personnalisée')
                ));
            }
        }

        syncAllUi() {
            this.syncToolbarUi();
            this.syncInspectorUi();
            this.syncZoomUi();
            this.syncPagesUi();
            this.syncBackgroundUi();
            this.updateHistoryButtons();
            this.syncCurtainUi();
            this.syncMasksUi();
            this.syncWidgetsMenuUi();
        }

        syncToolbarUi() {
            const toolBtns = document.querySelectorAll('.wb-tool-btn[data-tool]');
            for (const btn of toolBtns) {
                const active = btn.dataset.tool === this.activeTool;
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            }
            const lockBtn = document.getElementById('wbLockToolBtn');
            const openIcon = document.getElementById('wbLockOpenIcon');
            const closedIcon = document.getElementById('wbLockClosedIcon');
            if (lockBtn) {
                lockBtn.classList.toggle('active-lock', this.state.toolLock);
                lockBtn.setAttribute('aria-pressed', this.state.toolLock ? 'true' : 'false');
            }
            if (openIcon) { openIcon.style.display = this.state.toolLock ? 'none' : 'block'; }
            if (closedIcon) { closedIcon.style.display = this.state.toolLock ? 'block' : 'none'; }
        }

        syncInspectorUi() {
            const inspector = document.getElementById('wbInspector');
            if (!inspector) {
                return;
            }
            const selected = this.getSelectedElements();
            const isEraserPanel = selected.length === 0 && this.activeTool === 'eraser';
            const show = selected.length > 0 || isEraserPanel || CREATION_INSPECTOR_TOOLS.has(this.activeTool);
            inspector.hidden = !show;
            if (!show) {
                return;
            }

            const sample = selected.length > 0 ? selected[0] : this.state.defaults;
            const targetTypes = selected.length > 0 ? new Set(selected.map(el => el.type)) : new Set([this.activeTool]);
            const hasClosedShape = ['rect', 'diamond', 'ellipse', 'sticky'].some(tp => targetTypes.has(tp));
            const hasNonStickyShape = ['rect', 'diamond', 'ellipse'].some(tp => targetTypes.has(tp));
            const hasTextLike = ['text', 'sticky', 'rect', 'diamond', 'ellipse'].some(tp => targetTypes.has(tp));
            const hasLineStyle = ['rect', 'diamond', 'ellipse', 'line', 'arrow'].some(tp => targetTypes.has(tp));
            const hasConnector = ['line', 'arrow'].some(tp => targetTypes.has(tp));

            const toggleGroup = (id, visible) => {
                const g = document.getElementById(id);
                if (g) { g.hidden = !visible; }
            };
            toggleGroup('wbPropStrokeColor', !isEraserPanel && !(targetTypes.size === 1 && targetTypes.has('image')));
            toggleGroup('wbPropFillColor', !isEraserPanel && hasClosedShape);
            toggleGroup('wbPropFillStyle', !isEraserPanel && hasNonStickyShape);
            toggleGroup('wbPropStrokeWidth', !isEraserPanel && !(targetTypes.size === 1 && (targetTypes.has('text') || targetTypes.has('image') || targetTypes.has('sticky'))));
            toggleGroup('wbPropRenderStyle', !isEraserPanel && hasLineStyle);
            toggleGroup('wbPropStrokeDash', !isEraserPanel && hasLineStyle);
            toggleGroup('wbPropLineRouting', !isEraserPanel && hasConnector);
            toggleGroup('wbPropFontFamily', !isEraserPanel && hasTextLike);
            toggleGroup('wbPropFontSize', !isEraserPanel && hasTextLike);
            toggleGroup('wbPropEraser', isEraserPanel);
            toggleGroup('wbPropActions', selected.length > 0);

            const activePageEls = this.getActivePage().elements;
            const eraserInkBtn = document.getElementById('wbEraserClearInkBtn');
            if (eraserInkBtn) {
                eraserInkBtn.disabled = !activePageEls.some(el => !el.locked && (el.type === 'pen' || el.type === 'highlighter'));
            }
            const eraserClearBtn = document.getElementById('wbEraserClearAllBtn');
            if (eraserClearBtn) {
                eraserClearBtn.disabled = activePageEls.length === 0;
            }

            for (const sw of inspector.querySelectorAll('.wb-swatch')) {
                const prop = sw.dataset.prop;
                const val = String(sample[prop] || '').toLowerCase();
                if (sw.dataset.custom === '1') {
                    const presets = prop === 'fillColor' ? FILL_PALETTE : STROKE_PALETTE;
                    const isPreset = presets.some(p => p.toLowerCase() === val);
                    const isCustomActive = Boolean(val) && val !== 'transparent' && !isPreset;
                    sw.classList.toggle('active', isCustomActive);
                    const storedCustom = prop === 'fillColor'
                        ? this.state.defaults.customFillColor
                        : this.state.defaults.customStrokeColor;
                    const displayColor = isCustomActive ? val : (storedCustom || '#ffffff');
                    const core = sw.querySelector('.wb-swatch-custom-core');
                    if (core) {
                        core.style.backgroundColor = displayColor;
                    }
                    const input = sw.querySelector('.wb-color-input');
                    if (input && /^#[0-9a-f]{6}$/i.test(displayColor)) {
                        input.value = displayColor;
                    }
                } else {
                    sw.classList.toggle('active', val === String(sw.dataset.val || '').toLowerCase());
                }
            }
            for (const segRow of inspector.querySelectorAll('.wb-seg-row')) {
                const prop = segRow.dataset.prop;
                let val = sample[prop];
                if (prop === 'lineRouting' && !val) {
                    val = 'straight';
                }
                for (const b of segRow.querySelectorAll('.wb-seg-btn')) {
                    b.classList.toggle('active', String(val) === String(b.dataset.val));
                }
            }

            const lockBtn = document.getElementById('wbLockElementBtn');
            if (lockBtn) {
                const anyLocked = selected.some(el => el.locked);
                lockBtn.classList.toggle('active', anyLocked);
            }
        }

        syncZoomUi() {
            const readout = document.getElementById('wbZoomResetBtn');
            if (readout) {
                readout.textContent = Math.round(this.getActivePage().zoom * 100) + '%';
            }
        }

        syncPagesUi() {
            const total = this.state.pages.length;
            const idx = this.state.activePageIndex;
            const label = document.getElementById('wbPageIndicator');
            if (label) {
                label.textContent = t('tableau_blanc.page_indicator', 'Page {current} / {total}', {
                    current: idx + 1,
                    total
                });
            }
            const prevBtn = document.getElementById('wbPrevPageBtn');
            const nextBtn = document.getElementById('wbNextPageBtn');
            const delBtn = document.getElementById('wbDelPageBtn');
            if (prevBtn) { prevBtn.disabled = idx <= 0; }
            if (nextBtn) { nextBtn.disabled = idx >= total - 1; }
            if (delBtn) { delBtn.disabled = total <= 1; }
        }

        syncBackgroundUi() {
            const bg = this.getActivePage().background;
            const intensity = clamp(Math.round(Number(this.state.defaults.bgIntensity)) || 2, 1, 4);
            const snapOn = Boolean(this.state.defaults.snapToGrid);
            const labelEl = document.getElementById('wbBgLabel');
            const labels = {
                plain: ['tableau_blanc.bg_plain', 'Uni'],
                dots: ['tableau_blanc.bg_dots', 'Points'],
                grid: ['tableau_blanc.bg_grid', 'Quadrillé'],
                lined: ['tableau_blanc.bg_lined', 'Ligné'],
                seyes: ['tableau_blanc.bg_seyes', 'Seyès'],
                millimeter: ['tableau_blanc.bg_millimeter', 'Millimétré'],
                music: ['tableau_blanc.bg_music', 'Portées'],
                coords: ['tableau_blanc.bg_coords', 'Repère']
            };
            const pair = labels[bg] || labels.dots;
            if (labelEl) {
                labelEl.setAttribute('data-i18n', pair[0]);
                labelEl.textContent = t(pair[0], pair[1]);
            }
            for (const item of document.querySelectorAll('#wbBgPopover [data-bg]')) {
                item.classList.toggle('active', item.dataset.bg === bg);
            }
            for (const btn of document.querySelectorAll('#wbBgIntensityRow [data-bg-intensity]')) {
                btn.classList.toggle('active', Number(btn.dataset.bgIntensity) === intensity);
            }
            const snapBtn = document.getElementById('wbSnapToggleBtn');
            const snapPill = document.getElementById('wbSnapPill');
            if (snapBtn) {
                snapBtn.classList.toggle('active', snapOn);
                snapBtn.setAttribute('aria-pressed', snapOn ? 'true' : 'false');
                snapBtn.setAttribute('aria-checked', snapOn ? 'true' : 'false');
            }
            if (snapPill) {
                snapPill.textContent = snapOn ? 'ON' : 'OFF';
            }
            const bgBtn = document.getElementById('wbBgBtn');
            if (bgBtn) {
                bgBtn.classList.toggle('has-snap', snapOn);
            }
        }

        updateHistoryButtons() {
            const page = this.getActivePage();
            const uBtn = document.getElementById('wbUndoBtn');
            const rBtn = document.getElementById('wbRedoBtn');
            if (uBtn) { uBtn.disabled = this.getUndoStack(page.id).length === 0; }
            if (rBtn) { rBtn.disabled = this.getRedoStack(page.id).length === 0; }
        }

        closePopovers() {
            const pairs = [
                ['wbBgPopover', 'wbBgBtn'],
                ['wbMenuPopover', 'wbMenuBtn'],
                ['wbMaskPopover', 'wbMaskBtn'],
                ['wbWidgetsPopover', 'wbWidgetsBtn']
            ];
            for (const [popId, btnId] of pairs) {
                const pop = document.getElementById(popId);
                const btn = document.getElementById(btnId);
                if (pop) { pop.hidden = true; }
                if (btn) { btn.setAttribute('aria-expanded', 'false'); }
            }
        }

        getWorkspaceBounds() {
            if (this.workspace && this.workspace.getBoundingClientRect) {
                const r = this.workspace.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) {
                    return { width: r.width, height: r.height };
                }
            }
            return { width: 1200, height: 720 };
        }

        // --- Curtain (Rideau 4 bords) ---
        toggleCurtain(forceActive) {
            const next = forceActive !== undefined ? Boolean(forceActive) : !this.curtain.active;
            this.curtain.active = next;
            if (next) {
                this.resetCurtain();
            } else {
                this.syncCurtainUi();
            }
        }

        resetCurtain() {
            this.curtain.top = 0;
            this.curtain.left = 0;
            this.curtain.right = 1;
            this.curtain.bottom = 1;
            this.syncCurtainUi();
        }

        setCurtainBounds(bounds) {
            if (!bounds || typeof bounds !== 'object') {
                return;
            }
            const minSpan = 0.08;
            let top = Number.isFinite(Number(bounds.top)) ? clamp(Number(bounds.top), 0, 1 - minSpan) : this.curtain.top;
            let left = Number.isFinite(Number(bounds.left)) ? clamp(Number(bounds.left), 0, 1 - minSpan) : this.curtain.left;
            let right = Number.isFinite(Number(bounds.right)) ? clamp(Number(bounds.right), minSpan, 1) : this.curtain.right;
            let bottom = Number.isFinite(Number(bounds.bottom)) ? clamp(Number(bounds.bottom), minSpan, 1) : this.curtain.bottom;
            if (right - left < minSpan) {
                right = Math.min(1, left + minSpan);
                left = Math.max(0, right - minSpan);
            }
            if (bottom - top < minSpan) {
                bottom = Math.min(1, top + minSpan);
                top = Math.max(0, bottom - minSpan);
            }
            this.curtain.top = top;
            this.curtain.left = left;
            this.curtain.right = right;
            this.curtain.bottom = bottom;
            this.syncCurtainUi();
        }

        syncCurtainUi() {
            const overlay = document.getElementById('wbCurtainOverlay');
            const shade = document.getElementById('wbCurtainShade');
            const btn = document.getElementById('wbCurtainBtn');
            if (overlay) {
                overlay.hidden = !this.curtain.active;
            }
            if (btn) {
                btn.classList.toggle('active', this.curtain.active);
                btn.setAttribute('aria-pressed', this.curtain.active ? 'true' : 'false');
            }
            if (shade) {
                shade.style.top = (this.curtain.top * 100).toFixed(2) + '%';
                shade.style.left = (this.curtain.left * 100).toFixed(2) + '%';
                shade.style.right = ((1 - this.curtain.right) * 100).toFixed(2) + '%';
                shade.style.bottom = ((1 - this.curtain.bottom) * 100).toFixed(2) + '%';
            }
        }

        // --- Answer Cover Patches (Caches de réponse) ---
        addCoverPatch(spec) {
            const ws = this.getWorkspaceBounds();
            const opts = spec || {};
            const w = clamp(Number(opts.width) || 240, 80, ws.width - 20);
            const h = clamp(Number(opts.height) || 120, 48, ws.height - 20);
            const offset = (this.covers.length % 5) * 24;
            const defaultX = Math.round((ws.width - w) / 2 + offset);
            const defaultY = Math.round((ws.height - h) / 2 + offset);
            const cover = {
                id: 'cover_' + (++this.coverSeq),
                x: clamp(Number.isFinite(Number(opts.x)) ? Number(opts.x) : defaultX, 8, Math.max(8, ws.width - w - 8)),
                y: clamp(Number.isFinite(Number(opts.y)) ? Number(opts.y) : defaultY, 8, Math.max(8, ws.height - h - 8)),
                width: w,
                height: h,
                revealed: Boolean(opts.revealed)
            };
            this.covers.push(cover);
            this.syncMasksUi();
            return cover;
        }

        toggleCoverReveal(id) {
            const cover = this.covers.find(c => c.id === id);
            if (!cover) {
                return false;
            }
            cover.revealed = !cover.revealed;
            this.syncMasksUi();
            return true;
        }

        removeCoverPatch(id) {
            const before = this.covers.length;
            this.covers = this.covers.filter(c => c.id !== id);
            if (this.covers.length !== before) {
                this.syncMasksUi();
                return true;
            }
            return false;
        }

        clearAllMasks() {
            this.covers = [];
            this.syncMasksUi();
        }

        syncMasksUi() {
            const coversLayer = document.getElementById('wbCoversLayer');
            if (coversLayer) {
                coversLayer.replaceChildren();
                for (const cover of this.covers) {
                    const patch = document.createElement('div');
                    patch.className = 'wb-cover-patch' + (cover.revealed ? ' is-revealed' : '');
                    patch.dataset.coverId = cover.id;
                    patch.style.left = Math.round(cover.x) + 'px';
                    patch.style.top = Math.round(cover.y) + 'px';
                    patch.style.width = Math.round(cover.width) + 'px';
                    patch.style.height = Math.round(cover.height) + 'px';

                    const toolbar = document.createElement('div');
                    toolbar.className = 'wb-cover-toolbar';

                    const revBtn = document.createElement('button');
                    revBtn.type = 'button';
                    revBtn.className = 'wb-mini-ctrl-btn';
                    revBtn.dataset.coverAction = 'reveal';
                    revBtn.dataset.coverId = cover.id;
                    const revLabel = cover.revealed
                        ? t('tableau_blanc.cover_hide', 'Masquer')
                        : t('tableau_blanc.cover_reveal', 'Révéler');
                    revBtn.title = revLabel;
                    revBtn.setAttribute('aria-label', revLabel);
                    const eyeIcon = document.createElement('i');
                    eyeIcon.setAttribute('data-fa', cover.revealed ? 'eye-slash' : 'eye');
                    revBtn.appendChild(eyeIcon);

                    const delBtn = document.createElement('button');
                    delBtn.type = 'button';
                    delBtn.className = 'wb-mini-ctrl-btn danger';
                    delBtn.dataset.coverAction = 'remove';
                    delBtn.dataset.coverId = cover.id;
                    const delLabel = t('tableau_blanc.cover_remove', 'Supprimer le cache');
                    delBtn.title = delLabel;
                    delBtn.setAttribute('aria-label', delLabel);
                    const xIcon = document.createElement('i');
                    xIcon.setAttribute('data-fa', 'xmark');
                    delBtn.appendChild(xIcon);

                    toolbar.appendChild(revBtn);
                    toolbar.appendChild(delBtn);
                    patch.appendChild(toolbar);

                    const resizeHandle = document.createElement('div');
                    resizeHandle.className = 'wb-cover-resize';
                    resizeHandle.dataset.coverAction = 'resize';
                    resizeHandle.dataset.coverId = cover.id;
                    resizeHandle.setAttribute('aria-hidden', 'true');
                    patch.appendChild(resizeHandle);

                    coversLayer.appendChild(patch);
                }
                if (window.fa && typeof window.fa.createIcons === 'function') {
                    window.fa.createIcons(coversLayer);
                }
            }

            const maskBtn = document.getElementById('wbMaskBtn');
            if (maskBtn) {
                maskBtn.classList.toggle('active', this.covers.length > 0);
            }
        }

        // --- Floating Corner Teacher Widgets ---
        buildWidgetUrl(spec) {
            const lang = (window.I18N && window.I18N.locale === 'de') ? '&lang=de' : '';
            return spec.url + '?embed=1' + lang;
        }

        getWidgetSafeInsets(gap) {
            const pad = gap || 12;
            let top = 74;
            let bottom = 68;
            if (!this.workspace || !this.workspace.getBoundingClientRect) {
                return { top, bottom };
            }
            const wsRect = this.workspace.getBoundingClientRect();
            if (wsRect.width <= 0 || wsRect.height <= 0) {
                return { top, bottom };
            }
            const measureMax = (selectors, edge) => {
                let inset = 0;
                for (const sel of selectors) {
                    const el = this.workspace.querySelector(sel);
                    if (!el || el.hidden || !el.getBoundingClientRect) {
                        continue;
                    }
                    const r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) {
                        continue;
                    }
                    if (edge === 'top') {
                        inset = Math.max(inset, Math.ceil(r.bottom - wsRect.top + pad));
                    } else {
                        inset = Math.max(inset, Math.ceil(wsRect.bottom - r.top + pad));
                    }
                }
                return inset;
            };
            const measuredTop = measureMax(['.wb-pages-bar', '.wb-top-right', '.wb-exit-projection-btn'], 'top');
            const measuredBottom = measureMax(['.wb-toolbar', '.wb-bottom-left', '.wb-bottom-right'], 'bottom');
            if (measuredTop > 0) {
                top = measuredTop;
            }
            if (measuredBottom > 0) {
                bottom = measuredBottom;
            }
            return { top, bottom };
        }

        computeCornerPosition(corner, width, height, margin) {
            const ws = this.getWorkspaceBounds();
            const insets = this.getWidgetSafeInsets();
            const m = margin || 16;
            const topY = insets.top;
            const botY = Math.max(topY, ws.height - height - insets.bottom);
            const leftX = m;
            const rightX = Math.max(m, ws.width - width - m);
            if (corner === 'top-left') {
                return { x: leftX, y: topY };
            }
            if (corner === 'bottom-left') {
                return { x: leftX, y: botY };
            }
            if (corner === 'bottom-right') {
                return { x: rightX, y: botY };
            }
            return { x: rightX, y: topY };
        }

        snapWidgetToCorner(id, corner) {
            const widget = this.widgets.get(id);
            if (!widget) {
                return false;
            }
            const pos = this.computeCornerPosition(corner, widget.width, widget.height, 16);
            widget.x = pos.x;
            widget.y = pos.y;
            this.syncWidgetGeometry(widget);
            return true;
        }

        syncWidgetGeometry(widget) {
            if (!widget || !widget.el) {
                return;
            }
            widget.el.style.left = Math.round(widget.x) + 'px';
            widget.el.style.top = Math.round(widget.y) + 'px';
            widget.el.style.width = Math.round(widget.width) + 'px';
            widget.el.style.height = Math.round(widget.height) + 'px';
            widget.el.style.zIndex = String(24 + widget.z);
            widget.el.classList.toggle('is-minimized', widget.minimized);
        }

        openWidget(id) {
            const spec = TEACHER_WIDGETS.find(w => w.id === id);
            if (!spec) {
                return null;
            }
            const existing = this.widgets.get(id);
            if (existing) {
                existing.minimized = false;
                existing.z = ++this.widgetZCounter;
                this.syncWidgetGeometry(existing);
                this.syncWidgetsMenuUi();
                return existing;
            }

            const layer = document.getElementById('wbWidgetsLayer');
            if (!layer) {
                return null;
            }
            const ws = this.getWorkspaceBounds();
            const insets = this.getWidgetSafeInsets();
            const width = clamp(spec.width, 280, Math.max(300, ws.width - 32));
            const maxHeight = Math.max(240, ws.height - insets.top - insets.bottom);
            const height = clamp(spec.height, Math.min(260, maxHeight), maxHeight);
            const offset = (this.widgets.size % 4) * 18;
            const cornerPos = this.computeCornerPosition(spec.corner, width, height, 16 + offset);

            const winEl = document.createElement('section');
            winEl.className = 'wb-widget-win';
            winEl.dataset.widgetId = spec.id;
            winEl.setAttribute('aria-label', t(spec.labelKey, spec.fallback));

            const header = document.createElement('div');
            header.className = 'wb-widget-header';
            header.dataset.widgetDrag = spec.id;

            const titleWrap = document.createElement('div');
            titleWrap.className = 'wb-widget-title-wrap';
            const iconEl = document.createElement('i');
            iconEl.setAttribute('data-fa', spec.icon);
            const titleEl = document.createElement('span');
            titleEl.className = 'wb-widget-title';
            titleEl.textContent = t(spec.labelKey, spec.fallback);
            titleWrap.appendChild(iconEl);
            titleWrap.appendChild(titleEl);

            const actions = document.createElement('div');
            actions.className = 'wb-widget-actions';

            const minBtn = document.createElement('button');
            minBtn.type = 'button';
            minBtn.className = 'wb-widget-btn';
            minBtn.dataset.widgetAction = 'minimize';
            minBtn.dataset.widgetId = spec.id;
            minBtn.textContent = '–';
            const minLabel = t('tableau_blanc.widget_minimize', 'Réduire');
            minBtn.title = minLabel;
            minBtn.setAttribute('aria-label', minLabel);

            const closeBtn = document.createElement('button');
            closeBtn.type = 'button';
            closeBtn.className = 'wb-widget-btn danger';
            closeBtn.dataset.widgetAction = 'close';
            closeBtn.dataset.widgetId = spec.id;
            const closeLabel = t('tableau_blanc.widget_close', 'Fermer');
            closeBtn.title = closeLabel;
            closeBtn.setAttribute('aria-label', closeLabel);
            const xIcon = document.createElement('i');
            xIcon.setAttribute('data-fa', 'xmark');
            closeBtn.appendChild(xIcon);

            actions.appendChild(minBtn);
            actions.appendChild(closeBtn);
            header.appendChild(titleWrap);
            header.appendChild(actions);

            const body = document.createElement('div');
            body.className = 'wb-widget-body';
            const iframe = document.createElement('iframe');
            iframe.className = 'wb-widget-frame';
            iframe.src = this.buildWidgetUrl(spec);
            iframe.title = t(spec.labelKey, spec.fallback);
            body.appendChild(iframe);

            const resizeHandle = document.createElement('div');
            resizeHandle.className = 'wb-widget-resize';
            resizeHandle.dataset.widgetResize = spec.id;
            resizeHandle.setAttribute('aria-hidden', 'true');

            winEl.appendChild(header);
            winEl.appendChild(body);
            winEl.appendChild(resizeHandle);
            layer.appendChild(winEl);

            if (window.fa && typeof window.fa.createIcons === 'function') {
                window.fa.createIcons(winEl);
            }

            const widget = {
                id: spec.id,
                spec,
                el: winEl,
                iframe,
                x: cornerPos.x,
                y: cornerPos.y,
                width,
                height,
                minimized: false,
                z: ++this.widgetZCounter
            };
            this.widgets.set(spec.id, widget);
            this.syncWidgetGeometry(widget);
            this.syncWidgetsMenuUi();
            return widget;
        }

        toggleWidget(id) {
            if (this.widgets.has(id)) {
                this.closeWidget(id);
                return false;
            }
            this.openWidget(id);
            return true;
        }

        toggleMinimizeWidget(id) {
            const widget = this.widgets.get(id);
            if (!widget) {
                return false;
            }
            widget.minimized = !widget.minimized;
            if (!widget.minimized) {
                widget.z = ++this.widgetZCounter;
            }
            this.syncWidgetGeometry(widget);
            return true;
        }

        closeWidget(id) {
            const widget = this.widgets.get(id);
            if (!widget) {
                return false;
            }
            if (widget.el && widget.el.parentNode) {
                widget.el.parentNode.removeChild(widget.el);
            }
            this.widgets.delete(id);
            this.syncWidgetsMenuUi();
            return true;
        }

        closeAllWidgets() {
            for (const id of Array.from(this.widgets.keys())) {
                this.closeWidget(id);
            }
        }

        syncWidgetsMenuUi() {
            const widgetsBtn = document.getElementById('wbWidgetsBtn');
            if (widgetsBtn) {
                widgetsBtn.classList.toggle('active', this.widgets.size > 0);
            }
            for (const item of document.querySelectorAll('#wbWidgetsPopover [data-widget]')) {
                item.classList.toggle('active', this.widgets.has(item.dataset.widget));
            }
        }

        toggleShortcutsModal(forceOpen) {
            const modal = document.getElementById('wbShortcutsModal');
            if (!modal) {
                return;
            }
            const nextOpen = forceOpen !== undefined ? forceOpen : modal.hidden;
            modal.hidden = !nextOpen;
        }

        bindEvents() {
            if (!this.canvas) {
                return;
            }
            window.addEventListener('resize', () => this.resize());

            this.canvas.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
            window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
            window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
            window.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
            this.canvas.addEventListener('dblclick', (e) => this.handleDoubleClick(e));

            this.canvas.addEventListener('wheel', (e) => {
                e.preventDefault();
                if (e.ctrlKey || !e.shiftKey) {
                    const factor = e.deltaY < 0 ? 1.09 : 0.91;
                    this.zoomAt(factor, e.clientX, e.clientY);
                } else {
                    const page = this.getActivePage();
                    page.panX -= e.deltaX;
                    page.panY -= e.deltaY;
                    this.requestRender();
                }
            }, { passive: false });

            if (this.workspace) {
                this.workspace.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    this.workspace.classList.add('is-dragover');
                });
                this.workspace.addEventListener('dragleave', () => {
                    this.workspace.classList.remove('is-dragover');
                });
                this.workspace.addEventListener('drop', (e) => {
                    e.preventDefault();
                    this.workspace.classList.remove('is-dragover');
                    const files = e.dataTransfer ? e.dataTransfer.files : null;
                    if (!files || files.length === 0) {
                        return;
                    }
                    const file = files[0];
                    if (file.type.startsWith('image/')) {
                        this.importImageFile(file);
                    } else if (file.name.toLowerCase().endsWith('.json')) {
                        file.text().then(txt => this.importJSON(txt));
                    }
                });
            }

            document.addEventListener('paste', (e) => {
                const tag = document.activeElement ? document.activeElement.tagName : '';
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
                    return;
                }
                const items = e.clipboardData ? e.clipboardData.items : [];
                for (const item of items) {
                    if (item.type && item.type.startsWith('image/')) {
                        const file = item.getAsFile();
                        if (file) {
                            this.importImageFile(file);
                            e.preventDefault();
                            return;
                        }
                    }
                }
            });

            if (this.textEditor) {
                this.textEditor.addEventListener('keydown', (e) => {
                    if ((e.ctrlKey && e.key === 'Enter') || e.key === 'Escape') {
                        e.preventDefault();
                        this.commitTextEditor();
                    }
                });
                this.textEditor.addEventListener('blur', () => this.commitTextEditor());
            }

            // Toolbar click delegation
            const toolbar = document.querySelector('.wb-toolbar');
            if (toolbar) {
                toolbar.addEventListener('click', (e) => {
                    const btn = e.target.closest('button');
                    if (!btn) {
                        return;
                    }
                    if (btn.dataset.tool) {
                        this.setTool(btn.dataset.tool);
                    } else if (btn.dataset.action === 'lock-tool') {
                        this.toggleToolLock();
                    } else if (btn.dataset.action === 'insert-image') {
                        const imgInput = document.getElementById('wbImageInput');
                        if (imgInput) { imgInput.click(); }
                    }
                });
            }

            // Inspector click delegation
            const inspector = document.getElementById('wbInspector');
            if (inspector) {
                // Keep #wbTextEditor focused when clicking style controls during active text editing
                const keepEditorFocus = (e) => {
                    if (this.editingElementId && !e.target.closest('input')) {
                        e.preventDefault();
                    }
                };
                inspector.addEventListener('pointerdown', keepEditorFocus);
                inspector.addEventListener('mousedown', keepEditorFocus);
                inspector.addEventListener('click', (e) => {
                    const sw = e.target.closest('.wb-swatch');
                    if (sw) {
                        if (sw.dataset.custom === '1' || sw.classList.contains('wb-swatch-custom')) {
                            return;
                        }
                        this.applyProperty(sw.dataset.prop, sw.dataset.val);
                        return;
                    }
                    const seg = e.target.closest('.wb-seg-btn');
                    if (seg) {
                        const row = seg.closest('.wb-seg-row');
                        if (row && row.dataset.prop) {
                            this.applyProperty(row.dataset.prop, seg.dataset.val);
                        }
                    }
                });
            }

            const bindBtn = (id, fn) => {
                const el = document.getElementById(id);
                if (el) { el.addEventListener('click', fn); }
            };
            const toggleTopPopover = (openId, btn) => {
                const pop = document.getElementById(openId);
                const wasHidden = pop ? pop.hidden : true;
                this.closePopovers();
                if (pop && wasHidden) {
                    pop.hidden = false;
                    if (btn) {
                        btn.setAttribute('aria-expanded', 'true');
                    }
                }
            };

            const buttonBindings = [
                ['wbBringFrontBtn', () => this.bringSelectionToFront()],
                ['wbSendBackBtn', () => this.sendSelectionToBack()],
                ['wbDuplicateSelBtn', () => this.duplicateSelection()],
                ['wbLockElementBtn', () => this.toggleLockSelection()],
                ['wbDeleteSelBtn', () => this.deleteSelection()],
                ['wbZoomOutBtn', () => this.zoomAt(0.85)],
                ['wbZoomResetBtn', () => this.resetZoom()],
                ['wbZoomInBtn', () => this.zoomAt(1.18)],
                ['wbZoomFitBtn', () => this.fitToContent()],
                ['wbUndoBtn', () => this.undo()],
                ['wbRedoBtn', () => this.redo()],
                ['wbPrevPageBtn', () => this.switchPage(this.state.activePageIndex - 1)],
                ['wbNextPageBtn', () => this.switchPage(this.state.activePageIndex + 1)],
                ['wbAddPageBtn', () => this.addPage()],
                ['wbDupPageBtn', () => this.duplicatePage()],
                ['wbDelPageBtn', () => this.deletePage()],
                ['wbMobileInspectorBtn', () => {
                    if (inspector) {
                        const open = inspector.classList.toggle('mobile-open');
                        if (open) { inspector.hidden = false; }
                        const mb = document.getElementById('wbMobileInspectorBtn');
                        if (mb) { mb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
                    }
                }],
                ['wbExitProjectionBtn', () => {
                    if (typeof window.setProjectionMode === 'function') {
                        window.setProjectionMode(false);
                    }
                }],
                ['wbBgBtn', (e) => {
                    e.stopPropagation();
                    toggleTopPopover('wbBgPopover', e.currentTarget);
                }],
                ['wbMenuBtn', (e) => {
                    e.stopPropagation();
                    toggleTopPopover('wbMenuPopover', e.currentTarget);
                }],
                ['wbExportPngBtn', () => { this.closePopovers(); this.exportPNG(); }],
                ['wbExportSvgBtn', () => {
                    this.closePopovers();
                    this.downloadFile(`tableau-blanc-page-${this.state.activePageIndex + 1}.svg`, this.exportSVG(), 'image/svg+xml');
                    notify(t('tableau_blanc.toast_exported_svg', 'SVG exporté'), 'success');
                }],
                ['wbCopyPngBtn', () => { this.closePopovers(); this.copyPNG(); }],
                ['wbPrintBtn', () => this.printBoard()],
                ['wbSaveJsonBtn', () => {
                    this.closePopovers();
                    this.downloadFile('tableau-blanc.ednum.json', this.exportJSON(), 'application/json');
                    notify(t('tableau_blanc.toast_saved_json', 'Fichier enregistré'), 'success');
                }],
                ['wbOpenJsonBtn', () => {
                    this.closePopovers();
                    const jsonIn = document.getElementById('wbJsonInput');
                    if (jsonIn) { jsonIn.click(); }
                }],
                ['wbClearPageBtn', () => { this.closePopovers(); this.clearPage(); }],
                ['wbEraserClearInkBtn', () => this.clearAnnotations()],
                ['wbEraserClearAllBtn', () => this.clearPage()],
                ['wbHelpBtn', () => this.toggleShortcutsModal(true)],
                ['wbCloseShortcutsBtn', () => this.toggleShortcutsModal(false)]
            ];
            for (const [id, fn] of buttonBindings) {
                bindBtn(id, fn);
            }

            const bgPopover = document.getElementById('wbBgPopover');
            if (bgPopover) {
                bgPopover.addEventListener('click', (e) => {
                    const item = e.target.closest('[data-bg]');
                    if (item) {
                        this.setBackground(item.dataset.bg);
                        this.closePopovers();
                        return;
                    }
                    const intBtn = e.target.closest('[data-bg-intensity]');
                    if (intBtn) {
                        this.setBackgroundIntensity(Number(intBtn.dataset.bgIntensity));
                        return;
                    }
                    if (e.target.closest('#wbSnapToggleBtn')) {
                        this.toggleSnapToGrid();
                    }
                });
            }

            const modal = document.getElementById('wbShortcutsModal');
            if (modal) {
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) {
                        this.toggleShortcutsModal(false);
                    }
                });
            }

            document.addEventListener('click', (e) => {
                if (!e.target.closest('.wb-popover') && !e.target.closest('.wb-top-right') && !e.target.closest('.wb-bottom-right')) {
                    this.closePopovers();
                }
            });

            this.bindClassroomOverlayEvents(bindBtn);

            const imgInput = document.getElementById('wbImageInput');
            if (imgInput) {
                imgInput.addEventListener('change', (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (file) { this.importImageFile(file); }
                    imgInput.value = '';
                });
            }

            const jsonInput = document.getElementById('wbJsonInput');
            if (jsonInput) {
                jsonInput.addEventListener('change', (e) => {
                    const file = e.target.files && e.target.files[0];
                    if (file) {
                        file.text().then(txt => this.importJSON(txt));
                    }
                    jsonInput.value = '';
                });
            }

            document.addEventListener('keydown', (e) => {
                if (e.repeat) {
                    return;
                }
                const tag = document.activeElement ? document.activeElement.tagName : '';
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
                    return;
                }

                if ((e.ctrlKey || e.metaKey) && !e.altKey) {
                    const k = e.key.toLowerCase();
                    if (k === 'z' && !e.shiftKey) {
                        e.preventDefault();
                        this.undo();
                    } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
                        e.preventDefault();
                        this.redo();
                    } else if (k === 'd') {
                        e.preventDefault();
                        this.duplicateSelection();
                    } else if (k === 'a') {
                        e.preventDefault();
                        this.selectedIds = new Set(this.getActivePage().elements.map(el => el.id));
                        this.setTool('select');
                        this.selectedIds = new Set(this.getActivePage().elements.map(el => el.id));
                        this.syncInspectorUi();
                        this.requestRender();
                    } else if (k === '0') {
                        e.preventDefault();
                        this.resetZoom();
                    }
                    return;
                }

                if (e.altKey) {
                    return;
                }
                if (e.target && e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) {
                    return;
                }

                if (e.key === ' ') {
                    e.preventDefault();
                    this.spacePressed = true;
                    this.updateCursor(false);
                    return;
                }

                if (e.key === 'Escape') {
                    this.closePopovers();
                    this.toggleShortcutsModal(false);
                    if (document.body.classList.contains('projection') && typeof window.setProjectionMode === 'function') {
                        window.setProjectionMode(false);
                    } else if (this.selectedIds.size > 0) {
                        this.selectedIds.clear();
                        this.syncInspectorUi();
                        this.requestRender();
                    }
                    return;
                }

                if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                    this.deleteSelection();
                    return;
                }

                const lower = e.key.toLowerCase();
                if (lower === 'q') {
                    this.toggleToolLock();
                } else if (lower === 'g') {
                    this.toggleSnapToGrid();
                    notify(
                        this.state.defaults.snapToGrid
                            ? t('tableau_blanc.toast_snap_on', 'Magnétisme activé')
                            : t('tableau_blanc.toast_snap_off', 'Magnétisme désactivé'),
                        'info'
                    );
                } else if (lower === 'i') {
                    const imgIn = document.getElementById('wbImageInput');
                    if (imgIn) { imgIn.click(); }
                } else if (e.key === '?') {
                    this.toggleShortcutsModal();
                } else if (TOOL_KEY_MAP[lower]) {
                    this.setTool(TOOL_KEY_MAP[lower]);
                }
            });

            document.addEventListener('keyup', (e) => {
                if (e.key === ' ') {
                    this.spacePressed = false;
                    this.updateCursor(false);
                }
            });
        }

        bindClassroomOverlayEvents(bindBtn) {
            const togglePopover = (popId, btn) => {
                const pop = document.getElementById(popId);
                const wasHidden = pop ? pop.hidden : true;
                this.closePopovers();
                if (pop && wasHidden) {
                    pop.hidden = false;
                    if (btn) {
                        btn.setAttribute('aria-expanded', 'true');
                    }
                }
            };

            bindBtn('wbCurtainBtn', () => {
                this.closePopovers();
                this.toggleCurtain();
            });
            bindBtn('wbCurtainResetBtn', () => this.resetCurtain());
            bindBtn('wbCurtainCloseBtn', () => this.toggleCurtain(false));

            bindBtn('wbMaskBtn', (e) => {
                e.stopPropagation();
                togglePopover('wbMaskPopover', e.currentTarget);
            });
            bindBtn('wbAddCoverBtn', () => {
                this.closePopovers();
                this.addCoverPatch();
            });
            bindBtn('wbClearMasksBtn', () => {
                this.closePopovers();
                this.clearAllMasks();
            });

            bindBtn('wbWidgetsBtn', (e) => {
                e.stopPropagation();
                togglePopover('wbWidgetsPopover', e.currentTarget);
            });

            const widgetsPopover = document.getElementById('wbWidgetsPopover');
            if (widgetsPopover) {
                widgetsPopover.addEventListener('click', (e) => {
                    const item = e.target.closest('[data-widget]');
                    if (item) {
                        this.openWidget(item.dataset.widget);
                        this.closePopovers();
                    }
                });
            }

            const startOverlayDrag = (dragSpec) => {
                this.overlayDrag = dragSpec;
                if (this.workspace) {
                    this.workspace.classList.add('is-pointer-dragging');
                }
            };

            const curtainShade = document.getElementById('wbCurtainShade');
            if (curtainShade) {
                curtainShade.addEventListener('pointerdown', (e) => {
                    const handle = e.target.closest('[data-curtain-edge]');
                    if (!handle) {
                        return;
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    startOverlayDrag({
                        kind: 'curtain',
                        edge: handle.dataset.curtainEdge,
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: { ...this.curtain }
                    });
                });
            }

            const coversLayer = document.getElementById('wbCoversLayer');
            if (coversLayer) {
                coversLayer.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-cover-action]');
                    if (!btn) {
                        return;
                    }
                    const action = btn.dataset.coverAction;
                    const id = btn.dataset.coverId;
                    if (action === 'reveal') {
                        this.toggleCoverReveal(id);
                    } else if (action === 'remove') {
                        this.removeCoverPatch(id);
                    }
                });
                coversLayer.addEventListener('pointerdown', (e) => {
                    if (e.target.closest('button')) {
                        return;
                    }
                    const resizeEl = e.target.closest('[data-cover-action="resize"]');
                    const patchEl = e.target.closest('.wb-cover-patch');
                    if (!patchEl) {
                        return;
                    }
                    const cover = this.covers.find(c => c.id === patchEl.dataset.coverId);
                    if (!cover || cover.revealed) {
                        return;
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    startOverlayDrag({
                        kind: 'cover',
                        id: cover.id,
                        mode: resizeEl ? 'resize' : 'move',
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: { ...cover }
                    });
                });
            }

            const widgetsLayer = document.getElementById('wbWidgetsLayer');
            if (widgetsLayer) {
                widgetsLayer.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-widget-action]');
                    if (!btn) {
                        return;
                    }
                    const action = btn.dataset.widgetAction;
                    const id = btn.dataset.widgetId;
                    if (action === 'minimize') {
                        this.toggleMinimizeWidget(id);
                    } else if (action === 'close') {
                        this.closeWidget(id);
                    }
                });
                widgetsLayer.addEventListener('pointerdown', (e) => {
                    const winEl = e.target.closest('.wb-widget-win');
                    if (!winEl) {
                        return;
                    }
                    const widget = this.widgets.get(winEl.dataset.widgetId);
                    if (!widget) {
                        return;
                    }
                    widget.z = ++this.widgetZCounter;
                    this.syncWidgetGeometry(widget);

                    if (e.target.closest('button')) {
                        return;
                    }
                    const resizeEl = e.target.closest('[data-widget-resize]');
                    const dragEl = e.target.closest('[data-widget-drag]');
                    if (!resizeEl && !dragEl) {
                        return;
                    }
                    e.preventDefault();
                    e.stopPropagation();
                    startOverlayDrag({
                        kind: 'widget',
                        id: widget.id,
                        mode: resizeEl ? 'resize' : 'move',
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: { x: widget.x, y: widget.y, width: widget.width, height: widget.height }
                    });
                });
            }

            window.addEventListener('pointermove', (e) => {
                if (!this.overlayDrag) {
                    return;
                }
                const drag = this.overlayDrag;
                const ws = this.getWorkspaceBounds();
                const dx = e.clientX - drag.startX;
                const dy = e.clientY - drag.startY;

                if (drag.kind === 'curtain') {
                    const minSpan = 0.08;
                    const next = { ...drag.orig };
                    if (drag.edge === 'top') {
                        next.top = clamp(drag.orig.top + dy / ws.height, 0, drag.orig.bottom - minSpan);
                    } else if (drag.edge === 'bottom') {
                        next.bottom = clamp(drag.orig.bottom + dy / ws.height, drag.orig.top + minSpan, 1);
                    } else if (drag.edge === 'left') {
                        next.left = clamp(drag.orig.left + dx / ws.width, 0, drag.orig.right - minSpan);
                    } else if (drag.edge === 'right') {
                        next.right = clamp(drag.orig.right + dx / ws.width, drag.orig.left + minSpan, 1);
                    }
                    this.setCurtainBounds(next);
                } else if (drag.kind === 'cover') {
                    const cover = this.covers.find(c => c.id === drag.id);
                    if (!cover) {
                        return;
                    }
                    if (drag.mode === 'move') {
                        cover.x = clamp(drag.orig.x + dx, 8, Math.max(8, ws.width - cover.width - 8));
                        cover.y = clamp(drag.orig.y + dy, 8, Math.max(8, ws.height - cover.height - 8));
                    } else {
                        cover.width = clamp(drag.orig.width + dx, 72, ws.width - cover.x - 8);
                        cover.height = clamp(drag.orig.height + dy, 44, ws.height - cover.y - 8);
                    }
                    this.syncMasksUi();
                } else if (drag.kind === 'widget') {
                    const widget = this.widgets.get(drag.id);
                    if (!widget) {
                        return;
                    }
                    if (drag.mode === 'move') {
                        const effW = widget.minimized ? 180 : widget.width;
                        const effH = widget.minimized ? 36 : widget.height;
                        widget.x = clamp(drag.orig.x + dx, 8, Math.max(8, ws.width - effW - 8));
                        widget.y = clamp(drag.orig.y + dy, 64, Math.max(64, ws.height - effH - 64));
                    } else {
                        widget.width = clamp(drag.orig.width + dx, 280, ws.width - widget.x - 8);
                        widget.height = clamp(drag.orig.height + dy, 240, ws.height - widget.y - 64);
                    }
                    this.syncWidgetGeometry(widget);
                }
            });

            const finishOverlayDrag = () => {
                if (!this.overlayDrag) {
                    return;
                }
                const drag = this.overlayDrag;
                this.overlayDrag = null;
                if (this.workspace && !this.interaction) {
                    this.workspace.classList.remove('is-pointer-dragging');
                }
                if (drag.kind === 'widget' && drag.mode === 'move') {
                    const widget = this.widgets.get(drag.id);
                    if (widget && !widget.minimized) {
                        const ws = this.getWorkspaceBounds();
                        const insets = this.getWidgetSafeInsets();
                        const snapDist = 32;
                        const nearLeft = widget.x <= 16 + snapDist;
                        const nearRight = widget.x + widget.width >= ws.width - 16 - snapDist;
                        const nearTop = widget.y <= insets.top + snapDist;
                        const nearBottom = widget.y + widget.height >= ws.height - insets.bottom - snapDist;
                        if (nearLeft && nearTop) {
                            this.snapWidgetToCorner(widget.id, 'top-left');
                        } else if (nearRight && nearTop) {
                            this.snapWidgetToCorner(widget.id, 'top-right');
                        } else if (nearLeft && nearBottom) {
                            this.snapWidgetToCorner(widget.id, 'bottom-left');
                        } else if (nearRight && nearBottom) {
                            this.snapWidgetToCorner(widget.id, 'bottom-right');
                        }
                    }
                }
            };

            window.addEventListener('pointerup', finishOverlayDrag);
            window.addEventListener('pointercancel', finishOverlayDrag);
        }
    }

    function initWhiteboard() {
        const controller = new WhiteboardController();
        window.WhiteboardEngine = controller;

        window.__onThemeChange = function () {
            controller.requestRender();
        };
        window.__onProjectionChange = function (isProj) {
            if (isProj && !document.fullscreenElement && document.documentElement.requestFullscreen) {
                try {
                    const p = document.documentElement.requestFullscreen();
                    if (p && typeof p.catch === 'function') {
                        p.catch(() => { });
                    }
                } catch (_err) {
                    // Ignore fullscreen denial in non-gesture / sandboxed contexts
                }
            } else if (!isProj && document.fullscreenElement && document.exitFullscreen) {
                try {
                    const p = document.exitFullscreen();
                    if (p && typeof p.catch === 'function') {
                        p.catch(() => { });
                    }
                } catch (_err) {
                    // Ignore fullscreen exit errors
                }
            }
            controller.resize();
            controller.requestRender();
            setTimeout(() => {
                controller.resize();
                controller.requestRender();
            }, 40);
        };

        document.addEventListener('fullscreenchange', () => {
            if (!document.fullscreenElement && document.body.classList.contains('projection') && typeof window.setProjectionMode === 'function') {
                window.setProjectionMode(false);
            }
            controller.resize();
            controller.requestRender();
        });
        window.__onResetApp = function () {
            try {
                localStorage.removeItem(STORAGE_KEY);
            } catch (_err) {
                // Ignore storage errors
            }
            controller.state = createDefaultBoardState();
            controller.selectedIds.clear();
            controller.undoStacks.clear();
            controller.redoStacks.clear();
            controller.toggleCurtain(false);
            controller.clearAllMasks();
            controller.closeAllWidgets();
            controller.syncAllUi();
            controller.requestRender();
        };

        if (window.fa && typeof window.fa.createIcons === 'function') {
            window.fa.createIcons();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWhiteboard);
    } else {
        initWhiteboard();
    }
})();
