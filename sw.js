/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
const CACHE_NAME = 'ednum-91a1af9b';
const ASSETS = [
    './',
    './index.html',
    './indexC1.html',
    './manifest.json',
    './merci.html',
    './mentions-legales.html',
    './confidentialite.html',
    './cgu.html',
    './alpha/webapps/apprendre_pseudocode.html',
    './alpha/webapps/bulle_filtres.html',
    './alpha/webapps/chasseur_infox.html',
    './alpha/webapps/coffre_fort.html',
    './alpha/webapps/compresseur_magique.html',
    './alpha/webapps/crediter_image.html',
    './alpha/webapps/dresseur_neurones.html',
    './alpha/webapps/fabrique_recette.html',
    './alpha/webapps/generateur_legendes.html',
    './alpha/webapps/portes_logiques.html',
    './alpha/webapps/rendu_monnaie.html',
    './alpha/webapps/reseau_de_tri.html',
    './alpha/webapps/reseau_villages.html',
    './alpha/webapps/simulateur_reseau_dns.html',
    './alpha/webapps/teacher/anonymiseur.html',
    './alpha/webapps/teacher/createur_groupes.html',
    './assets/apple-touch-icon.png',
    './assets/css/automate.css',
    './assets/css/base.css',
    './assets/css/binaire_codage.css',
    './assets/css/binaire_message.css',
    './assets/css/binaire_studio.css',
    './assets/css/bit_de_parite.css',
    './assets/css/calculatrice_binaire.css',
    './assets/css/components.css',
    './assets/css/compresseur_magique.css',
    './assets/css/dactylo.css',
    './assets/css/generateur_mot_de_passe.css',
    './assets/css/legal.css',
    './assets/css/routage_reseau.css',
    './assets/css/teacher.css',
    './assets/css/tokens.css',
    './assets/css/utilities.css',
    './assets/favicon.svg',
    './assets/fonts/LICENSES.txt',
    './assets/fonts/didact-gothic-latin-400-normal.woff2',
    './assets/fonts/jetbrains-mono.woff2',
    './assets/fonts/opendyslexic-latin-400-italic.woff2',
    './assets/fonts/opendyslexic-latin-400-normal.woff2',
    './assets/fonts/opendyslexic-latin-700-normal.woff2',
    './assets/fonts/outfit.woff2',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/img/crediter/bouquetin.webp',
    './assets/img/crediter/bresis.webp',
    './assets/img/crediter/cervin.webp',
    './assets/img/crediter/marmotte.webp',
    './assets/img/crediter/salamandre.webp',
    './assets/img/mats/city.webp',
    './assets/img/mats/valais.webp',
    './assets/js/audio.js',
    './assets/js/automate/automate-engine.js',
    './assets/js/automate/automate-main.js',
    './assets/js/automate/automate-skins.js',
    './assets/js/automate/automate-ui.js',
    './assets/js/calculatrice_binaire.js',
    './assets/js/confetti.js',
    './assets/js/fa-subset.js',
    './assets/js/generateur_mot_de_passe.js',
    './assets/js/i18n.js',
    './assets/js/i18n/de.js',
    './assets/js/index-main.js',
    './assets/js/modal-export.js',
    './assets/js/portal.js',
    './assets/js/pwa.js',
    './assets/js/registry.js',
    './assets/js/roster-import.js',
    './assets/js/scores.js',
    './assets/js/theme.js',
    './assets/js/toast.js',
    './assets/js/url-params.js',
    './assets/js/vendor/html2canvas.min.js',
    './assets/js/vendor/purify.min.js',
    './assets/js/vendor/qrious.min.js',
    './assets/js/vendor/xlsx.full.min.js',
    './assets/logo-header.svg',
    './webapps/binaire_codage.html',
    './webapps/binaire_message.html',
    './webapps/binaire_studio.html',
    './webapps/bit_de_parite.html',
    './webapps/calculatrice_binaire.html',
    './webapps/dactylo.html',
    './webapps/generateur_mot_de_passe.html',
    './webapps/jeu_de_la_grue.html',
    './webapps/machine_a_chiffrer.html',
    './webapps/machine_a_trier.html',
    './webapps/routage_reseau.html',
    './webapps/simulateur_automate.html',
    './webapps/simulateur_telechargement.html',
    './webapps/teacher/bareme.html',
    './webapps/teacher/qrcode.html',
    './webapps/teacher/roue_de_la_chance.html',
    './webapps/teacher/sim_dyslexie.html',
    './webapps/teacher/time_timer.html',
    './webapps/teacher/tirage.html'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(ASSETS);
            })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => {
                    return name !== CACHE_NAME;
                }).map(name => {
                    return caches.delete(name);
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            const fetchPromise = fetch(event.request).then(networkResponse => {
                if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return networkResponse;
            });

            // S'assurer que le service worker reste en vie jusqu'à la fin de la mise à jour du cache
            event.waitUntil(
                fetchPromise.catch(() => {
                    // Ignorer les erreurs (ex: hors ligne)
                })
            );

            // Retourner le cache s'il existe, sinon attendre la réponse réseau
            return cachedResponse || fetchPromise;
        })
    );
});

self.addEventListener('message', event => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
});