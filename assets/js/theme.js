/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
/**
 * theme.js — Gestion du thème clair/sombre/contraste élevé partagée entre toutes les pages.
 *
 * Usage : inclure ce fichier APRÈS le DOM (bas de <body>) ou avec defer.
 * Prérequis dans le HTML :
 *   - Un bouton  id="theme-toggle-btn"
 *   - Un svg     id="icon-sun"  (affiché en mode sombre)
 *   - Un svg     id="icon-moon" (affiché en mode clair)
 *
 * Persistance : localStorage('global_theme') = 'light' | 'dark' | 'high-contrast'
 */

(function () {

    function translate(key, fallback) {
        if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.t === 'function') {
            return window.I18N.t(key, fallback);
        }
        return fallback;
    }

    function setTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.remove('high-contrast');
            document.body.classList.add('dark');
        } else if (theme === 'high-contrast') {
            document.body.classList.remove('dark');
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('dark', 'high-contrast');
        }
        localStorage.setItem('global_theme', theme);

        const iconSun = document.getElementById('icon-sun');
        const iconMoon = document.getElementById('icon-moon');
        if (iconSun) {
            iconSun.style.display = theme === 'dark' ? 'block' : 'none';
        }
        if (iconMoon) {
            iconMoon.style.display = theme === 'light' ? 'block' : 'none';
        }

        const themeToggleText = document.getElementById('themeToggleText');
        if (themeToggleText) {
            if (theme === 'dark') {
                themeToggleText.textContent = translate('theme.light', 'Clair');
            } else {
                themeToggleText.textContent = translate('theme.dark', 'Sombre');
            }
        }

        // Mettre à jour le texte du bouton contraste élevé s'il existe
        const hcToggleText = document.getElementById('hcToggleText');
        if (hcToggleText) {
            if (theme === 'high-contrast') {
                hcToggleText.textContent = translate('theme.disable_contrast', 'Désactiver contraste');
            } else {
                hcToggleText.textContent = translate('theme.high_contrast', 'Contraste élevé');
            }
        }

        // Mettre à jour l'icône du bouton contraste élevé s'il existe
        const hcBtn = document.getElementById('high-contrast-toggle-btn');
        if (hcBtn) {
            const hcIcon = hcBtn.querySelector('i');
            if (hcIcon) {
                if (theme === 'high-contrast') {
                    hcIcon.setAttribute('data-fa', 'circle-check');
                } else {
                    hcIcon.setAttribute('data-fa', 'eye');
                }
                window.fa?.createIcons?.();
            }
        }

        if (typeof window.__onThemeChange === 'function') {
            window.__onThemeChange(theme);
        }
    }

    function setProjectionMode(active) {
        const isProj = Boolean(active);
        document.body.classList.toggle('projection', isProj);

        const iconExpand = document.getElementById('icon-proj-expand');
        const iconCompress = document.getElementById('icon-proj-compress');
        if (iconExpand) {
            iconExpand.style.display = isProj ? 'none' : 'inline-block';
        }
        if (iconCompress) {
            iconCompress.style.display = isProj ? 'inline-block' : 'none';
        }

        const projText = document.getElementById('projectionToggleText');
        if (projText) {
            const labelKey = isProj ? 'common.tbi_exit' : 'common.tbi_mode';
            const labelFallback = isProj ? 'Quitter mode TNI/TBI' : 'Mode TNI/TBI';
            projText.setAttribute('data-i18n', labelKey);
            projText.textContent = translate(labelKey, labelFallback);
        }

        const projBtn = document.getElementById('projection-toggle-btn');
        if (projBtn) {
            const titleText = isProj
                ? translate('common.tbi_exit_esc', 'Quitter le mode TNI/TBI (Échap)')
                : translate('common.tbi_mode', 'Mode TNI/TBI');
            const ariaText = isProj
                ? translate('common.tbi_exit_short', 'Quitter le mode TNI/TBI')
                : translate('common.tbi_mode', 'Mode TNI/TBI');
            projBtn.setAttribute('title', titleText);
            projBtn.setAttribute('aria-label', ariaText);
            projBtn.setAttribute('aria-pressed', isProj ? 'true' : 'false');
        }

        if (typeof window.__onProjectionChange === 'function') {
            window.__onProjectionChange(isProj);
        }
    }

    window.setProjectionMode = setProjectionMode;

    const saved = localStorage.getItem('global_theme') || 'light';
    setTheme(saved);

    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('embed') === '1') {
            document.body.classList.add('embedded-widget');
        }
    } catch (_err) {
        // Ignore malformed URL search parameters
    }

    window.addEventListener('storage', (e) => {
        if (e.key === 'global_theme' && e.newValue) {
            setTheme(e.newValue);
        }
    });

    window.toggleTheme = function () {
        if (document.body.classList.contains('dark')) {
            setTheme('light');
        } else if (document.body.classList.contains('high-contrast')) {
            setTheme('light');
        } else {
            setTheme('dark');
        }
    };

    window.toggleHighContrast = function () {
        if (document.body.classList.contains('high-contrast')) {
            setTheme('light');
        } else {
            setTheme('high-contrast');
        }
    };

    // Gestion des événements du Header
    function initHeaderEvents() {
        const themeBtn = document.getElementById('theme-toggle-btn');
        if (themeBtn) {
            themeBtn.addEventListener('click', window.toggleTheme);

            // Inscription proactive du bouton Contraste Élevé si un menu dropdown existe
            const dropdownContent = themeBtn.parentElement;
            if (dropdownContent && dropdownContent.classList.contains('settings-dropdown-content')) {
                if (!document.getElementById('high-contrast-toggle-btn')) {
                    // Créer un diviseur avant le bouton
                    const divider = document.createElement('div');
                    divider.className = 'dropdown-divider';
                    divider.id = 'hc-dropdown-divider';
                    dropdownContent.insertBefore(divider, themeBtn.nextSibling);

                    const hcBtn = document.createElement('button');
                    hcBtn.className = 'menu-item-btn';
                    hcBtn.id = 'high-contrast-toggle-btn';
                    hcBtn.setAttribute('aria-label', translate('theme.hc_toggle_aria', 'Activer/Désactiver le contraste élevé'));

                    const savedTheme = localStorage.getItem('global_theme') || 'light';
                    const initialText = savedTheme === 'high-contrast' ? translate('theme.disable_contrast', 'Désactiver contraste') : translate('theme.high_contrast', 'Contraste élevé');
                    const initialIcon = savedTheme === 'high-contrast' ? 'circle-check' : 'eye';

                    const hcIcon = document.createElement('i');
                    hcIcon.setAttribute('data-fa', initialIcon);
                    hcBtn.appendChild(hcIcon);

                    const hcText = document.createElement('span');
                    hcText.id = 'hcToggleText';
                    hcText.textContent = initialText;
                    hcBtn.appendChild(hcText);

                    // Insérer le bouton après le diviseur
                    dropdownContent.insertBefore(hcBtn, divider.nextSibling);

                    hcBtn.addEventListener('click', window.toggleHighContrast);
                    window.fa?.createIcons?.();
                }
            }
        }

        const projBtn = document.getElementById('projection-toggle-btn');
        if (projBtn) {
            projBtn.addEventListener('click', () => {
                const isProj = document.body.classList.contains('projection');
                setProjectionMode(!isProj);
                if (typeof window.playSound === 'function') {
                    window.playSound('click');
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.body.classList.contains('projection')) {
                setProjectionMode(false);
            }
        });

        const optionsBtn = document.getElementById('options-menu-btn');
        const optionsContent = document.querySelector('.settings-dropdown-content');
        if (optionsBtn && optionsContent) {
            optionsBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isOpen = optionsContent.classList.toggle('show');
                optionsBtn.closest('.app-header')?.classList.toggle('dropdown-open', isOpen);
            });
        }

        // Fermeture automatique du menu si on clique ailleurs
        document.addEventListener('click', (event) => {
            const content = document.querySelector('.settings-dropdown-content.show');
            if (content && !event.target.closest('.settings-dropdown')) {
                content.classList.remove('show');
                document.querySelectorAll('.app-header.dropdown-open').forEach(h => h.classList.remove('dropdown-open'));
            }
        });

        const resetCacheBtn = document.getElementById('reset-cache-btn');
        if (resetCacheBtn) {
            resetCacheBtn.addEventListener('click', async (e) => {
                const content = document.querySelector('.settings-dropdown-content.show');
                if (content) {
                    content.classList.remove('show');
                }
                document.querySelectorAll('.app-header.dropdown-open').forEach(h => h.classList.remove('dropdown-open'));

                if (typeof window.__onResetApp === 'function') {
                    e.preventDefault();
                    e.stopPropagation();
                    window.__onResetApp();
                    return;
                }
                const confirmMsg = translate('theme.reset_confirm', "Êtes-vous sûr de vouloir réinitialiser l'application ? Cela effacera toutes les données sauvegardées (scores, progression, cache).");
                if (confirm(confirmMsg)) {
                    // Clear localStorage and sessionStorage
                    try {
                        localStorage.clear();
                        sessionStorage.clear();
                    } catch (err) {}

                    // Clear cookies
                    try {
                        document.cookie.split(";").forEach(function (c) {
                            document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
                        });
                    } catch (err) {}

                    // Clear caches
                    if ('caches' in window) {
                        try {
                            const cacheNames = await caches.keys();
                            await Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));
                        } catch (e) {
                            // ignore error
                        }
                    }

                    // Unregister service workers
                    if ('serviceWorker' in navigator) {
                        try {
                            const registrations = await navigator.serviceWorker.getRegistrations();
                            for (let registration of registrations) {
                                await registration.unregister();
                            }
                        } catch (e) {
                            // ignore error
                        }
                    }

                    // Reload
                    window.location.reload();
                }
            });
        }
    }

    // Sécurisation contre la condition de course PWA (Service Worker) : check readyState
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeaderEvents);
    } else {
        initHeaderEvents();
    }
})();
