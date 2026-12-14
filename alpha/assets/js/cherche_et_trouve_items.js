/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/**
 * Cherche et trouve — Banque de 84 illustrations vectorielles SVG (FR / de-CH)
 * réparties sur 3 paliers lexicaux progressifs (3-4H et 5-6H).
 */
(function (root) {
    'use strict';

    const SVG_NS = 'http://www.w3.org/2000/svg';
    let svgUid = 0;

    function appendSvgNode(doc, parent, spec, uid) {
        if (!Array.isArray(spec) || spec.length < 2) {
            return;
        }
        const tag = spec[0];
        const attrs = spec[1] || {};
        const node = doc.createElementNS(SVG_NS, tag);
        const keys = Object.keys(attrs);
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i];
            if (attrs[key] !== undefined && attrs[key] !== null) {
                let val = String(attrs[key]);
                if (val.indexOf('{uid}') !== -1) {
                    val = val.replace(/\{uid\}/g, String(uid));
                }
                node.setAttribute(key, val);
            }
        }
        if (Array.isArray(spec[2])) {
            const children = spec[2];
            for (let j = 0; j < children.length; j++) {
                appendSvgNode(doc, node, children[j], uid);
            }
        }
        parent.appendChild(node);
    }

    function buildChercheTrouveSvg(doc, shapes) {
        const targetDoc = doc || document;
        svgUid += 1;
        const uid = svgUid;
        const svg = targetDoc.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('xmlns', SVG_NS);
        svg.setAttribute('viewBox', '0 0 64 64');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        if (Array.isArray(shapes)) {
            for (let i = 0; i < shapes.length; i++) {
                appendSvgNode(targetDoc, svg, shapes[i], uid);
            }
        }
        return svg;
    }

    const ITEMS = [
        // ============================================================
        // PALIER 1 (30 objets) — Mots courts et graphies simples (3H)
        // ============================================================
        {
            id: 'chat',
            tier: 1,
            fr: 'chat',
            de: 'Katze',
            distractorsFr: ['char', 'chou', 'chats'],
            distractorsDe: ['Kiste', 'Kappe', 'Kerze'],
            shapes: [
                ['polygon', { points: '14,26 18,10 28,20', fill: '#f97316' }],
                ['polygon', { points: '50,26 46,10 36,20', fill: '#f97316' }],
                ['polygon', { points: '17,24 19,14 26,20', fill: '#fed7aa' }],
                ['polygon', { points: '47,24 45,14 38,20', fill: '#fed7aa' }],
                ['ellipse', { cx: 32, cy: 36, rx: 20, ry: 18, fill: '#fb923c' }],
                ['ellipse', { cx: 32, cy: 42, rx: 11, ry: 8, fill: '#ffedd5' }],
                ['circle', { cx: 24, cy: 33, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 40, cy: 33, r: 3, fill: '#1e293b' }],
                ['polygon', { points: '29,39 35,39 32,43', fill: '#ec4899' }],
                ['path', { d: 'M12,38 L22,40 M12,43 L22,42 M52,38 L42,40 M52,43 L42,42', stroke: '#7c2d12', 'stroke-width': 2, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'chien',
            tier: 1,
            fr: 'chien',
            de: 'Hund',
            distractorsFr: ['chiot', 'champ', 'chant'],
            distractorsDe: ['Hand', 'Hut', 'Hemd'],
            shapes: [
                ['ellipse', { cx: 14, cy: 32, rx: 7, ry: 15, fill: '#92400e' }],
                ['ellipse', { cx: 50, cy: 32, rx: 7, ry: 15, fill: '#92400e' }],
                ['circle', { cx: 32, cy: 32, r: 18, fill: '#d97706' }],
                ['ellipse', { cx: 32, cy: 40, rx: 12, ry: 9, fill: '#fde68a' }],
                ['circle', { cx: 25, cy: 29, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 39, cy: 29, r: 3, fill: '#1e293b' }],
                ['ellipse', { cx: 32, cy: 37, rx: 4.5, ry: 3.2, fill: '#1e293b' }],
                ['path', { d: 'M29,43 Q32,49 35,43', fill: '#fb7185' }]
            ]
        },
        {
            id: 'lit',
            tier: 1,
            fr: 'lit',
            de: 'Bett',
            distractorsFr: ['lis', 'lac', 'lot'],
            distractorsDe: ['Boot', 'Blatt', 'Brett'],
            shapes: [
                ['rect', { x: 8, y: 18, width: 6, height: 34, rx: 2, fill: '#92400e' }],
                ['rect', { x: 50, y: 26, width: 6, height: 26, rx: 2, fill: '#92400e' }],
                ['rect', { x: 14, y: 34, width: 36, height: 10, fill: '#e2e8f0' }],
                ['rect', { x: 15, y: 27, width: 13, height: 8, rx: 3, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }],
                ['rect', { x: 26, y: 32, width: 25, height: 12, rx: 3, fill: '#38bdf8' }],
                ['rect', { x: 8, y: 42, width: 48, height: 5, rx: 2, fill: '#b45309' }]
            ]
        },
        {
            id: 'de',
            tier: 1,
            fr: 'dé',
            de: 'Würfel',
            distractorsFr: ['clé', 'pré', 'thé'],
            distractorsDe: ['Vogel', 'Welle', 'Wolke'],
            shapes: [
                ['rect', { x: 11, y: 11, width: 42, height: 42, rx: 9, fill: '#ffffff', stroke: '#334155', 'stroke-width': 3 }],
                ['rect', { x: 14, y: 14, width: 36, height: 36, rx: 7, fill: '#f8fafc' }],
                ['circle', { cx: 22, cy: 22, r: 3.6, fill: '#ef4444' }],
                ['circle', { cx: 42, cy: 22, r: 3.6, fill: '#ef4444' }],
                ['circle', { cx: 32, cy: 32, r: 3.6, fill: '#ef4444' }],
                ['circle', { cx: 22, cy: 42, r: 3.6, fill: '#ef4444' }],
                ['circle', { cx: 42, cy: 42, r: 3.6, fill: '#ef4444' }]
            ]
        },
        {
            id: 'velo',
            tier: 1,
            fr: 'vélo',
            de: 'Fahrrad',
            distractorsFr: ['moto', 'loto', 'dodo'],
            distractorsDe: ['Flugzeug', 'Fahrer', 'Roller'],
            shapes: [
                ['circle', { cx: 16, cy: 42, r: 10, fill: 'none', stroke: '#334155', 'stroke-width': 3.5 }],
                ['circle', { cx: 48, cy: 42, r: 10, fill: 'none', stroke: '#334155', 'stroke-width': 3.5 }],
                ['path', { d: 'M16,42 L28,26 L44,26 L32,42 Z', fill: 'none', stroke: '#0ea5e9', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }],
                ['path', { d: 'M48,42 L42,18 L49,18', fill: 'none', stroke: '#0284c7', 'stroke-width': 3, 'stroke-linecap': 'round' }],
                ['rect', { x: 22, y: 21, width: 10, height: 4, rx: 2, fill: '#1e293b' }],
                ['circle', { cx: 32, cy: 42, r: 3.5, fill: '#64748b' }]
            ]
        },
        {
            id: 'bus',
            tier: 1,
            fr: 'bus',
            de: 'Bus',
            distractorsFr: ['bol', 'bois', 'bas'],
            distractorsDe: ['Buch', 'Boot', 'Baum'],
            shapes: [
                ['rect', { x: 8, y: 16, width: 48, height: 28, rx: 6, fill: '#facc15', stroke: '#ca8a04', 'stroke-width': 2 }],
                ['path', { d: 'M8,33 L56,33 L56,38 L8,38 Z', fill: '#ef4444' }],
                ['rect', { x: 12, y: 20, width: 10, height: 10, rx: 2, fill: '#bae6fd', stroke: '#0284c7', 'stroke-width': 1.5 }],
                ['rect', { x: 25, y: 20, width: 10, height: 10, rx: 2, fill: '#bae6fd', stroke: '#0284c7', 'stroke-width': 1.5 }],
                ['rect', { x: 38, y: 20, width: 14, height: 10, rx: 2, fill: '#e0f2fe', stroke: '#0284c7', 'stroke-width': 1.5 }],
                ['rect', { x: 52, y: 39, width: 4, height: 4, rx: 1, fill: '#fef08a' }],
                ['circle', { cx: 19, cy: 46, r: 6.5, fill: '#1e293b' }],
                ['circle', { cx: 19, cy: 46, r: 2.8, fill: '#cbd5e1' }],
                ['circle', { cx: 45, cy: 46, r: 6.5, fill: '#1e293b' }],
                ['circle', { cx: 45, cy: 46, r: 2.8, fill: '#cbd5e1' }]
            ]
        },
        {
            id: 'lune',
            tier: 1,
            fr: 'lune',
            de: 'Mond',
            distractorsFr: ['dune', 'plume', 'prune'],
            distractorsDe: ['Maus', 'Mund', 'Stern'],
            shapes: [
                ['circle', { cx: 32, cy: 32, r: 23, fill: '#312e81' }],
                ['path', { d: 'M36,14 A16,16 0 1,0 48,40 A12.5,12.5 0 1,1 36,14 Z', fill: '#facc15', stroke: '#eab308', 'stroke-width': 1.5 }],
                ['circle', { cx: 23, cy: 29, r: 2.4, fill: '#fde047' }],
                ['circle', { cx: 28, cy: 40, r: 1.8, fill: '#fde047' }],
                ['polygon', { points: '45,17 46.6,21 50.8,21 47.4,23.5 48.6,27.5 45,25 41.4,27.5 42.6,23.5 39.2,21 43.4,21', fill: '#fef08a' }],
                ['circle', { cx: 17, cy: 17, r: 1.8, fill: '#c7d2fe' }],
                ['circle', { cx: 48, cy: 46, r: 1.6, fill: '#c7d2fe' }]
            ]
        },
        {
            id: 'fusee',
            tier: 1,
            fr: 'fusée',
            de: 'Rakete',
            distractorsFr: ['fumée', 'fée', 'musée'],
            distractorsDe: ['Rutsche', 'Raupe', 'Roboter'],
            shapes: [
                ['polygon', { points: '22,42 13,51 24,50', fill: '#ef4444' }],
                ['polygon', { points: '42,42 51,51 40,50', fill: '#ef4444' }],
                ['ellipse', { cx: 32, cy: 30, rx: 12, ry: 20, fill: '#f1f5f9', stroke: '#64748b', 'stroke-width': 2 }],
                ['path', { d: 'M24,18 Q32,6 40,18 Z', fill: '#ef4444' }],
                ['circle', { cx: 32, cy: 28, r: 5.5, fill: '#38bdf8', stroke: '#0284c7', 'stroke-width': 2 }],
                ['polygon', { points: '27,50 37,50 32,60', fill: '#f97316' }],
                ['polygon', { points: '29,50 35,50 32,56', fill: '#fde047' }]
            ]
        },
        {
            id: 'robot',
            tier: 1,
            fr: 'robot',
            de: 'Roboter',
            distractorsFr: ['rabot', 'sabot', 'robuste'],
            distractorsDe: ['Rakete', 'Rucksack', 'Roller'],
            shapes: [
                ['line', { x1: 32, y1: 14, x2: 32, y2: 7, stroke: '#64748b', 'stroke-width': 3 }],
                ['circle', { cx: 32, cy: 6, r: 3, fill: '#ef4444' }],
                ['rect', { x: 18, y: 14, width: 28, height: 18, rx: 5, fill: '#94a3b8', stroke: '#475569', 'stroke-width': 2 }],
                ['circle', { cx: 26, cy: 22, r: 3.2, fill: '#38bdf8' }],
                ['circle', { cx: 38, cy: 22, r: 3.2, fill: '#38bdf8' }],
                ['rect', { x: 25, y: 27, width: 14, height: 3, rx: 1.5, fill: '#1e293b' }],
                ['rect', { x: 16, y: 34, width: 32, height: 18, rx: 4, fill: '#64748b' }],
                ['rect', { x: 24, y: 39, width: 16, height: 8, rx: 2, fill: '#fde047' }],
                ['rect', { x: 10, y: 36, width: 5, height: 13, rx: 2, fill: '#94a3b8' }],
                ['rect', { x: 49, y: 36, width: 5, height: 13, rx: 2, fill: '#94a3b8' }]
            ]
        },
        {
            id: 'ours',
            tier: 1,
            fr: 'ours',
            de: 'Bär',
            distractorsFr: ['outil', 'olive', 'ombre'],
            distractorsDe: ['Baum', 'Brot', 'Brief'],
            shapes: [
                ['circle', { cx: 17, cy: 19, r: 8.5, fill: '#92400e' }],
                ['circle', { cx: 47, cy: 19, r: 8.5, fill: '#92400e' }],
                ['circle', { cx: 17, cy: 19, r: 4.5, fill: '#fde68a' }],
                ['circle', { cx: 47, cy: 19, r: 4.5, fill: '#fde68a' }],
                ['circle', { cx: 32, cy: 35, r: 19, fill: '#b45309' }],
                ['ellipse', { cx: 32, cy: 41, rx: 10, ry: 8, fill: '#fef3c7' }],
                ['circle', { cx: 22, cy: 38, r: 3, fill: '#f9a8d4', opacity: '0.7' }],
                ['circle', { cx: 42, cy: 38, r: 3, fill: '#f9a8d4', opacity: '0.7' }],
                ['circle', { cx: 24, cy: 30, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 40, cy: 30, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 25, cy: 29, r: 1.1, fill: '#ffffff' }],
                ['circle', { cx: 41, cy: 29, r: 1.1, fill: '#ffffff' }],
                ['ellipse', { cx: 32, cy: 38, rx: 4, ry: 2.8, fill: '#1e293b' }],
                ['path', { d: 'M28,43 Q32,46.5 36,43', fill: 'none', stroke: '#451a03', 'stroke-width': 2, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'domino',
            tier: 1,
            fr: 'domino',
            de: 'Domino',
            distractorsFr: ['camino', 'kimono', 'piano'],
            distractorsDe: ['Delfin', 'Dose', 'Drache'],
            shapes: [
                ['rect', { x: 19, y: 8, width: 26, height: 48, rx: 5, fill: '#ffffff', stroke: '#334155', 'stroke-width': 2.5 }],
                ['line', { x1: 21, y1: 32, x2: 43, y2: 32, stroke: '#334155', 'stroke-width': 2.5 }],
                ['circle', { cx: 27, cy: 16, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 37, cy: 24, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 27, cy: 40, r: 2.8, fill: '#2563eb' }],
                ['circle', { cx: 37, cy: 40, r: 2.8, fill: '#2563eb' }],
                ['circle', { cx: 27, cy: 48, r: 2.8, fill: '#2563eb' }],
                ['circle', { cx: 37, cy: 48, r: 2.8, fill: '#2563eb' }]
            ]
        },
        {
            id: 'tapis',
            tier: 1,
            fr: 'tapis',
            de: 'Teppich',
            distractorsFr: ['talus', 'radis', 'tasse'],
            distractorsDe: ['Tisch', 'Teller', 'Tasche'],
            shapes: [
                ['polygon', { points: '12,18 52,18 56,48 8,48', fill: '#dc2626', stroke: '#991b1b', 'stroke-width': 2 }],
                ['polygon', { points: '17,23 47,23 50,43 14,43', fill: '#f59e0b' }],
                ['polygon', { points: '23,28 41,28 43,38 21,38', fill: '#fef3c7' }],
                ['polygon', { points: '32,29 37,33 32,37 27,33', fill: '#1d4ed8' }],
                ['path', { d: 'M10,48 L10,53 M18,48 L18,53 M26,48 L26,53 M34,48 L34,53 M42,48 L42,53 M50,48 L50,53', stroke: '#fde68a', 'stroke-width': 2 }]
            ]
        },
        {
            id: 'tomate',
            tier: 1,
            fr: 'tomate',
            de: 'Tomate',
            distractorsFr: ['patate', 'salade', 'pirate'],
            distractorsDe: ['Tafel', 'Torte', 'Tasche'],
            shapes: [
                ['circle', { cx: 32, cy: 36, r: 19, fill: '#ef4444' }],
                ['ellipse', { cx: 24, cy: 30, rx: 4, ry: 7, fill: '#fca5a5', opacity: '0.65' }],
                ['polygon', { points: '32,14 27,21 20,18 27,23 23,27 32,23 41,27 37,23 44,18 37,21', fill: '#16a34a' }],
                ['rect', { x: 30.5, y: 10, width: 3, height: 8, rx: 1.5, fill: '#15803d' }]
            ]
        },
        {
            id: 'banane',
            tier: 1,
            fr: 'banane',
            de: 'Banane',
            distractorsFr: ['cabane', 'savane', 'ananas'],
            distractorsDe: ['Birne', 'Blume', 'Brezel'],
            shapes: [
                ['path', { d: 'M46,16 C51,26 44,44 20,48 C15,49 12,45 16,42 C32,38 40,26 42,16 Z', fill: '#eab308', stroke: '#a16207', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }],
                ['path', { d: 'M41,14 C48,26 40,47 14,50 C9,51 8,45 13,43 C31,39 38,26 39,14 Z', fill: '#facc15', stroke: '#ca8a04', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }],
                ['path', { d: 'M37,24 C34,34 26,41 16,44', fill: 'none', stroke: '#fef9c3', 'stroke-width': 2.6, 'stroke-linecap': 'round' }],
                ['path', { d: 'M38,14 L42,10 L47,13 L45,17 Z', fill: '#78350f' }],
                ['circle', { cx: 11, cy: 47.5, r: 1.8, fill: '#451a03' }]
            ]
        },
        {
            id: 'ananas',
            tier: 1,
            fr: 'ananas',
            de: 'Ananas',
            distractorsFr: ['banane', 'avocat', 'pyjama'],
            distractorsDe: ['Apfel', 'Ampel', 'Ameise'],
            shapes: [
                ['defs', {}, [
                    ['clipPath', { id: 'ct-clip-ananas-{uid}' }, [
                        ['ellipse', { cx: 32, cy: 39, rx: 14, ry: 16 }]
                    ]]
                ]],
                ['path', { d: 'M32,22 Q22,12 19,14 Q25,21 29,24 Z', fill: '#15803d' }],
                ['path', { d: 'M32,22 Q42,12 45,14 Q39,21 35,24 Z', fill: '#15803d' }],
                ['path', { d: 'M32,23 Q27,7 32,6 Q37,7 32,23 Z', fill: '#22c55e' }],
                ['ellipse', { cx: 32, cy: 39, rx: 14, ry: 16, fill: '#f59e0b' }],
                ['g', { 'clip-path': 'url(#ct-clip-ananas-{uid})' }, [
                    ['path', { d: 'M16,28 L48,54 M16,38 L42,58 M24,22 L50,44 M48,28 L16,54 M48,38 L22,58 M40,22 L14,44', stroke: '#b45309', 'stroke-width': 1.8 }]
                ]],
                ['ellipse', { cx: 32, cy: 39, rx: 14, ry: 16, fill: 'none', stroke: '#b45309', 'stroke-width': 2 }]
            ]
        },
        {
            id: 'pomme',
            tier: 1,
            fr: 'pomme',
            de: 'Apfel',
            distractorsFr: ['gomme', 'poire', 'plume'],
            distractorsDe: ['Ananas', 'Ampel', 'Adler'],
            shapes: [
                ['rect', { x: 30, y: 10, width: 4, height: 9, rx: 2, fill: '#78350f' }],
                ['ellipse', { cx: 39, cy: 14, rx: 7, ry: 3.5, fill: '#22c55e', transform: 'rotate(-20 39 14)' }],
                ['path', { d: 'M32,20 C21,15 12,24 14,38 C16,50 24,55 32,52 C40,55 48,50 50,38 C52,24 43,15 32,20 Z', fill: '#dc2626' }],
                ['ellipse', { cx: 22, cy: 30, rx: 3.5, ry: 7, fill: '#fca5a5', opacity: '0.65' }]
            ]
        },
        {
            id: 'ballon',
            tier: 1,
            fr: 'ballon',
            de: 'Ball',
            distractorsFr: ['bâton', 'balcon', 'melon'],
            distractorsDe: ['Baum', 'Boot', 'Buch'],
            shapes: [
                ['defs', {}, [
                    ['clipPath', { id: 'ct-clip-ballon-{uid}' }, [
                        ['circle', { cx: 32, cy: 32, r: 21 }]
                    ]]
                ]],
                ['circle', { cx: 32, cy: 32, r: 21, fill: '#facc15' }],
                ['g', { 'clip-path': 'url(#ct-clip-ballon-{uid})' }, [
                    ['path', { d: 'M32,10 C18,16 14,34 24,54 L10,54 L10,10 Z', fill: '#ef4444' }],
                    ['path', { d: 'M32,10 C46,16 50,34 40,54 L54,54 L54,10 Z', fill: '#0ea5e9' }],
                    ['path', { d: 'M32,10 C38,24 38,40 32,54 C42,50 48,38 46,24 Z', fill: '#22c55e', opacity: '0.9' }],
                    ['circle', { cx: 32, cy: 13, r: 5.5, fill: '#ffffff', stroke: '#334155', 'stroke-width': 1.5 }],
                    ['path', { d: 'M18,22 Q23,16 29,17', fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: '0.75' }]
                ]],
                ['circle', { cx: 32, cy: 32, r: 21, fill: 'none', stroke: '#1e293b', 'stroke-width': 2.2 }]
            ]
        },
        {
            id: 'livre',
            tier: 1,
            fr: 'livre',
            de: 'Buch',
            distractorsFr: ['lièvre', 'litre', 'lèvre'],
            distractorsDe: ['Brief', 'Baum', 'Brot'],
            shapes: [
                ['rect', { x: 12, y: 12, width: 38, height: 40, rx: 4, fill: '#2563eb' }],
                ['rect', { x: 16, y: 12, width: 34, height: 36, rx: 3, fill: '#3b82f6' }],
                ['rect', { x: 16, y: 44, width: 34, height: 7, rx: 2, fill: '#f8fafc' }],
                ['rect', { x: 22, y: 18, width: 22, height: 6, rx: 2, fill: '#fde047' }],
                ['rect', { x: 22, y: 28, width: 16, height: 3, rx: 1.5, fill: '#bfdbfe' }]
            ]
        },
        {
            id: 'stylo',
            tier: 1,
            fr: 'stylo',
            de: 'Kugelschreiber',
            distractorsFr: ['stade', 'sirop', 'silo'],
            distractorsDe: ['Kalender', 'Kleider', 'Kissen'],
            shapes: [
                ['g', { transform: 'rotate(-40 32 32)' }, [
                    ['rect', { x: 27, y: 10, width: 10, height: 34, rx: 3, fill: '#2563eb' }],
                    ['rect', { x: 27, y: 10, width: 10, height: 10, rx: 2, fill: '#1e40af' }],
                    ['rect', { x: 36, y: 12, width: 3, height: 14, rx: 1, fill: '#94a3b8' }],
                    ['polygon', { points: '27,44 37,44 32,54', fill: '#cbd5e1' }],
                    ['polygon', { points: '30,50 34,50 32,55', fill: '#1e293b' }]
                ]]
            ]
        },
        {
            id: 'cle',
            tier: 1,
            fr: 'clé',
            de: 'Schlüssel',
            distractorsFr: ['blé', 'dé', 'pré'],
            distractorsDe: ['Schloss', 'Schlitten', 'Schüssel'],
            shapes: [
                ['circle', { cx: 20, cy: 32, r: 11, fill: '#f59e0b', stroke: '#b45309', 'stroke-width': 2 }],
                ['circle', { cx: 18, cy: 32, r: 4, fill: '#ffffff' }],
                ['rect', { x: 30, y: 29, width: 25, height: 6, rx: 2, fill: '#f59e0b' }],
                ['rect', { x: 43, y: 34, width: 4, height: 8, rx: 1, fill: '#d97706' }],
                ['rect', { x: 50, y: 34, width: 4, height: 10, rx: 1, fill: '#d97706' }]
            ]
        },
        {
            id: 'sac',
            tier: 1,
            fr: 'sac',
            de: 'Tasche',
            distractorsFr: ['lac', 'bac', 'sec'],
            distractorsDe: ['Tasse', 'Tisch', 'Teppich'],
            shapes: [
                ['path', { d: 'M24,20 C24,10 40,10 40,20', fill: 'none', stroke: '#1e40af', 'stroke-width': 4, 'stroke-linecap': 'round' }],
                ['rect', { x: 14, y: 18, width: 36, height: 34, rx: 8, fill: '#3b82f6' }],
                ['path', { d: 'M14,24 Q32,34 50,24 L50,20 Q32,20 14,20 Z', fill: '#2563eb' }],
                ['rect', { x: 20, y: 34, width: 24, height: 13, rx: 4, fill: '#1d4ed8' }],
                ['rect', { x: 29, y: 27, width: 6, height: 4, rx: 1.5, fill: '#fde047' }]
            ]
        },
        {
            id: 'bol',
            tier: 1,
            fr: 'bol',
            de: 'Schüssel',
            distractorsFr: ['col', 'vol', 'sol'],
            distractorsDe: ['Schlüssel', 'Schale', 'Schule'],
            shapes: [
                ['path', { d: 'M10,28 L54,28 C54,45 43,52 32,52 C21,52 10,45 10,28 Z', fill: '#f97316' }],
                ['ellipse', { cx: 32, cy: 28, rx: 22, ry: 5, fill: '#fdba74' }],
                ['ellipse', { cx: 32, cy: 28, rx: 17, ry: 3, fill: '#fffbeb' }],
                ['rect', { x: 22, y: 50, width: 20, height: 4, rx: 2, fill: '#c2410c' }]
            ]
        },
        {
            id: 'tasse',
            tier: 1,
            fr: 'tasse',
            de: 'Tasse',
            distractorsFr: ['casse', 'masse', 'classe'],
            distractorsDe: ['Tasche', 'Tafel', 'Teller'],
            shapes: [
                ['circle', { cx: 48, cy: 34, r: 8, fill: 'none', stroke: '#0ea5e9', 'stroke-width': 4 }],
                ['path', { d: 'M14,22 L44,22 L42,44 C41,50 37,53 29,53 C21,53 17,50 16,44 Z', fill: '#38bdf8' }],
                ['ellipse', { cx: 29, cy: 22, rx: 15, ry: 3.5, fill: '#7dd3fc' }],
                ['path', { d: 'M23,16 Q21,12 24,9 M31,15 Q29,11 32,8', fill: 'none', stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'robe',
            tier: 1,
            fr: 'robe',
            de: 'Kleid',
            distractorsFr: ['tube', 'cube', 'rose'],
            distractorsDe: ['Krone', 'Kissen', 'Kreis'],
            shapes: [
                ['circle', { cx: 20, cy: 17, r: 5.5, fill: '#ec4899' }],
                ['circle', { cx: 44, cy: 17, r: 5.5, fill: '#ec4899' }],
                ['path', { d: 'M22,13 L42,13 L39,28 L25,28 Z', fill: '#f472b6' }],
                ['path', { d: 'M27,13 Q32,19 37,13 Z', fill: '#fce7f3' }],
                ['path', { d: 'M24,28 L40,28 L52,51 Q42,54 32,51 Q22,54 12,51 Z', fill: '#ec4899' }],
                ['path', { d: 'M29,30 L26,50 M35,30 L38,50', stroke: '#db2777', 'stroke-width': 1.8, 'stroke-linecap': 'round' }],
                ['rect', { x: 24, y: 26, width: 16, height: 4, rx: 2, fill: '#be185d' }]
            ]
        },
        {
            id: 'tulipe',
            tier: 1,
            fr: 'tulipe',
            de: 'Tulpe',
            distractorsFr: ['tortue', 'tapis', 'tomate'],
            distractorsDe: ['Tasse', 'Tafel', 'Tasche'],
            shapes: [
                ['rect', { x: 30, y: 31, width: 4, height: 24, rx: 2, fill: '#16a34a' }],
                ['path', { d: 'M31,47 Q17,45 17,33 Q26,37 31,45 Z', fill: '#22c55e' }],
                ['path', { d: 'M33,47 Q47,45 47,33 Q38,37 33,45 Z', fill: '#16a34a' }],
                ['ellipse', { cx: 32, cy: 20, rx: 8, ry: 12, fill: '#f43f5e' }],
                ['path', { d: 'M19,16 C18,28 24,33 32,33 C28,26 24,20 19,16 Z', fill: '#fb7185' }],
                ['path', { d: 'M45,16 C46,28 40,33 32,33 C36,26 40,20 45,16 Z', fill: '#e11d48' }]
            ]
        },
        {
            id: 'panda',
            tier: 1,
            fr: 'panda',
            de: 'Panda',
            distractorsFr: ['koala', 'lama', 'papa'],
            distractorsDe: ['Pinsel', 'Pizza', 'Pferd'],
            shapes: [
                ['circle', { cx: 18, cy: 18, r: 7, fill: '#1e293b' }],
                ['circle', { cx: 46, cy: 18, r: 7, fill: '#1e293b' }],
                ['circle', { cx: 32, cy: 34, r: 19, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 2.2 }],
                ['ellipse', { cx: 24, cy: 32, rx: 5, ry: 6, fill: '#1e293b', transform: 'rotate(-15 24 32)' }],
                ['ellipse', { cx: 40, cy: 32, rx: 5, ry: 6, fill: '#1e293b', transform: 'rotate(15 40 32)' }],
                ['circle', { cx: 25, cy: 31, r: 2, fill: '#ffffff' }],
                ['circle', { cx: 39, cy: 31, r: 2, fill: '#ffffff' }],
                ['circle', { cx: 19, cy: 39, r: 3, fill: '#fbcfe8' }],
                ['circle', { cx: 45, cy: 39, r: 3, fill: '#fbcfe8' }],
                ['ellipse', { cx: 32, cy: 39, rx: 3.5, ry: 2.5, fill: '#1e293b' }],
                ['path', { d: 'M27,44 Q32,48 37,44', fill: 'none', stroke: '#1e293b', 'stroke-width': 2, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'tigre',
            tier: 1,
            fr: 'tigre',
            de: 'Tiger',
            distractorsFr: ['aigle', 'livre', 'zèbre'],
            distractorsDe: ['Tisch', 'Turm', 'Taube'],
            shapes: [
                ['circle', { cx: 17, cy: 18, r: 6, fill: '#f97316' }],
                ['circle', { cx: 47, cy: 18, r: 6, fill: '#f97316' }],
                ['circle', { cx: 32, cy: 34, r: 19, fill: '#fb923c' }],
                ['ellipse', { cx: 32, cy: 42, rx: 10, ry: 7, fill: '#fff7ed' }],
                ['path', { d: 'M32,16 L32,24 M26,18 L28,23 M38,18 L36,23 M15,34 L21,34 M49,34 L43,34', stroke: '#1e293b', 'stroke-width': 2.5, 'stroke-linecap': 'round' }],
                ['circle', { cx: 25, cy: 31, r: 2.8, fill: '#1e293b' }],
                ['circle', { cx: 39, cy: 31, r: 2.8, fill: '#1e293b' }],
                ['polygon', { points: '29,39 35,39 32,43', fill: '#ea580c' }]
            ]
        },
        {
            id: 'ile',
            tier: 1,
            fr: 'île',
            de: 'Insel',
            distractorsFr: ['file', 'aile', 'pile'],
            distractorsDe: ['Igel', 'Imker', 'Idee'],
            shapes: [
                ['rect', { x: 8, y: 45, width: 48, height: 10, rx: 5, fill: '#0ea5e9' }],
                ['path', { d: 'M13,46 Q32,33 51,46 Z', fill: '#fde047', stroke: '#eab308', 'stroke-width': 1.5 }],
                ['path', { d: 'M32,41 C30,31 32,23 36,17', fill: 'none', stroke: '#92400e', 'stroke-width': 4.5, 'stroke-linecap': 'round' }],
                ['path', { d: 'M36,17 Q24,11 17,21 Q27,18 36,17 Z', fill: '#16a34a' }],
                ['path', { d: 'M36,17 Q48,11 54,22 Q45,19 36,17 Z', fill: '#22c55e' }],
                ['path', { d: 'M36,17 Q33,7 45,10 Q40,14 36,17 Z', fill: '#15803d' }],
                ['circle', { cx: 33, cy: 20, r: 2.5, fill: '#78350f' }],
                ['circle', { cx: 38, cy: 20, r: 2.5, fill: '#78350f' }]
            ]
        },
        {
            id: 'tipi',
            tier: 1,
            fr: 'tipi',
            de: 'Tipi',
            distractorsFr: ['kiwi', 'tapis', 'tutu'],
            distractorsDe: ['Tafel', 'Topf', 'Turm'],
            shapes: [
                ['line', { x1: 24, y1: 8, x2: 40, y2: 52, stroke: '#92400e', 'stroke-width': 2.5 }],
                ['line', { x1: 40, y1: 8, x2: 24, y2: 52, stroke: '#92400e', 'stroke-width': 2.5 }],
                ['polygon', { points: '32,12 12,52 52,52', fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 2 }],
                ['polygon', { points: '22,32 42,32 45,38 19,38', fill: '#ef4444' }],
                ['path', { d: 'M27,52 L32,38 L37,52 Z', fill: '#78350f' }]
            ]
        },
        {
            id: 'soleil',
            tier: 1,
            fr: 'soleil',
            de: 'Sonne',
            distractorsFr: ['sommeil', 'orteil', 'abeille'],
            distractorsDe: ['Stern', 'Sofa', 'Suppe'],
            shapes: [
                ['path', { d: 'M32,6 L32,13 M32,51 L32,58 M6,32 L13,32 M51,32 L58,32 M13,13 L18,18 M46,46 L51,51 M51,13 L46,18 M18,46 L13,51', stroke: '#f59e0b', 'stroke-width': 4, 'stroke-linecap': 'round' }],
                ['circle', { cx: 32, cy: 32, r: 15, fill: '#facc15', stroke: '#f59e0b', 'stroke-width': 2 }],
                ['circle', { cx: 27, cy: 30, r: 2, fill: '#78350f' }],
                ['circle', { cx: 37, cy: 30, r: 2, fill: '#78350f' }],
                ['path', { d: 'M27,36 Q32,40 37,36', fill: 'none', stroke: '#78350f', 'stroke-width': 2, 'stroke-linecap': 'round' }]
            ]
        },

        // ============================================================
        // PALIER 2 (28 objets) — Digraphes courants (ou, on, oi, ch, eau)
        // ============================================================
        {
            id: 'cochon',
            tier: 2,
            fr: 'cochon',
            de: 'Schwein',
            distractorsFr: ['coton', 'cornichon', 'cocon'],
            distractorsDe: ['Schwan', 'Schiff', 'Schuh'],
            shapes: [
                ['polygon', { points: '16,22 14,10 25,16', fill: '#f472b6' }],
                ['polygon', { points: '48,22 50,10 39,16', fill: '#f472b6' }],
                ['circle', { cx: 32, cy: 34, r: 19, fill: '#fbcfe8', stroke: '#ec4899', 'stroke-width': 2 }],
                ['ellipse', { cx: 32, cy: 39, rx: 9, ry: 6, fill: '#f472b6' }],
                ['circle', { cx: 29, cy: 39, r: 1.8, fill: '#831843' }],
                ['circle', { cx: 35, cy: 39, r: 1.8, fill: '#831843' }],
                ['circle', { cx: 24, cy: 29, r: 2.6, fill: '#1e293b' }],
                ['circle', { cx: 40, cy: 29, r: 2.6, fill: '#1e293b' }]
            ]
        },
        {
            id: 'poisson',
            tier: 2,
            fr: 'poisson',
            de: 'Fisch',
            distractorsFr: ['boisson', 'poussin', 'poison'],
            distractorsDe: ['Frosch', 'Fuchs', 'Fluss'],
            shapes: [
                ['polygon', { points: '44,32 57,20 57,44', fill: '#0284c7' }],
                ['ellipse', { cx: 29, cy: 32, rx: 19, ry: 12, fill: '#38bdf8' }],
                ['polygon', { points: '25,20 34,12 37,22', fill: '#0ea5e9' }],
                ['circle', { cx: 19, cy: 29, r: 3, fill: '#ffffff' }],
                ['circle', { cx: 18.5, cy: 29, r: 1.6, fill: '#1e293b' }],
                ['path', { d: 'M30,24 Q26,32 30,40 M37,25 Q33,32 37,39', fill: 'none', stroke: '#bae6fd', 'stroke-width': 2 }]
            ]
        },
        {
            id: 'oiseau',
            tier: 2,
            fr: 'oiseau',
            de: 'Vogel',
            distractorsFr: ['ciseau', 'bateau', 'radeau'],
            distractorsDe: ['Vase', 'Vulkan', 'Velo'],
            shapes: [
                ['ellipse', { cx: 31, cy: 35, rx: 16, ry: 12, fill: '#0ea5e9' }],
                ['circle', { cx: 42, cy: 25, r: 9, fill: '#38bdf8' }],
                ['polygon', { points: '50,23 58,26 50,29', fill: '#f59e0b' }],
                ['polygon', { points: '17,33 8,25 13,38', fill: '#0284c7' }],
                ['ellipse', { cx: 29, cy: 37, rx: 9, ry: 5, fill: '#bae6fd' }],
                ['circle', { cx: 44, cy: 23, r: 2, fill: '#1e293b' }],
                ['path', { d: 'M28,47 L28,54 M34,47 L34,54', stroke: '#d97706', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'chateau',
            tier: 2,
            fr: 'château',
            de: 'Schloss',
            distractorsFr: ['gâteau', 'chapeau', 'radeau'],
            distractorsDe: ['Schiff', 'Schule', 'Schlüssel'],
            shapes: [
                ['rect', { x: 10, y: 24, width: 11, height: 30, fill: '#cbd5e1' }],
                ['rect', { x: 43, y: 24, width: 11, height: 30, fill: '#cbd5e1' }],
                ['rect', { x: 20, y: 30, width: 24, height: 24, fill: '#e2e8f0' }],
                ['rect', { x: 26, y: 18, width: 12, height: 14, fill: '#cbd5e1' }],
                ['polygon', { points: '9,24 15.5,11 22,24', fill: '#ef4444' }],
                ['polygon', { points: '42,24 48.5,11 55,24', fill: '#ef4444' }],
                ['polygon', { points: '25,18 32,7 39,18', fill: '#3b82f6' }],
                ['path', { d: 'M27,54 L27,42 A5,5 0 0,1 37,42 L37,54 Z', fill: '#78350f' }]
            ]
        },
        {
            id: 'bateau',
            tier: 2,
            fr: 'bateau',
            de: 'Schiff',
            distractorsFr: ['château', 'râteau', 'gâteau'],
            distractorsDe: ['Schaf', 'Schuh', 'Schirm'],
            shapes: [
                ['rect', { x: 30, y: 10, width: 3.5, height: 28, fill: '#78350f' }],
                ['polygon', { points: '33.5,12 52,32 33.5,32', fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }],
                ['polygon', { points: '30,15 15,32 30,32', fill: '#fde047' }],
                ['polygon', { points: '10,37 54,37 46,49 18,49', fill: '#dc2626' }],
                ['path', { d: 'M8,52 Q16,48 24,52 Q32,56 40,52 Q48,48 56,52', fill: 'none', stroke: '#0ea5e9', 'stroke-width': 3, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'camion',
            tier: 2,
            fr: 'camion',
            de: 'Lastwagen',
            distractorsFr: ['avion', 'lion', 'caméra'],
            distractorsDe: ['Laterne', 'Leiter', 'Lokomotive'],
            shapes: [
                ['rect', { x: 8, y: 18, width: 32, height: 24, rx: 3, fill: '#f97316' }],
                ['polygon', { points: '40,24 52,24 56,33 56,42 40,42', fill: '#eab308' }],
                ['polygon', { points: '43,27 50,27 53,33 43,33', fill: '#bae6fd' }],
                ['circle', { cx: 18, cy: 45, r: 6.5, fill: '#1e293b' }],
                ['circle', { cx: 18, cy: 45, r: 2.8, fill: '#cbd5e1' }],
                ['circle', { cx: 48, cy: 45, r: 6.5, fill: '#1e293b' }],
                ['circle', { cx: 48, cy: 45, r: 2.8, fill: '#cbd5e1' }]
            ]
        },
        {
            id: 'tracteur',
            tier: 2,
            fr: 'tracteur',
            de: 'Traktor',
            distractorsFr: ['facteur', 'docteur', 'moteur'],
            distractorsDe: ['Trommel', 'Treppe', 'Trichter'],
            shapes: [
                ['rect', { x: 26, y: 14, width: 18, height: 16, rx: 3, fill: '#16a34a' }],
                ['rect', { x: 29, y: 17, width: 12, height: 10, rx: 1.5, fill: '#bae6fd' }],
                ['rect', { x: 12, y: 26, width: 32, height: 14, rx: 3, fill: '#22c55e' }],
                ['rect', { x: 16, y: 18, width: 3.5, height: 8, rx: 1, fill: '#475569' }],
                ['circle', { cx: 40, cy: 42, r: 12, fill: '#1e293b' }],
                ['circle', { cx: 40, cy: 42, r: 5.5, fill: '#fde047' }],
                ['circle', { cx: 17, cy: 46, r: 7, fill: '#1e293b' }],
                ['circle', { cx: 17, cy: 46, r: 3, fill: '#fde047' }]
            ]
        },
        {
            id: 'voiture',
            tier: 2,
            fr: 'voiture',
            de: 'Auto',
            distractorsFr: ['toiture', 'ceinture', 'peinture'],
            distractorsDe: ['Apfel', 'Ampel', 'Anker'],
            shapes: [
                ['path', { d: 'M18,30 L24,18 L42,18 L48,30 Z', fill: '#0284c7' }],
                ['rect', { x: 8, y: 29, width: 48, height: 14, rx: 6, fill: '#0ea5e9' }],
                ['polygon', { points: '22,29 26,21 39,21 43,29', fill: '#e0f2fe' }],
                ['circle', { cx: 19, cy: 44, r: 7, fill: '#1e293b' }],
                ['circle', { cx: 19, cy: 44, r: 3, fill: '#cbd5e1' }],
                ['circle', { cx: 45, cy: 44, r: 7, fill: '#1e293b' }],
                ['circle', { cx: 45, cy: 44, r: 3, fill: '#cbd5e1' }],
                ['rect', { x: 52, y: 33, width: 4, height: 4, rx: 1, fill: '#fde047' }]
            ]
        },
        {
            id: 'cadeau',
            tier: 2,
            fr: 'cadeau',
            de: 'Geschenk',
            distractorsFr: ['chapeau', 'bateau', 'couteau'],
            distractorsDe: ['Gesicht', 'Gitarre', 'Gabel'],
            shapes: [
                ['ellipse', { cx: 25, cy: 14, rx: 7, ry: 4.5, fill: 'none', stroke: '#eab308', 'stroke-width': 3.5 }],
                ['ellipse', { cx: 39, cy: 14, rx: 7, ry: 4.5, fill: 'none', stroke: '#eab308', 'stroke-width': 3.5 }],
                ['rect', { x: 14, y: 26, width: 36, height: 26, rx: 4, fill: '#ef4444' }],
                ['rect', { x: 11, y: 18, width: 42, height: 10, rx: 3, fill: '#dc2626' }],
                ['rect', { x: 28, y: 18, width: 8, height: 34, fill: '#facc15' }],
                ['rect', { x: 14, y: 36, width: 36, height: 6, fill: '#facc15' }]
            ]
        },
        {
            id: 'gateau',
            tier: 2,
            fr: 'gâteau',
            de: 'Kuchen',
            distractorsFr: ['château', 'râteau', 'marteau'],
            distractorsDe: ['Kirsche', 'Kerze', 'Kanne'],
            shapes: [
                ['rect', { x: 12, y: 30, width: 40, height: 22, rx: 5, fill: '#f59e0b' }],
                ['path', { d: 'M12,30 L52,30 L52,37 Q46,42 40,37 Q32,42 24,37 Q18,42 12,37 Z', fill: '#fbcfe8' }],
                ['rect', { x: 22, y: 18, width: 4, height: 12, fill: '#38bdf8' }],
                ['rect', { x: 30, y: 16, width: 4, height: 14, fill: '#ef4444' }],
                ['rect', { x: 38, y: 18, width: 4, height: 12, fill: '#22c55e' }],
                ['circle', { cx: 24, cy: 14, r: 2.5, fill: '#facc15' }],
                ['circle', { cx: 32, cy: 12, r: 2.5, fill: '#facc15' }],
                ['circle', { cx: 40, cy: 14, r: 2.5, fill: '#facc15' }]
            ]
        },
        {
            id: 'bonbon',
            tier: 2,
            fr: 'bonbon',
            de: 'Bonbon',
            distractorsFr: ['bouton', 'ballon', 'biberon'],
            distractorsDe: ['Blume', 'Brezel', 'Birne'],
            shapes: [
                ['defs', {}, [
                    ['clipPath', { id: 'ct-clip-bonbon-{uid}' }, [
                        ['ellipse', { cx: 32, cy: 32, rx: 14, ry: 11 }]
                    ]]
                ]],
                ['g', { transform: 'rotate(-22 32 32)' }, [
                    ['path', { d: 'M20,32 L8,22 Q11,32 8,42 Z', fill: '#be185d' }],
                    ['path', { d: 'M44,32 L56,22 Q53,32 56,42 Z', fill: '#be185d' }],
                    ['ellipse', { cx: 32, cy: 32, rx: 14, ry: 11, fill: '#f43f5e' }],
                    ['g', { 'clip-path': 'url(#ct-clip-bonbon-{uid})' }, [
                        ['path', { d: 'M21,18 L27,46 M29,18 L35,46 M37,18 L43,46', stroke: '#fff1f2', 'stroke-width': 4 }]
                    ]],
                    ['ellipse', { cx: 32, cy: 32, rx: 14, ry: 11, fill: 'none', stroke: '#9f1239', 'stroke-width': 1.8 }],
                    ['path', { d: 'M25,26 Q32,23 39,26', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: '0.8' }]
                ]]
            ]
        },
        {
            id: 'chocolat',
            tier: 2,
            fr: 'chocolat',
            de: 'Schokolade',
            distractorsFr: ['caméra', 'canapé', 'avocat'],
            distractorsDe: ['Schmetterling', 'Schubkarre', 'Schirm'],
            shapes: [
                ['g', { transform: 'rotate(-15 32 32)' }, [
                    ['rect', { x: 18, y: 10, width: 28, height: 44, rx: 3, fill: '#78350f' }],
                    ['rect', { x: 21, y: 13, width: 10, height: 8, rx: 1, fill: '#92400e' }],
                    ['rect', { x: 33, y: 13, width: 10, height: 8, rx: 1, fill: '#92400e' }],
                    ['rect', { x: 21, y: 23, width: 10, height: 8, rx: 1, fill: '#92400e' }],
                    ['rect', { x: 33, y: 23, width: 10, height: 8, rx: 1, fill: '#92400e' }],
                    ['rect', { x: 17, y: 31, width: 30, height: 24, rx: 2, fill: '#dc2626' }]
                ]]
            ]
        },
        {
            id: 'carotte',
            tier: 2,
            fr: 'carotte',
            de: 'Karotte',
            distractorsFr: ['culotte', 'compote', 'capote'],
            distractorsDe: ['Kartoffel', 'Kirsche', 'Krone'],
            shapes: [
                ['g', { transform: 'rotate(28 32 34)' }, [
                    ['path', { d: 'M32,19 C26,11 22,8 25,6 C28,5 31,11 32,19 Z', fill: '#16a34a' }],
                    ['path', { d: 'M32,19 C32,10 30,5 33,5 C36,5 34,12 32,19 Z', fill: '#22c55e' }],
                    ['path', { d: 'M32,19 C38,11 42,8 39,6 C36,5 33,11 32,19 Z', fill: '#15803d' }],
                    ['path', { d: 'M23,21 C23,17 41,17 41,21 L36,52 C35,55 29,55 28,52 Z', fill: '#f97316', stroke: '#c2410c', 'stroke-width': 1.6 }],
                    ['path', { d: 'M26,28 L33,28 M31,37 L38,37 M28,44 L34,44', stroke: '#c2410c', 'stroke-width': 2, 'stroke-linecap': 'round' }]
                ]]
            ]
        },
        {
            id: 'fraise',
            tier: 2,
            fr: 'fraise',
            de: 'Erdbeere',
            distractorsFr: ['chaise', 'braise', 'falaise'],
            distractorsDe: ['Eichhörnchen', 'Eis', 'Elefant'],
            shapes: [
                ['path', { d: 'M32,54 C17,46 13,28 19,21 C24,15 40,15 45,21 C51,28 47,46 32,54 Z', fill: '#ef4444' }],
                ['polygon', { points: '20,18 27,23 32,14 37,23 44,18 37,26 27,26', fill: '#16a34a' }],
                ['circle', { cx: 25, cy: 30, r: 1.6, fill: '#fef08a' }],
                ['circle', { cx: 33, cy: 29, r: 1.6, fill: '#fef08a' }],
                ['circle', { cx: 39, cy: 32, r: 1.6, fill: '#fef08a' }],
                ['circle', { cx: 28, cy: 39, r: 1.6, fill: '#fef08a' }],
                ['circle', { cx: 36, cy: 40, r: 1.6, fill: '#fef08a' }],
                ['circle', { cx: 32, cy: 47, r: 1.6, fill: '#fef08a' }]
            ]
        },
        {
            id: 'glace',
            tier: 2,
            fr: 'glace',
            de: 'Glace',
            distractorsFr: ['place', 'trace', 'classe'],
            distractorsDe: ['Glas', 'Glocke', 'Gabel'],
            shapes: [
                ['polygon', { points: '21,31 43,31 32,56', fill: '#f59e0b' }],
                ['path', { d: 'M25,36 L38,44 M39,36 L26,44', stroke: '#b45309', 'stroke-width': 1.8 }],
                ['circle', { cx: 32, cy: 23, r: 12, fill: '#f472b6' }],
                ['circle', { cx: 26, cy: 27, r: 6, fill: '#f472b6' }],
                ['circle', { cx: 38, cy: 27, r: 6, fill: '#f472b6' }],
                ['circle', { cx: 32, cy: 11, r: 4, fill: '#dc2626' }]
            ]
        },
        {
            id: 'savon',
            tier: 2,
            fr: 'savon',
            de: 'Seife',
            distractorsFr: ['salon', 'wagon', 'sapin'],
            distractorsDe: ['Sofa', 'Sonne', 'Socke'],
            shapes: [
                ['rect', { x: 12, y: 24, width: 40, height: 24, rx: 11, fill: '#2dd4bf', stroke: '#0d9488', 'stroke-width': 2 }],
                ['rect', { x: 18, y: 29, width: 28, height: 14, rx: 6, fill: '#5eead4' }],
                ['circle', { cx: 16, cy: 16, r: 5, fill: '#e0f2fe', stroke: '#38bdf8', 'stroke-width': 1.5 }],
                ['circle', { cx: 47, cy: 18, r: 4, fill: '#e0f2fe', stroke: '#38bdf8', 'stroke-width': 1.5 }],
                ['circle', { cx: 53, cy: 26, r: 3, fill: '#e0f2fe', stroke: '#38bdf8', 'stroke-width': 1.5 }]
            ]
        },
        {
            id: 'balai',
            tier: 2,
            fr: 'balai',
            de: 'Besen',
            distractorsFr: ['ballon', 'baleine', 'balcon'],
            distractorsDe: ['Becher', 'Besuch', 'Bett'],
            shapes: [
                ['rect', { x: 30, y: 8, width: 4, height: 30, rx: 2, fill: '#b45309' }],
                ['rect', { x: 22, y: 36, width: 20, height: 5, rx: 2, fill: '#ef4444' }],
                ['polygon', { points: '22,41 42,41 47,55 17,55', fill: '#facc15' }],
                ['path', { d: 'M25,43 L23,54 M30,43 L30,54 M34,43 L35,54 M39,43 L41,54', stroke: '#ca8a04', 'stroke-width': 2 }]
            ]
        },
        {
            id: 'fenetre',
            tier: 2,
            fr: 'fenêtre',
            de: 'Fenster',
            distractorsFr: ['forêt', 'fantôme', 'fête'],
            distractorsDe: ['Feder', 'Feuer', 'Fahne'],
            shapes: [
                ['rect', { x: 12, y: 12, width: 40, height: 40, rx: 3, fill: '#bae6fd', stroke: '#475569', 'stroke-width': 3.5 }],
                ['line', { x1: 32, y1: 12, x2: 32, y2: 52, stroke: '#475569', 'stroke-width': 3 }],
                ['line', { x1: 12, y1: 32, x2: 52, y2: 32, stroke: '#475569', 'stroke-width': 3 }],
                ['rect', { x: 9, y: 50, width: 46, height: 5, rx: 2, fill: '#64748b' }]
            ]
        },
        {
            id: 'maison',
            tier: 2,
            fr: 'maison',
            de: 'Haus',
            distractorsFr: ['saison', 'poison', 'raison'],
            distractorsDe: ['Maus', 'Hut', 'Hund'],
            shapes: [
                ['rect', { x: 40, y: 12, width: 7, height: 14, fill: '#94a3b8' }],
                ['rect', { x: 14, y: 28, width: 36, height: 26, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 2 }],
                ['polygon', { points: '9,30 32,11 55,30', fill: '#dc2626' }],
                ['rect', { x: 27, y: 38, width: 10, height: 16, rx: 2, fill: '#92400e' }],
                ['rect', { x: 18, y: 34, width: 6, height: 6, rx: 1, fill: '#38bdf8' }],
                ['rect', { x: 40, y: 34, width: 6, height: 6, rx: 1, fill: '#38bdf8' }]
            ]
        },
        {
            id: 'renard',
            tier: 2,
            fr: 'renard',
            de: 'Fuchs',
            distractorsFr: ['regard', 'retard', 'canard'],
            distractorsDe: ['Fisch', 'Frosch', 'Fluss'],
            shapes: [
                ['polygon', { points: '13,30 16,10 29,21', fill: '#ea580c' }],
                ['polygon', { points: '51,30 48,10 35,21', fill: '#ea580c' }],
                ['polygon', { points: '15,17 16,10 21,15', fill: '#1e293b' }],
                ['polygon', { points: '49,17 48,10 43,15', fill: '#1e293b' }],
                ['path', { d: 'M12,33 C12,21 52,21 52,33 C52,44 39,51 32,52 C25,51 12,44 12,33 Z', fill: '#f97316' }],
                ['path', { d: 'M13,35 Q23,36 32,51 Q18,48 13,35 Z', fill: '#fff7ed' }],
                ['path', { d: 'M51,35 Q41,36 32,51 Q46,48 51,35 Z', fill: '#fff7ed' }],
                ['circle', { cx: 23, cy: 32, r: 2.8, fill: '#1e293b' }],
                ['circle', { cx: 41, cy: 32, r: 2.8, fill: '#1e293b' }],
                ['circle', { cx: 24, cy: 31, r: 1, fill: '#ffffff' }],
                ['circle', { cx: 42, cy: 31, r: 1, fill: '#ffffff' }],
                ['circle', { cx: 32, cy: 48, r: 3.5, fill: '#1e293b' }]
            ]
        },
        {
            id: 'couronne',
            tier: 2,
            fr: 'couronne',
            de: 'Krone',
            distractorsFr: ['colonne', 'carotte', 'courgette'],
            distractorsDe: ['Kanne', 'Kerze', 'Kiste'],
            shapes: [
                ['polygon', { points: '12,46 10,20 23,32 32,15 41,32 54,20 52,46', fill: '#facc15', stroke: '#ca8a04', 'stroke-width': 2, 'stroke-linejoin': 'round' }],
                ['rect', { x: 12, y: 42, width: 40, height: 8, rx: 3, fill: '#eab308' }],
                ['circle', { cx: 32, cy: 34, r: 3.5, fill: '#ef4444' }],
                ['circle', { cx: 20, cy: 38, r: 2.8, fill: '#3b82f6' }],
                ['circle', { cx: 44, cy: 38, r: 2.8, fill: '#22c55e' }]
            ]
        },
        {
            id: 'fantome',
            tier: 2,
            fr: 'fantôme',
            de: 'Gespenst',
            distractorsFr: ['château', 'royaume', 'fauteuil'],
            distractorsDe: ['Geschenk', 'Garten', 'Gewitter'],
            shapes: [
                ['path', { d: 'M16,50 L16,28 A16,16 0 0,1 48,28 L48,50 L41,45 L35,51 L29,45 L23,51 Z', fill: '#f8fafc', stroke: '#94a3b8', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }],
                ['circle', { cx: 26, cy: 27, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 38, cy: 27, r: 3, fill: '#1e293b' }],
                ['ellipse', { cx: 32, cy: 35, rx: 3.5, ry: 4.5, fill: '#1e293b' }]
            ]
        },
        {
            id: 'tambour',
            tier: 2,
            fr: 'tambour',
            de: 'Trommel',
            distractorsFr: ['tablier', 'toujours', 'tapis'],
            distractorsDe: ['Trompete', 'Treppe', 'Traktor'],
            shapes: [
                ['rect', { x: 12, y: 24, width: 40, height: 24, rx: 4, fill: '#ef4444' }],
                ['polygon', { points: '14,24 22,48 32,24 42,48 50,24', fill: 'none', stroke: '#facc15', 'stroke-width': 2.5 }],
                ['ellipse', { cx: 32, cy: 24, rx: 20, ry: 6, fill: '#fef3c7', stroke: '#64748b', 'stroke-width': 2 }],
                ['line', { x1: 14, y1: 12, x2: 29, y2: 23, stroke: '#78350f', 'stroke-width': 3, 'stroke-linecap': 'round' }],
                ['line', { x1: 50, y1: 12, x2: 35, y2: 23, stroke: '#78350f', 'stroke-width': 3, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'guitare',
            tier: 2,
            fr: 'guitare',
            de: 'Gitarre',
            distractorsFr: ['garage', 'gâteau', 'girafe'],
            distractorsDe: ['Geige', 'Gabel', 'Garten'],
            shapes: [
                ['g', { transform: 'rotate(-36 32 32)' }, [
                    ['path', { d: 'M27,5 L37,5 L35,11 L29,11 Z', fill: '#451a03' }],
                    ['rect', { x: 29.5, y: 11, width: 5, height: 18, fill: '#78350f' }],
                    ['path', { d: 'M23,28 C18,28 19,37 22,38 C17,41 18,54 32,54 C46,54 47,41 42,38 C45,37 46,28 41,28 Z', fill: '#f97316', stroke: '#c2410c', 'stroke-width': 1.8 }],
                    ['circle', { cx: 32, cy: 36, r: 4.5, fill: '#451a03', stroke: '#fef3c7', 'stroke-width': 1.5 }],
                    ['rect', { x: 27, y: 46, width: 10, height: 3, rx: 1, fill: '#1e293b' }],
                    ['line', { x1: 31, y1: 11, x2: 31, y2: 46, stroke: '#fed7aa', 'stroke-width': 1 }],
                    ['line', { x1: 33, y1: 11, x2: 33, y2: 46, stroke: '#fed7aa', 'stroke-width': 1 }]
                ]]
            ]
        },
        {
            id: 'parapluie',
            tier: 2,
            fr: 'parapluie',
            de: 'Regenschirm',
            distractorsFr: ['parasol', 'parfum', 'paradis'],
            distractorsDe: ['Regenbogen', 'Rucksack', 'Reisepass'],
            shapes: [
                ['path', { d: 'M10,32 A22,20 0 0,1 54,32 Q46,28 39,32 Q32,28 25,32 Q18,28 10,32 Z', fill: '#6366f1' }],
                ['path', { d: 'M32,12 L32,48 C32,54 24,54 24,48', fill: 'none', stroke: '#78350f', 'stroke-width': 3.5, 'stroke-linecap': 'round' }],
                ['rect', { x: 30.5, y: 8, width: 3, height: 5, rx: 1.5, fill: '#4f46e5' }]
            ]
        },
        {
            id: 'lunettes',
            tier: 2,
            fr: 'lunettes',
            de: 'Brille',
            distractorsFr: ['allumettes', 'baguettes', 'baskets'],
            distractorsDe: ['Brezel', 'Brief', 'Brücke'],
            shapes: [
                ['rect', { x: 7, y: 29, width: 5, height: 5, rx: 2, fill: '#1e293b' }],
                ['rect', { x: 52, y: 29, width: 5, height: 5, rx: 2, fill: '#1e293b' }],
                ['circle', { cx: 20, cy: 33, r: 10.5, fill: '#bae6fd', stroke: '#1e293b', 'stroke-width': 3.5 }],
                ['circle', { cx: 44, cy: 33, r: 10.5, fill: '#bae6fd', stroke: '#1e293b', 'stroke-width': 3.5 }],
                ['path', { d: 'M30,31 Q32,28 34,31', fill: 'none', stroke: '#1e293b', 'stroke-width': 3.2, 'stroke-linecap': 'round' }],
                ['path', { d: 'M15,28 L19,32 M39,28 L43,32', stroke: '#ffffff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'horloge',
            tier: 2,
            fr: 'horloge',
            de: 'Uhr',
            distractorsFr: ['orange', 'histoire', 'armoire'],
            distractorsDe: ['Eule', 'Ufer', 'Urlaub'],
            shapes: [
                ['rect', { x: 21, y: 8, width: 22, height: 48, rx: 4, fill: '#92400e' }],
                ['circle', { cx: 32, cy: 22, r: 9, fill: '#ffffff', stroke: '#d97706', 'stroke-width': 2 }],
                ['path', { d: 'M32,22 L32,16 M32,22 L36,24', stroke: '#1e293b', 'stroke-width': 2, 'stroke-linecap': 'round' }],
                ['rect', { x: 26, y: 34, width: 12, height: 16, rx: 2, fill: '#451a03' }],
                ['line', { x1: 32, y1: 34, x2: 32, y2: 45, stroke: '#facc15', 'stroke-width': 2 }],
                ['circle', { cx: 32, cy: 46, r: 3, fill: '#facc15' }]
            ]
        },
        {
            id: 'mouton',
            tier: 2,
            fr: 'mouton',
            de: 'Schaf',
            distractorsFr: ['bouton', 'melon', 'maison'],
            distractorsDe: ['Schiff', 'Schuh', 'Schnee'],
            shapes: [
                ['rect', { x: 20, y: 42, width: 4.5, height: 12, rx: 2, fill: '#451a03' }],
                ['rect', { x: 27, y: 44, width: 4.5, height: 11, rx: 2, fill: '#78350f' }],
                ['rect', { x: 35, y: 44, width: 4.5, height: 11, rx: 2, fill: '#78350f' }],
                ['rect', { x: 41, y: 42, width: 4.5, height: 12, rx: 2, fill: '#451a03' }],
                ['circle', { cx: 22, cy: 23, r: 10, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 34, cy: 20, r: 10.5, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 44, cy: 26, r: 9.5, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 19, cy: 35, r: 9.5, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 44, cy: 36, r: 9, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 32, cy: 39, r: 10, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.8 }],
                ['circle', { cx: 32, cy: 30, r: 13, fill: '#fffbeb' }],
                ['ellipse', { cx: 18, cy: 27, rx: 5, ry: 3.5, fill: '#451a03', transform: 'rotate(-20 18 27)' }],
                ['ellipse', { cx: 34, cy: 27, rx: 5, ry: 3.5, fill: '#451a03', transform: 'rotate(20 34 27)' }],
                ['ellipse', { cx: 26, cy: 31, rx: 8.5, ry: 9, fill: '#451a03' }],
                ['circle', { cx: 26, cy: 23, r: 4.5, fill: '#fffbeb' }],
                ['circle', { cx: 23, cy: 30, r: 1.8, fill: '#ffffff' }],
                ['circle', { cx: 29, cy: 30, r: 1.8, fill: '#ffffff' }],
                ['ellipse', { cx: 26, cy: 34.5, rx: 2, ry: 1.4, fill: '#f9a8d4' }]
            ]
        },

        // ============================================================
        // PALIER 3 (26 objets) — Graphies complexes & mots longs (4H-6H)
        // ============================================================
        {
            id: 'feuille',
            tier: 3,
            fr: 'feuille',
            de: 'Blatt',
            distractorsFr: ['fouille', 'grenouille', 'fenêtre'],
            distractorsDe: ['Blume', 'Brett', 'Bett'],
            shapes: [
                ['path', { d: 'M14,50 C14,22 36,12 52,12 C52,32 42,50 14,50 Z', fill: '#22c55e', stroke: '#15803d', 'stroke-width': 2 }],
                ['path', { d: 'M10,54 L46,18 M25,39 L26,28 M34,30 L43,31', fill: 'none', stroke: '#15803d', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'abeille',
            tier: 3,
            fr: 'abeille',
            de: 'Biene',
            distractorsFr: ['oreille', 'bouteille', 'soleil'],
            distractorsDe: ['Birne', 'Blume', 'Brille'],
            shapes: [
                ['defs', {}, [
                    ['clipPath', { id: 'ct-clip-abeille-{uid}' }, [
                        ['ellipse', { cx: 33, cy: 37, rx: 16, ry: 12 }]
                    ]]
                ]],
                ['path', { d: 'M29,12 Q24,14 23,19 M35,12 Q39,14 37,19', fill: 'none', stroke: '#1e293b', 'stroke-width': 2, 'stroke-linecap': 'round' }],
                ['ellipse', { cx: 27, cy: 22, rx: 6.5, ry: 10, fill: '#bae6fd', stroke: '#38bdf8', 'stroke-width': 1.4, opacity: '0.9', transform: 'rotate(-22 27 22)' }],
                ['ellipse', { cx: 39, cy: 22, rx: 6.5, ry: 10, fill: '#bae6fd', stroke: '#38bdf8', 'stroke-width': 1.4, opacity: '0.9', transform: 'rotate(22 39 22)' }],
                ['polygon', { points: '48,35 55,37 48,39', fill: '#1e293b' }],
                ['ellipse', { cx: 33, cy: 37, rx: 16, ry: 12, fill: '#facc15' }],
                ['g', { 'clip-path': 'url(#ct-clip-abeille-{uid})' }, [
                    ['rect', { x: 26, y: 23, width: 4.5, height: 28, fill: '#1e293b' }],
                    ['rect', { x: 35, y: 23, width: 4.5, height: 28, fill: '#1e293b' }],
                    ['rect', { x: 43, y: 23, width: 4.5, height: 28, fill: '#1e293b' }]
                ]],
                ['ellipse', { cx: 33, cy: 37, rx: 16, ry: 12, fill: 'none', stroke: '#ca8a04', 'stroke-width': 1.6 }],
                ['circle', { cx: 22, cy: 34, r: 2.3, fill: '#1e293b' }],
                ['circle', { cx: 22.8, cy: 33.3, r: 0.9, fill: '#ffffff' }]
            ]
        },
        {
            id: 'grenouille',
            tier: 3,
            fr: 'grenouille',
            de: 'Frosch',
            distractorsFr: ['citrouille', 'feuille', 'nouille'],
            distractorsDe: ['Fisch', 'Fuchs', 'Flasche'],
            shapes: [
                ['circle', { cx: 21, cy: 21, r: 7, fill: '#22c55e' }],
                ['circle', { cx: 43, cy: 21, r: 7, fill: '#22c55e' }],
                ['ellipse', { cx: 32, cy: 37, rx: 20, ry: 14, fill: '#4ade80' }],
                ['ellipse', { cx: 32, cy: 42, rx: 14, ry: 8, fill: '#bbf7d0' }],
                ['circle', { cx: 21, cy: 20, r: 3.5, fill: '#ffffff' }],
                ['circle', { cx: 43, cy: 20, r: 3.5, fill: '#ffffff' }],
                ['circle', { cx: 21, cy: 20, r: 1.8, fill: '#1e293b' }],
                ['circle', { cx: 43, cy: 20, r: 1.8, fill: '#1e293b' }],
                ['path', { d: 'M22,36 Q32,43 42,36', fill: 'none', stroke: '#15803d', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'citrouille',
            tier: 3,
            fr: 'citrouille',
            de: 'Kürbis',
            distractorsFr: ['grenouille', 'patrouille', 'brouette'],
            distractorsDe: ['Koffer', 'Kuchen', 'Krone'],
            shapes: [
                ['path', { d: 'M29,18 C29,11 33,9 36,11 L35,19 Z', fill: '#15803d' }],
                ['path', { d: 'M34,14 Q41,9 44,15', fill: 'none', stroke: '#22c55e', 'stroke-width': 2.5, 'stroke-linecap': 'round' }],
                ['ellipse', { cx: 20, cy: 36, rx: 10, ry: 16, fill: '#ea580c', stroke: '#c2410c', 'stroke-width': 1.5 }],
                ['ellipse', { cx: 44, cy: 36, rx: 10, ry: 16, fill: '#ea580c', stroke: '#c2410c', 'stroke-width': 1.5 }],
                ['ellipse', { cx: 32, cy: 36, rx: 11.5, ry: 17, fill: '#f97316', stroke: '#c2410c', 'stroke-width': 1.6 }],
                ['path', { d: 'M32,19 L32,53', stroke: '#c2410c', 'stroke-width': 1.4, opacity: '0.55' }]
            ]
        },
        {
            id: 'champignon',
            tier: 3,
            fr: 'champignon',
            de: 'Pilz',
            distractorsFr: ['compagnon', 'chignon', 'camion'],
            distractorsDe: ['Pinsel', 'Pizza', 'Pinguin'],
            shapes: [
                ['rect', { x: 25, y: 32, width: 14, height: 22, rx: 5, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 1.5 }],
                ['path', { d: 'M10,34 C10,16 54,16 54,34 Z', fill: '#ef4444' }],
                ['circle', { cx: 23, cy: 25, r: 3.5, fill: '#ffffff' }],
                ['circle', { cx: 35, cy: 20, r: 3, fill: '#ffffff' }],
                ['circle', { cx: 43, cy: 27, r: 2.8, fill: '#ffffff' }]
            ]
        },
        {
            id: 'elephant',
            tier: 3,
            fr: 'éléphant',
            de: 'Elefant',
            distractorsFr: ['enfant', 'téléphone', 'élément'],
            distractorsDe: ['Ente', 'Eule', 'Erdbeere'],
            shapes: [
                ['ellipse', { cx: 14, cy: 30, rx: 10, ry: 14, fill: '#64748b' }],
                ['ellipse', { cx: 50, cy: 30, rx: 10, ry: 14, fill: '#64748b' }],
                ['ellipse', { cx: 14, cy: 31, rx: 5.5, ry: 9, fill: '#f9a8d4' }],
                ['ellipse', { cx: 50, cy: 31, rx: 5.5, ry: 9, fill: '#f9a8d4' }],
                ['circle', { cx: 32, cy: 29, r: 16, fill: '#94a3b8' }],
                ['path', { d: 'M20,38 Q21,45 25,44', fill: '#fef9c3', stroke: '#eab308', 'stroke-width': 1.5, 'stroke-linecap': 'round' }],
                ['path', { d: 'M44,38 Q43,45 39,44', fill: '#fef9c3', stroke: '#eab308', 'stroke-width': 1.5, 'stroke-linecap': 'round' }],
                ['path', { d: 'M28,33 C28,45 29,54 36,54 C41,54 42,48 38,47 C35,46 35,49 34,33 Z', fill: '#64748b' }],
                ['circle', { cx: 22, cy: 34, r: 2.8, fill: '#fbcfe8', opacity: '0.75' }],
                ['circle', { cx: 42, cy: 34, r: 2.8, fill: '#fbcfe8', opacity: '0.75' }],
                ['circle', { cx: 25, cy: 27, r: 2.7, fill: '#1e293b' }],
                ['circle', { cx: 39, cy: 27, r: 2.7, fill: '#1e293b' }],
                ['circle', { cx: 25.8, cy: 26.2, r: 1, fill: '#ffffff' }],
                ['circle', { cx: 39.8, cy: 26.2, r: 1, fill: '#ffffff' }]
            ]
        },
        {
            id: 'manchot',
            tier: 3,
            fr: 'manchot',
            de: 'Pinguin',
            distractorsFr: ['manteau', 'marteau', 'chariot'],
            distractorsDe: ['Papagei', 'Pinsel', 'Puppe'],
            shapes: [
                ['ellipse', { cx: 16, cy: 36, rx: 4.5, ry: 11, fill: '#1e293b', transform: 'rotate(24 16 36)' }],
                ['ellipse', { cx: 48, cy: 36, rx: 4.5, ry: 11, fill: '#1e293b', transform: 'rotate(-24 48 36)' }],
                ['ellipse', { cx: 32, cy: 33, rx: 14.5, ry: 20, fill: '#1e293b' }],
                ['ellipse', { cx: 32, cy: 37, rx: 9.5, ry: 13.5, fill: '#f8fafc' }],
                ['circle', { cx: 24, cy: 25, r: 2.5, fill: '#fbcfe8', opacity: '0.7' }],
                ['circle', { cx: 40, cy: 25, r: 2.5, fill: '#fbcfe8', opacity: '0.7' }],
                ['circle', { cx: 27, cy: 21, r: 2.4, fill: '#ffffff' }],
                ['circle', { cx: 37, cy: 21, r: 2.4, fill: '#ffffff' }],
                ['circle', { cx: 27, cy: 21, r: 1.2, fill: '#0f172a' }],
                ['circle', { cx: 37, cy: 21, r: 1.2, fill: '#0f172a' }],
                ['polygon', { points: '28,24 36,24 32,30', fill: '#f97316' }],
                ['rect', { x: 21, y: 51, width: 9, height: 4.5, rx: 2, fill: '#f97316' }],
                ['rect', { x: 34, y: 51, width: 9, height: 4.5, rx: 2, fill: '#f97316' }]
            ]
        },
        {
            id: 'papillon',
            tier: 3,
            fr: 'papillon',
            de: 'Schmetterling',
            distractorsFr: ['pavillon', 'tourbillon', 'grillon'],
            distractorsDe: ['Schokolade', 'Schlüssel', 'Schnecke'],
            shapes: [
                ['path', { d: 'M30,22 Q24,11 19,14 M34,22 Q40,11 45,14', fill: 'none', stroke: '#1e293b', 'stroke-width': 2, 'stroke-linecap': 'round' }],
                ['path', { d: 'M31,29 C16,12 7,17 11,30 C13,35 22,36 31,34 Z', fill: '#f97316', stroke: '#c2410c', 'stroke-width': 1.5 }],
                ['path', { d: 'M33,29 C48,12 57,17 53,30 C51,35 42,36 33,34 Z', fill: '#f97316', stroke: '#c2410c', 'stroke-width': 1.5 }],
                ['path', { d: 'M31,35 C18,36 12,48 21,51 C26,52 30,45 31,38 Z', fill: '#a855f7', stroke: '#7e22ce', 'stroke-width': 1.5 }],
                ['path', { d: 'M33,35 C46,36 52,48 43,51 C38,52 34,45 33,38 Z', fill: '#a855f7', stroke: '#7e22ce', 'stroke-width': 1.5 }],
                ['circle', { cx: 18, cy: 25, r: 3, fill: '#fde047' }],
                ['circle', { cx: 46, cy: 25, r: 3, fill: '#fde047' }],
                ['rect', { x: 29.5, y: 20, width: 5, height: 24, rx: 2.5, fill: '#1e293b' }]
            ]
        },
        {
            id: 'escargot',
            tier: 3,
            fr: 'escargot',
            de: 'Schnecke',
            distractorsFr: ['escalier', 'escarpin', 'estomac'],
            distractorsDe: ['Schlange', 'Schere', 'Schule'],
            shapes: [
                ['line', { x1: 47, y1: 31, x2: 45, y2: 20, stroke: '#65a30d', 'stroke-width': 2.5, 'stroke-linecap': 'round' }],
                ['line', { x1: 52, y1: 31, x2: 53, y2: 20, stroke: '#65a30d', 'stroke-width': 2.5, 'stroke-linecap': 'round' }],
                ['circle', { cx: 45, cy: 20, r: 2.5, fill: '#1e293b' }],
                ['circle', { cx: 53, cy: 20, r: 2.5, fill: '#1e293b' }],
                ['path', { d: 'M10,46 Q10,40 24,41 L42,41 C45,35 46,30 50,30 C55,30 56,37 54,43 C52,48 45,49 38,49 L14,49 Q9,49 10,46 Z', fill: '#84cc16', stroke: '#4d7c0f', 'stroke-width': 1.6 }],
                ['circle', { cx: 26, cy: 31, r: 14.5, fill: '#f59e0b', stroke: '#b45309', 'stroke-width': 2 }],
                ['path', { d: 'M26,31 m-6,0 a6,6 0 1,0 12,0 a4.5,4.5 0 1,0 -9,0 a2.5,2.5 0 1,0 5,0', fill: 'none', stroke: '#92400e', 'stroke-width': 2.4, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'diamant',
            tier: 3,
            fr: 'diamant',
            de: 'Diamant',
            distractorsFr: ['aimant', 'charmant', 'géant'],
            distractorsDe: ['Drache', 'Domino', 'Delfin'],
            shapes: [
                ['polygon', { points: '18,16 46,16 55,28 32,53 9,28', fill: '#38bdf8', stroke: '#0284c7', 'stroke-width': 2 }],
                ['polygon', { points: '18,16 46,16 39,28 25,28', fill: '#bae6fd' }],
                ['polygon', { points: '25,28 39,28 32,53', fill: '#0ea5e9' }],
                ['line', { x1: 9, y1: 28, x2: 55, y2: 28, stroke: '#e0f2fe', 'stroke-width': 2 }]
            ]
        },
        {
            id: 'mixeur',
            tier: 3,
            fr: 'mixeur',
            de: 'Mixer',
            distractorsFr: ['miroir', 'mineur', 'moteur'],
            distractorsDe: ['Monitor', 'Messer', 'Mantel'],
            shapes: [
                ['rect', { x: 20, y: 38, width: 24, height: 16, rx: 4, fill: '#ef4444' }],
                ['polygon', { points: '21,14 43,14 39,38 25,38', fill: '#e0f2fe', stroke: '#64748b', 'stroke-width': 2 }],
                ['polygon', { points: '23,23 41,23 39,37 25,37', fill: '#fdba74' }],
                ['rect', { x: 25, y: 10, width: 14, height: 4, rx: 2, fill: '#334155' }],
                ['circle', { cx: 32, cy: 46, r: 3.5, fill: '#f8fafc' }]
            ]
        },
        {
            id: 'chouette',
            tier: 3,
            fr: 'chouette',
            de: 'Eule',
            distractorsFr: ['mouette', 'alouette', 'cacahuète'],
            distractorsDe: ['Ente', 'Esel', 'Erde'],
            shapes: [
                ['ellipse', { cx: 32, cy: 34, rx: 17, ry: 18, fill: '#92400e' }],
                ['polygon', { points: '16,22 14,12 24,18', fill: '#78350f' }],
                ['polygon', { points: '48,22 50,12 40,18', fill: '#78350f' }],
                ['ellipse', { cx: 32, cy: 40, rx: 10, ry: 10, fill: '#fef3c7' }],
                ['circle', { cx: 24, cy: 26, r: 6.5, fill: '#ffffff', stroke: '#78350f', 'stroke-width': 1.5 }],
                ['circle', { cx: 40, cy: 26, r: 6.5, fill: '#ffffff', stroke: '#78350f', 'stroke-width': 1.5 }],
                ['circle', { cx: 24, cy: 26, r: 3, fill: '#1e293b' }],
                ['circle', { cx: 40, cy: 26, r: 3, fill: '#1e293b' }],
                ['polygon', { points: '29,30 35,30 32,35', fill: '#f59e0b' }],
                ['path', { d: 'M24,51 L24,55 M27,51 L27,55 M37,51 L37,55 M40,51 L40,55', stroke: '#f59e0b', 'stroke-width': 2.2, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'regle',
            tier: 3,
            fr: 'règle',
            de: 'Lineal',
            distractorsFr: ['seigle', 'aigle', 'crème'],
            distractorsDe: ['Laterne', 'Leiter', 'Lampe'],
            shapes: [
                ['g', { transform: 'rotate(-35 32 32)' }, [
                    ['rect', { x: 8, y: 24, width: 48, height: 16, rx: 2, fill: '#fbbf24', stroke: '#d97706', 'stroke-width': 2 }],
                    ['path', { d: 'M15,24 L15,31 M21,24 L21,29 M27,24 L27,31 M33,24 L33,29 M39,24 L39,31 M45,24 L45,29 M51,24 L51,31', stroke: '#78350f', 'stroke-width': 2 }]
                ]]
            ]
        },
        {
            id: 'television',
            tier: 3,
            fr: 'télévision',
            de: 'Fernseher',
            distractorsFr: ['téléphone', 'télescope', 'division'],
            distractorsDe: ['Fenster', 'Feder', 'Flugzeug'],
            shapes: [
                ['path', { d: 'M24,10 L32,18 L40,10', fill: 'none', stroke: '#475569', 'stroke-width': 3, 'stroke-linecap': 'round' }],
                ['rect', { x: 10, y: 18, width: 44, height: 30, rx: 4, fill: '#334155' }],
                ['rect', { x: 14, y: 22, width: 36, height: 22, rx: 2, fill: '#38bdf8' }],
                ['rect', { x: 28, y: 48, width: 8, height: 5, fill: '#1e293b' }],
                ['rect', { x: 20, y: 52, width: 24, height: 3.5, rx: 1.5, fill: '#475569' }]
            ]
        },
        {
            id: 'helicoptere',
            tier: 3,
            fr: 'hélicoptère',
            de: 'Helikopter',
            distractorsFr: ['thermomètre', 'kilomètre', 'caractère'],
            distractorsDe: ['Hamster', 'Hammer', 'Hubschrauber'],
            shapes: [
                ['rect', { x: 8, y: 14, width: 42, height: 3.5, rx: 1.5, fill: '#475569' }],
                ['rect', { x: 27, y: 17, width: 4, height: 7, fill: '#64748b' }],
                ['path', { d: 'M38,31 L55,28 L55,34 L38,37 Z', fill: '#dc2626' }],
                ['polygon', { points: '52,20 57,20 55,31 51,31', fill: '#ef4444' }],
                ['circle', { cx: 56, cy: 26, r: 4, fill: 'none', stroke: '#475569', 'stroke-width': 2 }],
                ['ellipse', { cx: 26, cy: 33, rx: 15, ry: 10.5, fill: '#ef4444' }],
                ['path', { d: 'M19,25 A9,8 0 0,0 19,38 L28,38 L28,25 Z', fill: '#bae6fd' }],
                ['path', { d: 'M15,47 L38,47 M20,43 L20,47 M32,43 L32,47', stroke: '#334155', 'stroke-width': 2.5, 'stroke-linecap': 'round' }]
            ]
        },
        {
            id: 'sous-marin',
            tier: 3,
            fr: 'sous-marin',
            de: 'U-Boot',
            distractorsFr: ['romarin', 'tamarin', 'mandarin'],
            distractorsDe: ['Uhr', 'Unfall', 'Urlaub'],
            shapes: [
                ['path', { d: 'M32,18 L32,12 L37,12', fill: 'none', stroke: '#ca8a04', 'stroke-width': 3.5, 'stroke-linecap': 'round' }],
                ['rect', { x: 23, y: 18, width: 16, height: 10, rx: 3, fill: '#eab308' }],
                ['ellipse', { cx: 31, cy: 36, rx: 21, ry: 11, fill: '#facc15', stroke: '#ca8a04', 'stroke-width': 2 }],
                ['circle', { cx: 22, cy: 36, r: 3.5, fill: '#bae6fd', stroke: '#ca8a04', 'stroke-width': 1.5 }],
                ['circle', { cx: 32, cy: 36, r: 3.5, fill: '#bae6fd', stroke: '#ca8a04', 'stroke-width': 1.5 }],
                ['circle', { cx: 42, cy: 36, r: 3.5, fill: '#bae6fd', stroke: '#ca8a04', 'stroke-width': 1.5 }],
                ['rect', { x: 52, y: 30, width: 4, height: 12, rx: 1.5, fill: '#b45309' }]
            ]
        },
        {
            id: 'telescope',
            tier: 3,
            fr: 'télescope',
            de: 'Teleskop',
            distractorsFr: ['périscope', 'microscope', 'horoscope'],
            distractorsDe: ['Telefon', 'Teppich', 'Teller'],
            shapes: [
                ['path', { d: 'M32,33 L20,54 M32,33 L44,54 M32,33 L32,54', stroke: '#475569', 'stroke-width': 3, 'stroke-linecap': 'round' }],
                ['g', { transform: 'rotate(-25 32 26)' }, [
                    ['rect', { x: 14, y: 20, width: 34, height: 10, rx: 2, fill: '#3b82f6' }],
                    ['rect', { x: 46, y: 18, width: 7, height: 14, rx: 2, fill: '#1d4ed8' }],
                    ['rect', { x: 9, y: 22, width: 6, height: 6, rx: 1, fill: '#1e293b' }]
                ]]
            ]
        },
        {
            id: 'reveil',
            tier: 3,
            fr: 'réveil',
            de: 'Wecker',
            distractorsFr: ['soleil', 'sommeil', 'conseil'],
            distractorsDe: ['Wolke', 'Welle', 'Würfel'],
            shapes: [
                ['line', { x1: 21, y1: 47, x2: 17, y2: 53, stroke: '#475569', 'stroke-width': 3.5, 'stroke-linecap': 'round' }],
                ['line', { x1: 43, y1: 47, x2: 47, y2: 53, stroke: '#475569', 'stroke-width': 3.5, 'stroke-linecap': 'round' }],
                ['circle', { cx: 18, cy: 17, r: 7, fill: '#ef4444', stroke: '#b91c1c', 'stroke-width': 1.5 }],
                ['circle', { cx: 46, cy: 17, r: 7, fill: '#ef4444', stroke: '#b91c1c', 'stroke-width': 1.5 }],
                ['rect', { x: 30, y: 11, width: 4, height: 7, rx: 1.5, fill: '#64748b' }],
                ['circle', { cx: 32, cy: 34, r: 17, fill: '#ef4444', stroke: '#b91c1c', 'stroke-width': 2 }],
                ['circle', { cx: 32, cy: 34, r: 12.5, fill: '#ffffff' }],
                ['path', { d: 'M32,34 L32,25 M32,34 L39,37', stroke: '#1e293b', 'stroke-width': 2.5, 'stroke-linecap': 'round' }],
                ['circle', { cx: 32, cy: 34, r: 2, fill: '#ef4444' }]
            ]
        },
        {
            id: 'peinture',
            tier: 3,
            fr: 'peinture',
            de: 'Farbpalette',
            distractorsFr: ['voiture', 'ceinture', 'aventure'],
            distractorsDe: ['Fahrrad', 'Feder', 'Flasche'],
            shapes: [
                ['path', { d: 'M32,12 C18,12 10,22 10,34 C10,46 20,52 30,52 C35,52 38,48 36,44 C35,41 38,38 42,39 C49,40 54,35 54,28 C54,18 44,12 32,12 Z', fill: '#fde68a', stroke: '#d97706', 'stroke-width': 2 }],
                ['circle', { cx: 22, cy: 24, r: 4, fill: '#ef4444' }],
                ['circle', { cx: 34, cy: 20, r: 4, fill: '#3b82f6' }],
                ['circle', { cx: 44, cy: 27, r: 4, fill: '#22c55e' }],
                ['circle', { cx: 20, cy: 36, r: 4, fill: '#a855f7' }]
            ]
        },
        {
            id: 'ciseaux',
            tier: 3,
            fr: 'ciseaux',
            de: 'Schere',
            distractorsFr: ['oiseaux', 'rideaux', 'cadeaux'],
            distractorsDe: ['Schaf', 'Schule', 'Schnee'],
            shapes: [
                ['line', { x1: 23, y1: 39, x2: 43, y2: 12, stroke: '#94a3b8', 'stroke-width': 4.5, 'stroke-linecap': 'round' }],
                ['line', { x1: 41, y1: 39, x2: 21, y2: 12, stroke: '#cbd5e1', 'stroke-width': 4.5, 'stroke-linecap': 'round' }],
                ['circle', { cx: 21, cy: 45, r: 8, fill: 'none', stroke: '#ef4444', 'stroke-width': 4 }],
                ['circle', { cx: 43, cy: 45, r: 8, fill: 'none', stroke: '#ef4444', 'stroke-width': 4 }],
                ['circle', { cx: 32, cy: 26, r: 2.2, fill: '#334155' }]
            ]
        },
        {
            id: 'crayon',
            tier: 3,
            fr: 'crayon',
            de: 'Bleistift',
            distractorsFr: ['rayon', 'camion', 'ballon'],
            distractorsDe: ['Brief', 'Brille', 'Blume'],
            shapes: [
                ['g', { transform: 'rotate(-40 32 32)' }, [
                    ['rect', { x: 26, y: 10, width: 12, height: 8, rx: 2, fill: '#f472b6' }],
                    ['rect', { x: 26, y: 18, width: 12, height: 26, fill: '#facc15' }],
                    ['polygon', { points: '26,44 38,44 32,55', fill: '#fed7aa' }],
                    ['polygon', { points: '30,51 34,51 32,55', fill: '#1e293b' }]
                ]]
            ]
        },
        {
            id: 'bouteille',
            tier: 3,
            fr: 'bouteille',
            de: 'Flasche',
            distractorsFr: ['abeille', 'corbeille', 'oreille'],
            distractorsDe: ['Flamme', 'Fledermaus', 'Flugzeug'],
            shapes: [
                ['rect', { x: 27, y: 8, width: 10, height: 5, rx: 1.5, fill: '#d97706' }],
                ['path', { d: 'M27,13 L37,13 L38,22 L43,29 L43,51 C43,53.5 41,55 39,55 L25,55 C23,55 21,53.5 21,51 L21,29 L26,22 Z', fill: '#16a34a' }],
                ['rect', { x: 23, y: 34, width: 18, height: 12, rx: 2, fill: '#fef3c7' }]
            ]
        },
        {
            id: 'chemise',
            tier: 3,
            fr: 'chemise',
            de: 'Hemd',
            distractorsFr: ['cerise', 'valise', 'remise'],
            distractorsDe: ['Hut', 'Hose', 'Handschuh'],
            shapes: [
                ['polygon', { points: '22,14 42,14 54,23 48,34 43,31 43,52 21,52 21,31 16,34 10,23', fill: '#bae6fd', stroke: '#0284c7', 'stroke-width': 2, 'stroke-linejoin': 'round' }],
                ['polygon', { points: '23,14 32,22 41,14', fill: '#38bdf8' }],
                ['line', { x1: 32, y1: 22, x2: 32, y2: 52, stroke: '#0284c7', 'stroke-width': 1.8 }],
                ['circle', { cx: 32, cy: 28, r: 1.4, fill: '#ffffff' }],
                ['circle', { cx: 32, cy: 36, r: 1.4, fill: '#ffffff' }],
                ['circle', { cx: 32, cy: 44, r: 1.4, fill: '#ffffff' }],
                ['rect', { x: 35, y: 29, width: 5.5, height: 6.5, rx: 1, fill: '#7dd3fc' }]
            ]
        },
        {
            id: 'medaille',
            tier: 3,
            fr: 'médaille',
            de: 'Medaille',
            distractorsFr: ['muraille', 'bataille', 'paille'],
            distractorsDe: ['Melone', 'Muschel', 'Matratze'],
            shapes: [
                ['polygon', { points: '17,9 29,9 34,26 24,26', fill: '#2563eb' }],
                ['polygon', { points: '47,9 35,9 30,26 40,26', fill: '#ef4444' }],
                ['circle', { cx: 32, cy: 38, r: 16, fill: '#facc15', stroke: '#ca8a04', 'stroke-width': 2.2 }],
                ['circle', { cx: 32, cy: 38, r: 12, fill: '#fde047', stroke: '#eab308', 'stroke-width': 1.5 }],
                ['polygon', { points: '32,29 34.5,35 41,35 35.8,39 37.8,45 32,41.3 26.2,45 28.2,39 23,35 29.5,35', fill: '#f59e0b' }]
            ]
        },
        {
            id: 'avocat',
            tier: 3,
            fr: 'avocat',
            de: 'Avocado',
            distractorsFr: ['ananas', 'abricot', 'chocolat'],
            distractorsDe: ['Ananas', 'Apfel', 'Aprikose'],
            shapes: [
                ['path', { d: 'M32,11 C22,11 16,28 16,39 C16,49 23,55 32,55 C41,55 48,49 48,39 C48,28 42,11 32,11 Z', fill: '#15803d' }],
                ['path', { d: 'M32,15 C24,15 20,29 20,39 C20,46 25,51 32,51 C39,51 44,46 44,39 C44,29 40,15 32,15 Z', fill: '#bef264' }],
                ['circle', { cx: 32, cy: 39, r: 7.5, fill: '#78350f' }]
            ]
        },
        {
            id: 'lapin',
            tier: 3,
            fr: 'lapin',
            de: 'Hase',
            distractorsFr: ['sapin', 'lutin', 'matin'],
            distractorsDe: ['Haus', 'Hund', 'Hut'],
            shapes: [
                ['ellipse', { cx: 24, cy: 19, rx: 5, ry: 13, fill: '#f1f5f9', stroke: '#64748b', 'stroke-width': 1.8 }],
                ['ellipse', { cx: 40, cy: 19, rx: 5, ry: 13, fill: '#f1f5f9', stroke: '#64748b', 'stroke-width': 1.8 }],
                ['ellipse', { cx: 24, cy: 19, rx: 2.5, ry: 8, fill: '#f9a8d4' }],
                ['ellipse', { cx: 40, cy: 19, rx: 2.5, ry: 8, fill: '#f9a8d4' }],
                ['circle', { cx: 32, cy: 39, r: 16, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1.8 }],
                ['circle', { cx: 21, cy: 42, r: 3, fill: '#fbcfe8' }],
                ['circle', { cx: 43, cy: 42, r: 3, fill: '#fbcfe8' }],
                ['circle', { cx: 26, cy: 36, r: 2.6, fill: '#1e293b' }],
                ['circle', { cx: 38, cy: 36, r: 2.6, fill: '#1e293b' }],
                ['circle', { cx: 26.8, cy: 35.2, r: 1, fill: '#ffffff' }],
                ['circle', { cx: 38.8, cy: 35.2, r: 1, fill: '#ffffff' }],
                ['polygon', { points: '30,41 34,41 32,44', fill: '#f472b6' }],
                ['path', { d: 'M29,46 Q32,48.5 35,46', fill: 'none', stroke: '#64748b', 'stroke-width': 1.6, 'stroke-linecap': 'round' }]
            ]
        }
    ];

    root.CHERCHE_TROUVE_ITEMS = ITEMS;
    root.buildChercheTrouveSvg = buildChercheTrouveSvg;
})(typeof window !== 'undefined' ? window : globalThis);
