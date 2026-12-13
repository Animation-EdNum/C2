# Architectural Decisions & Technical Choices

This document records the architectural choices, library selections, and the rationale behind them.

## 1. Architecture & Portability
- **Strict Vanilla Stack (HTML/JS/CSS):** Zero build tools, zero frameworks (No React, Vue, or Tailwind). Guarantees decades-long longevity, instant page loading, and frictionless offline execution.
- **Synchronous Script Data Loading over `fetch()`:** Static application registries (`registry.js`) and subsets are loaded synchronously via `<script>` tags rather than asynchronous `fetch()` to eliminate CORS blocking when opened directly from the filesystem (`file://`).
- **Zero-CDN Local Asset Centralization:** All fonts, icons, styles, and audio reside strictly in `/assets/`. Third-party CDNs are forbidden to ensure 100% offline availability in isolated school environments.
- **Vendored Offline Parsing Libraries (`assets/js/vendor/`):** When complex document parsing is required client-side (e.g. SheetJS for Swiss ENT class roster spreadsheets in Tirage au sort), dependencies are vendored locally in `assets/js/vendor/` to retain 100% offline-first autonomy without third-party network requests.
- **Shared Class Roster Importer Module (`assets/js/roster-import.js`):** Extracted unified parser for Swiss ENT / ISM exports, Excel (`.xlsx`/`.xls`), CSV, TSV, HTML tables, and plain text across 4 teacher tools (`tirage.html`, `anonymiseur.html`, `roue_de_la_chance.html`, and `alpha/webapps/teacher/createur_groupes.html`). Eliminates 250+ lines of duplicated parsing logic.

## 2. PWA & Offline Strategy
- **Stale-While-Revalidate Service Worker (`sw.js`):** Core shared assets and production webapps load instantaneously from the pre-cache while `alpha/`, `assets/img/crediter/`, and heavy teacher-only vendor bundles (`assets/js/vendor/xlsx.full.min.js`) are excluded from initial pre-caching and cached on demand at first use. Immediate updates notify the user via a lightweight toast (`skipWaiting`).
- **Crawler SW Registration Bypass:** Search engine crawlers and headless bots (`Googlebot`, `bingbot`, `HeadlessChrome`, etc.) are detected via regex in `pwa.js` and bypassed from Service Worker registration. This saves significant bandwidth by preventing the pre-caching of ~1.5 MiB gzip / 82 pre-cached entries per crawl.
- **Deterministic Cache Manifest Hashing:** `meta/scripts/generate-sw-manifest.js` normalizes line endings (CRLF/LF) across all hashed files before generating checksums, preventing cross-platform Git cache mismatches.
- **LocalStorage for Synchronous Persistence:** Chosen over IndexedDB for zero-latency synchronous reading during page boot, simplicity, and low cognitive overhead (with a single `IndexedDB` exception in `webapps/teacher/time_timer.html` for storing user-uploaded custom local ringtone audio files).

## 3. Design System & CSS Architecture
- **4-Layer CSS Cascade for First Contentful Paint (FCP):** Rather than bundling or minifying CSS into a single monolithic file, stylesheets are split into `tokens.css` → `base.css` → `components.css` → `utilities.css` and loaded in parallel. Application-specific stylesheets (`assets/css/<app>.css`) load last to provide clean, isolated overrides.
- **Glassmorphism Design Language:** Semi-transparent surfaces with backdrop-filter blur and subtle borders provide a modern, tactile feel without heavy graphics or frameworks.
- **Custom FontAwesome 7 Pro Subset:** Instead of loading multi-megabyte icon libraries, an automated generator (`meta/scripts/generate_fa_subset.js`) compiles an exact subset into `assets/js/fa-subset.js`.
- **Universal Reduced Motion Policy (`prefers-reduced-motion: reduce`):** Global CSS reset in `base.css` and runtime checks in interactive drawing/spinning tools (`tirage.html`, `roue_de_la_chance.html`, `sim_dyslexie.html`) guaranteeing photosensitivity comfort (WCAG 2.3.3) by collapsing multi-second animations to instantaneous outcomes.
- **Teacher Space Theme & External Footer Layout (`Bleu Nuit Académique`):** All teacher tools (`webapps/teacher/*`, `alpha/webapps/teacher/*`) standardize on the deep Tailwind Slate-to-Blue gradient (`#1e293b → #1e3a5f → #172554` light; `#020617 → #0f172a → #172554` dark) with `#2563eb`/`#3b82f6` interactive accents and place `<footer class="no-print">` directly under `<body>` outside `.app-shell`/`.container`, inheriting flat external styling from `components.css` and `teacher.css`.
- **Screen Reader Live Announcements (`aria-live="polite"`):** Dynamic lottery and wheel results update an off-screen `.sr-only` live container, ensuring instant auditory feedback for assistive tech without visually altering the layout.

