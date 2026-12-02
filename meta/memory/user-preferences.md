# User Preferences & Workflow Guidelines

This document defines how the human user prefers code delivered, reviewed, and formatted.

## 1. Communication & Mindset
- **Language & Tone:** Concise, actionable summaries in French using GitHub-flavored Markdown. Avoid verbose meta-commentary or re-stating obvious code diffs.
- **Event Log Brevity:** The event log (`meta/memory/event-log.md`) must strictly contain only major milestones, formatted as single-line entries (max 1 line per milestone). Never write verbose commit-level changelogs or multi-line descriptions.
- **Proactivity:** Execute straightforward, approved tasks directly without pausing for trivial permissions.
- **Documentation Integrity:** Always preserve existing comments, pedagogical rationale, and AGPL-3.0 attribution headers.

## 2. Code Formatting & Syntax
- **Strict Control Flow Braces:** Always use curly braces `{}` for all control flow blocks (`if`, `else`, `for`, `while`), even for single-line statements.
  ```javascript
  // Correct
  if (!modal) {
      return;
  }
  // Incorrect
  if (!modal) return;
  ```
- **Surgical Edits:** Favor targeted, minimal replacements over rewriting entire files.
- **Typography in UI:** Always use true typographical ellipsis (`…`) in user-facing texts, never three periods (`...`).
- **Swiss Standard German (de-CH) Rules:** Always use `ss`, never Eszett (`ß`), across all dictionaries, UI strings, and comments. Use Swiss educational terminology (Zyklus 1-3, Primar, OS).

## 3. Workspace Cleanliness & Zero Pollution
- **No Temporary Files:** Never commit temporary scratch scripts, test dumps, or python automation helpers to the workspace. Clean up temporary files immediately after use.
- **Dependency Discipline:** Never commit temporary dependencies or modified dependency trees in `package.json` / `package-lock.json`. Restore them with `git restore package.json package-lock.json`.
- **No Debug Artifacts:** Ensure no stray `console.log` or debugging breakpoints are left in production code.

## 4. Verification & Pre-Commit Workflow
- **Verification First:** Always run automated unit tests (`npm run test:unit`) and verify Service Worker cache synchronization (`npm run check:sw` or `npm run build:sw`) after modifying runtime assets.
- **Real-Browser E2E Check Before Push:** Whenever modifying `meta/tests/e2e/*.py`, shared UI modules (`assets/js/`, `assets/css/`), or webapps (`webapps/`, `alpha/webapps/`), execute all affected E2E assertions in a real Chromium/Chrome browser (via `python -m pytest meta/tests/e2e/...` or local Playwright + Chrome against a local HTTP server) **before** committing and pushing. Never push unexecuted E2E tests.
- **Mandatory Pre-Commit Step:** In implementation plans, the pre-commit review step description must match this exact phrasing:
  *'Complete pre-commit steps to ensure proper testing, verification, review, and reflection are done.'*

## 5. Pedagogical & Visual Taste
- **Target Audience:** Swiss primary and secondary school pupils (Cycles 1-3, 4-15 years old) and their teachers. Keep interfaces distraction-free, visually engaging, and accessible.
- **Action-Oriented Buttons:** Button icons and tooltips must convey the *action* that will take place upon clicking, rather than the current state of the system.
- **Aesthetic Excellence:** Glassmorphism, smooth micro-animations, curated color palettes, and full WCAG AA contrast in both light and dark modes.

## 6. Code Simplification & Review Directive (YAGNI, SOLID, DRY, KISS)
- **Primary Directive:** Upon receiving code or when reviewing components for simplification, run the code through YAGNI + SOLID + DRY + KISS principles, eliminate overengineering, and present what survives.
- **Mandatory 3-Step Review Structure:**
  1. **The Critique:** Briefly identify specific violations:
     - **YAGNI (You Aren't Gonna Need It):** Flag unnecessary abstractions, premature optimizations, speculative features.
     - **SOLID:** Point out tight coupling, bloated interfaces, or multi-responsibility classes/functions.
     - **DRY (Don't Repeat Yourself):** Identify duplicated logic, duplicated styles, or boilerplate.
     - **KISS (Keep It Simple, Stupid):** Highlight convoluted patterns, deep nesting, or complex logic that can be written directly.
  2. **The Purged Code:** Output the refactored code (clean, direct, functional, and stripped of overengineering).
  3. **What Did Not Survive:** Concise bulleted list explaining what was deleted or simplified and why.

