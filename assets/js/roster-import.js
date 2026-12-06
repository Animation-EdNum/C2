/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/* ============================================================
   roster-import.js — Shared Roster / Class List Importer
   Supports: Excel (.xlsx, .xls), CSV, TSV, HTML tables, TXT lists
   Handles Swiss ENT / ISM exports, dual-column names, title-casing
   ============================================================ */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.RosterImport = factory();
        // Also expose directly on window for drop-in backward compatibility
        root.parseRosterContent = root.RosterImport.parseRosterContent;
        root.extractNamesFromTableRows = root.RosterImport.extractNamesFromTableRows;
        root.parseNamesList = root.RosterImport.parseNamesList;
    }
}(typeof self !== 'undefined' ? self : this, function () {

    const HEADER_NAME_FULL_REGEX = /^(?:nom\s*(?:et|\/|&)?\s*pr[eé]nom|pr[eé]nom\s*(?:et|\/|&)?\s*nom|nom\s+complet|identit[eé]|élève|eleve|student|pupil)$/i;
    const HEADER_LAST_NAME_REGEX = /^(?:nom|nom\s+de\s+famille|last\s*name|surname)$/i;
    const HEADER_FIRST_NAME_REGEX = /^(?:pr[eé]nom|first\s*name|given\s*name|call\s*name)$/i;
    const HEADER_ID_REGEX = /^(?:identifiant\s+ism|identifiant|id|matricule)$/i;
    const HEADER_GENDER_REGEX = /^(?:sexe|genre|gender|sex|geschlecht|f\/g|f\/m|m\/f)$/i;
    const SUMMARY_ROW_REGEX = /^(?:total|effectif|garçons|filles|moyenne|classe|école|degre|degré|mur\s+fd)/i;
    const FALLBACK_HEADER_REGEX = /\b(nom|prenom|prénom|name|student|pupil|eleve|élève|classe|degré|degre|degree|grade|matricule|naissance|birth|date|sexe|gender|genre)\b/i;

    function getXLSX() {
        if (typeof window !== 'undefined' && window.XLSX) {
            return window.XLSX;
        }
        if (typeof globalThis !== 'undefined' && globalThis.XLSX) {
            return globalThis.XLSX;
        }
        if (typeof XLSX !== 'undefined') {
            return XLSX;
        }
        try {
            if (typeof require === 'function') {
                const candidates = [
                    './vendor/xlsx.full.min.js',
                    '../vendor/xlsx.full.min.js',
                    './assets/js/vendor/xlsx.full.min.js',
                    '../assets/js/vendor/xlsx.full.min.js',
                    '../../../assets/js/vendor/xlsx.full.min.js',
                    'xlsx'
                ];
                for (const candidate of candidates) {
                    try {
                        return require(candidate);
                    } catch (e1) { }
                }
            }
        } catch (e) { }
        return null;
    }

    function formatCapitalize(str) {
        if (!str) {
            return '';
        }
        const trimmed = str.trim();
        if (trimmed.length > 2 && trimmed === trimmed.toUpperCase()) {
            return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
        }
        return trimmed;
    }

    function formatTitleCase(str) {
        if (!str) {
            return '';
        }
        return str.split(/\s+/).map(w => formatCapitalize(w)).join(' ');
    }

    function normalizeGenderMarker(rawVal) {
        const v = String(rawVal || '').trim().toLowerCase();
        if (!v) {
            return 'U';
        }
        if (/^(?:f|fille|féminin|feminin|femme|w|weiblich|female|girl)$/.test(v)) {
            return 'F';
        }
        if (/^(?:m|g|garçon|garcon|masculin|homme|boy|junge|male)$/.test(v)) {
            return 'M';
        }
        return 'U';
    }

    function extractRosterRows(rows, includeGender) {
        if (!rows || !rows.length) {
            return [];
        }

        let headerRowIdx = -1;
        let colFullName = -1;
        let colLastName = -1;
        let colFirstName = -1;
        let colGender = -1;

        // Scan the first 30 rows to locate the header row
        for (let r = 0; r < Math.min(rows.length, 30); r++) {
            const row = rows[r];
            if (!row || !row.length) {
                continue;
            }

            let foundFullName = -1;
            let foundLastName = -1;
            let foundFirstName = -1;
            let foundGender = -1;

            for (let c = 0; c < row.length; c++) {
                const val = String(row[c] || '').trim();
                if (HEADER_NAME_FULL_REGEX.test(val)) {
                    foundFullName = c;
                } else if (HEADER_LAST_NAME_REGEX.test(val)) {
                    foundLastName = c;
                } else if (HEADER_FIRST_NAME_REGEX.test(val)) {
                    foundFirstName = c;
                } else if (includeGender && HEADER_GENDER_REGEX.test(val)) {
                    foundGender = c;
                } else if (!includeGender && HEADER_ID_REGEX.test(val)) {
                    // Recognized ID column; skipped during name extraction
                }
            }

            if (foundFullName !== -1 || (foundLastName !== -1 && foundFirstName !== -1)) {
                headerRowIdx = r;
                colFullName = foundFullName;
                colLastName = foundLastName;
                colFirstName = foundFirstName;
                colGender = foundGender;
                break;
            }
        }

        if (headerRowIdx === -1) {
            return [];
        }

        const results = [];
        const seen = new Set();

        for (let r = headerRowIdx + 1; r < rows.length; r++) {
            const row = rows[r];
            if (!row || !row.length) {
                continue;
            }

            let extracted = '';
            if (colFullName !== -1) {
                extracted = formatTitleCase(String(row[colFullName] || '').trim());
            } else if (colLastName !== -1 && colFirstName !== -1) {
                const ln = formatCapitalize(String(row[colLastName] || '').trim());
                const fn = formatCapitalize(String(row[colFirstName] || '').trim());
                extracted = (fn && ln) ? `${fn} ${ln}` : (fn || ln);
            }

            extracted = extracted.replace(/^["']|["']$/g, '').replace(/^[0-9\.\-\_\s]+/, '').trim();
            // Ignore non-student rows like summaries, footers, etc.
            if (extracted && extracted.length >= 2 && !SUMMARY_ROW_REGEX.test(extracted)) {
                const key = extracted.toLowerCase();
                if (!seen.has(key)) {
                    seen.add(key);
                    if (includeGender) {
                        const gender = (colGender !== -1) ? normalizeGenderMarker(row[colGender]) : 'U';
                        results.push({ name: extracted, gender });
                    } else {
                        results.push(extracted);
                    }
                }
            }
        }

        return results;
    }

    function extractNamesFromTableRows(rows) {
        return extractRosterRows(rows, false);
    }

    function extractStudentsFromTableRows(rows) {
        return extractRosterRows(rows, true);
    }

    function isBinaryInput(input) {
        return input instanceof ArrayBuffer ||
            (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView && ArrayBuffer.isView(input)) ||
            (typeof Buffer !== 'undefined' && Buffer.isBuffer && Buffer.isBuffer(input)) ||
            (input && typeof input === 'object' && input.byteLength !== undefined && (input.buffer !== undefined || input.BYTES_PER_ELEMENT !== undefined));
    }

    function decodeBinaryToText(input) {
        if (typeof TextDecoder !== 'undefined') {
            try {
                return new TextDecoder('utf-8').decode(input);
            } catch (e) {
                return String(input);
            }
        }
        return String(input);
    }

    function readSheetRows(xlsxLib, data, readType, logError) {
        try {
            const wb = xlsxLib.read(data, { type: readType });
            const firstSheet = wb.Sheets[wb.SheetNames[0]];
            return xlsxLib.utils.sheet_to_json(firstSheet, { header: 1, defval: '' });
        } catch (err) {
            if (logError) {
                console.warn('XLSX parse error:', err);
            }
            return null;
        }
    }

    function splitLinesToTableRows(lines) {
        return lines.map(line => {
            let delimiter = ';';
            const semiCount = (line.match(/;/g) || []).length;
            const commaCount = (line.match(/,/g) || []).length;
            const tabCount = (line.match(/\t/g) || []).length;
            if (tabCount > semiCount && tabCount > commaCount) {
                delimiter = '\t';
            } else if (commaCount > semiCount) {
                delimiter = ',';
            }
            return line.split(delimiter).map(c => c.replace(/^["']|["']$/g, '').trim());
        });
    }

    function extractFallbackNames(tableRows) {
        const cleanNames = [];
        const seen = new Set();

        for (const row of tableRows) {
            for (const col of row) {
                const cleaned = col.replace(/^[0-9\.\-\_\s]+/, '').trim();
                if (cleaned.length >= 2 && !FALLBACK_HEADER_REGEX.test(cleaned)) {
                    const key = cleaned.toLowerCase();
                    if (!seen.has(key)) {
                        seen.add(key);
                        cleanNames.push(cleaned);
                    }
                }
            }
        }
        return cleanNames;
    }

    function parseRosterInternal(input, withGender) {
        if (!input) {
            return [];
        }

        const extractFn = withGender ? extractStudentsFromTableRows : extractNamesFromTableRows;

        // 1. Array of rows (e.g. from SheetJS sheet_to_json)
        if (Array.isArray(input)) {
            if (input.length > 0 && Array.isArray(input[0])) {
                const res = extractFn(input);
                if (res.length > 0) {
                    return res;
                }
            }
            const flatNames = input.map(s => String(s || '').trim()).filter(Boolean);
            return withGender ? flatNames.map(name => ({ name, gender: 'U' })) : flatNames;
        }

        const xlsxLib = getXLSX();

        // 2. Binary ArrayBuffer, Uint8Array, Buffer, etc. (XLSX, XLS, ODS, etc.)
        if (isBinaryInput(input)) {
            if (xlsxLib) {
                const isNodeBuf = typeof Buffer !== 'undefined' && Buffer.isBuffer && Buffer.isBuffer(input);
                const readType = isNodeBuf ? 'buffer' : 'array';
                const readData = (input instanceof ArrayBuffer) ? new Uint8Array(input) : input;
                const rows = readSheetRows(xlsxLib, readData, readType, !withGender);
                if (rows) {
                    const res = extractFn(rows);
                    if (res.length > 0) {
                        return res;
                    }
                }
            }
            input = decodeBinaryToText(input);
        }

        if (typeof input !== 'string') {
            return [];
        }

        // 3. HTML table in string (typical for some legacy ENT exports named .xls)
        if (/<table[\s>]/i.test(input) && xlsxLib) {
            const rows = readSheetRows(xlsxLib, input, 'string', false);
            if (rows) {
                const res = extractFn(rows);
                if (res.length > 0) {
                    return res;
                }
            }
        }

        // 4. CSV / TSV with lines
        const lines = input.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (!lines.length) {
            return [];
        }

        const tableRows = splitLinesToTableRows(lines);
        const structured = extractFn(tableRows);
        if (structured.length > 0) {
            return structured;
        }

        // 5. Fallback line-by-line / column-by-column
        if (withGender) {
            // If lines are "Name, G" / "Name; F" without a formal header, preserve full lines for row-level parsing
            const hasGenderRows = lines.some(l => /^[^,;\t]+[,\;\t]\s*(?:[FfMmGg]|Fille|Gar[çc]on)\s*$/i.test(l));
            if (hasGenderRows) {
                return lines.map(line => {
                    const parts = line.split(/[,\;\t]+/).map(s => s.trim()).filter(Boolean);
                    if (parts.length === 2 && normalizeGenderMarker(parts[1]) !== 'U') {
                        return { name: parts[0], gender: normalizeGenderMarker(parts[1]) };
                    }
                    return { name: line, gender: 'U' };
                });
            }
            return extractFallbackNames(tableRows).map(name => ({ name, gender: 'U' }));
        }

        return extractFallbackNames(tableRows);
    }

    function parseRosterContent(input) {
        return parseRosterInternal(input, false);
    }

    // Handles mixed separators (newlines, commas, semicolons) in manual text inputs
    function parseNamesList(rawText) {
        if (!rawText) {
            return [];
        }
        return rawText
            .split(/[\r\n,;]+/)
            .map(n => n.trim())
            .filter(Boolean);
    }

    function parseRosterWithGender(input) {
        return parseRosterInternal(input, true);
    }

    return {
        parseRosterContent,
        parseRosterWithGender,
        extractNamesFromTableRows,
        extractStudentsFromTableRows,
        parseNamesList,
        formatTitleCase,
        formatCapitalize
    };
}));