## 4. Navigation & Layout Decisions
- **Responsive Tab Placement (Top on Desktop/Tablet, Fixed Bottom Bar on Mobile ≤ 600 px):** Primary navigation places `.tabs` at the top on tablet and desktop screens, while docking `.tabs` / `.tab-bar` as a fixed thumb-accessible bottom navigation bar (`padding-bottom` + `env(safe-area-inset-bottom)`) on narrow viewports (≤ 600 px) in `components.css` / `teacher.css`, with matching body/footer bottom clearance (`85px`) so controls remain reachable.
- **Dedicated Header Back Button (`.header-back-btn`):** Every webapp includes a standardized `[←]` back button in the header (`<a class="header-back-btn">`) providing an unmistakable, one-click return to the portal or teacher space.
- **Sober Headers (Subtitle Deprecation):** Descriptive subtitle tags (`<p class="subtitle">` or secondary header paragraphs) were deprecated and removed across all webapps to keep pupil attention strictly focused on the pedagogical activity.
- **Smart Sticky Header & Parallax Reveal:** The portal header uses sticky positioning with a directional scroll listener: it tucks away on downward scroll (`.header-hidden`) to maximize reading area and reveals immediately on any upward scroll. Includes an on-demand expanding search input to save space on mobile.
- **Dedicated Teacher Space (`#teachers`):** Accessible via a footer link and a subtle ghost button in the portal header. In teacher view, a distinct `graduation-cap` role button appears in the header to return to the student space.
- **Teacher Tools Header Return:** Inside all teacher apps (`webapps/teacher/*`), the header home icon navigates back to `index.html#teachers` rather than the student landing page.
- **Mobile Header Optimization:** On narrow viewports (≤ 640px), header grade badges (`.badge-level`) are hidden and navigation links are shortened (e.g. "Élèves", "Enseignant·e·s") with two-line layout support to keep action headers compact and avoid clipping.
- **Pedagogical Grade Progression Ordering:** Webapps are ordered strictly by ascending target grades (1-4H, 3-4H, 3-6H, 3-8H, 5-6H, 5-8H, 7-8H, 9-11CO) across `registry.js` and portal views, providing an intuitive curriculum-aligned sequence for pupils and teachers.
- **Bilingual External Resource Cards (`students_external`):** External educational links (e.g. Totem) are rendered as compact cards with cycle badges, hidden critical-thinking search tags, and localized URLs (`?lang=fr` / `#de`) without embedding third-party trackers.
- **Portal View Mode Switcher (Detailed vs. Compact):** User-selectable segmented toggle in the portal section header persisting via `localStorage` (`c2_portal_view_mode`), preserving full search indexing across hidden tags/refs and collapsing to icons on narrow viewports (≤ 580px).
- **Dedicated Standalone Utility Webapps:** Single-concept tools (e.g. `calculatrice_binaire.html` for 8-bit octet conversions, `generateur_mot_de_passe.html`) are built as dedicated standalone webapps with bidirectional sync and live input clamping, keeping base challenge apps distraction-free.

## 5. Gamification & State Management
- **Decoupled Score Management (`scores.js`):** Adaptive difficulty and statistics are centralized in `ScoreManager`. Total attempts are calculated as `totalSuccess + mistakes` with self-healing migration to keep metrics consistent across app restarts.
- **Action-Oriented Button Paradigm:** Toggle buttons display the glyph and tooltip representing the *target action* resulting from a click, rather than the current system state.
- **Universal Application Reset Lifecycle (`window.__onResetApp`):** Standardized `#reset-cache-btn` in `theme.js` clears storage/caches and triggers `window.__onResetApp()` if defined, allowing complex apps to cleanly reset their in-memory models without a full browser reload.
- **Hot-Loop DOM Query Avoidance:** In tight animation, drawing, or validation loops (e.g. Automate grid drawing, score difficulty validation), DOM lookups are pre-cached in `Map` instances or memoized to avoid layout thrashing and maintain 60 FPS on low-power classroom devices.
- **Drift-Free Wall-Clock Timing (`targetEndTime`):** Time-critical applications (`time_timer.html`) calculate remaining duration against `Date.now()` and realign on `visibilitychange`, eliminating browser tab background throttling drift.
- **Keyboard Shortcut Isolation:** Interactive accelerators (e.g. Space or Enter to spin/draw) must strictly ignore execution when `ctrlKey`, `metaKey`, or `altKey` is pressed, or when focus is inside form controls (`INPUT`, `TEXTAREA`, `SELECT`, `BUTTON`), preventing unintended actions during navigation or browser refreshes.

## 6. Security & Vulnerability Remediation (VICE / CodeQL)
- **Safe DOM Construction over `innerHTML` Assignments:** To prevent DOM XSS vulnerabilities and resolve static analysis security alerts (Google VICE / CodeQL), direct assignments to `.innerHTML` are banned across the entire codebase (including PWA update toasts and modal dialogs). Code must use `textContent`, native DOM methods (`createElement`, `replaceChildren`), or inert `DOMParser.parseFromString(..., 'text/html')`.

## 7. Packaging & Distribution
- **Standalone Static Server CLI (`bin/ednum.js`):** Distributed as `@ednum/suite-ednum`. Implements directory traversal protection (verifying canonical paths against trailing-slash root) and HSTS headers while remaining 100% dependency-free.

## 8. Internationalization (i18n) & Swiss Standard German (de-CH)
- **Single Codebase Runtime Translation:** Rather than duplicating all HTML pages into a `/de/` folder (which would double maintenance overhead and bugfix complexity for inline scripts), the platform uses a single codebase. French remains the source markup in HTML and the natural fallback, while German is applied dynamically at runtime.
- **Synchronous JS Dictionaries over `fetch()`:** To respect the hard requirement that pages must run locally from `file://` and under strict CSP (`default-src 'self'`), translation dictionaries are plain JavaScript files (`assets/js/i18n/de.js`) registering themselves synchronously into `window.I18N`. No asynchronous `fetch()` of JSON is permitted.
- **Zero-FOUC (Flash of Unstyled/Unlocalized Content):** `i18n.js` loads synchronously in `<head>`. If the locale is detected as `de`, it immediately sets `<html lang="de-CH">` and attaches `.i18n-loading` (hiding the document body until dictionary strings are injected or an 800ms safety timeout expires).
- **Swiss Standard German (de-CH) Conventions:**
  - Strictly `ss` everywhere: the German letter Eszett (`ß`) is forbidden across all dictionaries, UI strings, and comments.
  - Swiss pedagogical terminology: Zyklus 1 (1.-4. Primar), Zyklus 2 (5.-8. Primar), Zyklus 3 (9.-11. OS), aligned with Lehrplan 21 / Oberwallis.
  - Typographical ellipsis (`…`) instead of three dots (`...`).
  - Swiss German date formatting (`dd.MM.yyyy`) via `I18N.formatDate()`.
- **Locale Resolution Hierarchy:**
  1. URL parameter (`?lang=de` or `?lang=fr`)
  2. `localStorage.getItem('global_lang')`
  3. Browser language (`navigator.language` starting with `de` → `'de'`)
  4. Default fallback: `'fr'`
- **Declarative DOM Translation Engine:**
  - `data-i18n="key"`: Replaces `textContent` while preserving original French in `data-i18n-orig`.
  - `data-i18n-html="key"`: Injects trusted simple formatting strings parsed safely via `DOMParser` with an element allowlist (never direct `.innerHTML` assignment).
  - `data-i18n-attr="attr1:key1;attr2:key2"`: Translates attributes (`title`, `aria-label`, `placeholder`, `data-tooltip`).
- **Dynamic Language Switcher (Staged Rollout):** Standardized `FR`/`DE` toggle inserted in action headers or settings dropdowns. Hidden from the general public by default while translation expansion is in progress (can be activated for development/testing via `?show_lang=1` or `localStorage.getItem('show_lang_btn') === '1'`). Switching sets `localStorage` and reloads the page with `?lang=` to guarantee clean state reset. Portal and share links carry `?lang=de` when German is active.

## 9. Pedagogy & Game Mechanics
- **Adaptive Difficulty Race Condition Prevention:** When a student masters a level (3 consecutive successes on 1st attempt), `ScoreManager.addSuccess()` displays an adaptive modal ("Niveau maîtrisé !"). To prevent auto-advance timers (`setTimeout(nextLevel, delay)`) from executing concurrently and re-scrambling the game while the modal is open or immediately after the user accepts the higher difficulty:
  - `ScoreManager.addSuccess()` returns a boolean `adaptiveShown` indicating whether the modal was rendered.
  - Webapps store active auto-advance timer handles in variables (`winTimer`, `readNextTimer`, etc.) and strictly clear them (`clearTimeout(timer); timer = null;`) upon difficulty change, mode switch, and new level initializations.
  - When `adaptiveShown` is `true`, webapps skip scheduling the auto-advance timer.
  - Webapps listen to `c2_change_difficulty` to clear timers and transition smoothly to the higher level.
  - Webapps listen to `c2_adaptive_dismissed` to advance to the next puzzle in the *current* difficulty when the student clicks "Non, je reste ici".
  - Audited and enforced across all active challenge apps: `jeu_de_la_grue`, `binaire_codage`, `bit_de_parite`, `binaire_message`, `compresseur_magique`, `coffre_fort`, and `simulateur_automate`.
- **Jeu de la grue Level Generation (BFS Move Solver):** To ensure curriculum-appropriate difficulty in Cycle 1 (3-4H / 6-8 years old), level generation in `webapps/jeu_de_la_grue.html` computes the minimal block moves using a lightweight Breadth-First Search (`computeMinMoves`):
  - **Easy (Facile):** 1 block, strictly 1 move (3–6 crane instructions).
  - **Medium (Moyen):** 2 blocks, strictly 2 moves (7–11 crane instructions). Prevents 1-move bystander trivialities and strictly filters out 3-move Tower of Hanoi temporary parking puzzles that require 12–16 instructions.
  - **Hard (Difficile):** 3 blocks, strictly $\ge 3$ moves (12–27 crane instructions). Eliminates trivial 1-move and 2-move puzzles where 1 or 2 blocks remain untouched.

## 10. French Typography & Capitalization Standard
- **Strict French Sentence Case (No English Title Case):** All French UI text — application `<title>` / `<h1>`, headings (`<h2>`–`<h4>`), tab buttons, dropdowns, action buttons, tooltips, badges, modal titles, `registry.js` entries, and README labels — must follow standard French typography (*casse de phrase*): only the **first word** takes a capital letter, not every noun or adjective.
- **Concise App Titles Without Superfluous Leading Articles:** Prefer direct, concise titles (e.g., `Rendu de monnaie`, `Piège du glouton`, `Bulle de filtres`, `Fabrique de recettes`, `Atelier des portes logiques`, `Réseau des villages`, `Chasseur d'infox`) instead of `Le Rendu de Monnaie` or `La Bulle de Filtres`. *(External resource names such as `Le Dico des Écoles` or `La Digitale` keep their official brand names.)*
- **Allowed Exceptions Only:**
  1. **Acronyms & Abbreviations:** `TASL`, `DNS`, `RLE`, `CHF`, `CC`, `CC0`, `BY-SA`, `IA`, `DYS`, `QR`, `UTI`, `URL`, `PDF`, `CSV`, `XLS`, `TBI`, `TNI`, `ENT`, `MPM`, `AGPL`, `HEP-VS`.
  2. **Proper Nouns, Fictional Places & Brands:** `Suisse`, `Valais`, `Cervin`, `EdNum`, `Alpaga`, `César`, `Vigenère`, `Kruskal`, `Zorzi`, `OpenDyslexic`, `Pixel Studio`, `Google`, `Wikimedia Commons`, `Vikidia`, `Canva`, `LibreOffice`, `GeoGebra`, `Scratch`, `Thymio`, `Blue-Bot`, `Chef Bot`.
  3. **Named Keyboard Keys & Displayed Pseudo-Code Tokens:** `Entrée`, `Espace`, `Échap`, `Maj`, `Shift`, and literal code/pseudo-code tokens shown in quotes or instructions (`Afficher`, `Répéter`, `Tant que`, `Si`, `Alors`, `Play`, `Pause`, `Power`, still lowercase for surrounding words such as `bouton Power`).
  4. **German (`de-CH`) UI Strings:** Standard German noun capitalization naturally remains intact in `assets/js/i18n/de.js` and German typing lessons.

