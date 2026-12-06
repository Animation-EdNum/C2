/* SPDX-License-Identifier: AGPL-3.0-only
 * Copyright (C) 2026 Vivian Epiney (AP-EdNum, HEP-VS) */
(function () {
    'use strict';

    function st(key, fallback, vars) {
        if (window.I18N && typeof window.I18N.t === 'function') {
            const res = window.I18N.t(key, fallback, vars);
            if (res !== undefined && res !== null && res !== key) {
                return res;
            }
        }
        if (!vars || typeof fallback !== 'string') {
            return fallback;
        }
        return fallback.replace(/\{([a-zA-Z0-9_]+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    }

    document.title = st('crediter_image.page_title', '⚖️ Atelier TASL : créditer une image');

    const ccDeedLang = (window.I18N && window.I18N.locale === 'de') ? 'de' : 'fr';
    const LICENSE_URLS = {
        'CC0': `https://creativecommons.org/publicdomain/zero/1.0/deed.${ccDeedLang}`,
        'CC BY': `https://creativecommons.org/licenses/by/4.0/deed.${ccDeedLang}`,
        'CC BY-SA': `https://creativecommons.org/licenses/by-sa/4.0/deed.${ccDeedLang}`,
        'CC BY-NC': `https://creativecommons.org/licenses/by-nc/4.0/deed.${ccDeedLang}`,
        'CC BY-NC-SA': `https://creativecommons.org/licenses/by-nc-sa/4.0/deed.${ccDeedLang}`,
        'CC BY-ND': `https://creativecommons.org/licenses/by-nd/4.0/deed.${ccDeedLang}`,
        'CC BY-NC-ND': `https://creativecommons.org/licenses/by-nc-nd/4.0/deed.${ccDeedLang}`
    };

    function normalizeLicenseCode(val) {
        const upper = (val || '')
            .trim()
            .toUpperCase()
            .replace(/\s+/g, ' ');
        if (!upper) {
            return '';
        }
        const noVer = upper
            .replace(/\b(1\.0|2\.0|2\.5|3\.0|4\.0)\b/g, '')
            .replace(/\b(INTERNATIONAL|UNIVERSAL)\b/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        if (noVer === 'CC0' || noVer === 'CC 0') {
            return 'CC0';
        }
        if (noVer === 'CC') {
            return 'CC';
        }
        if (noVer === 'DOMAINE PUBLIC' || noVer === 'PUBLIC DOMAIN' || noVer === 'GEMEINFREI') {
            return 'Domaine public';
        }
        if (noVer === 'AVEC AUTORISATION' || noVer === 'MIT ERLAUBNIS') {
            return 'Avec autorisation';
        }
        if (/^CC[\s-]*(BY)(?:[\s-]*(NC|ND|SA))*$/.test(noVer)) {
            const parts = noVer.replace(/^CC[\s-]*/, '').split(/[\s-]+/).filter(Boolean);
            return 'CC ' + parts.join('-');
        }
        return noVer;
    }

    function getLicenseDisplayLabel(code) {
        if (code === 'Domaine public') {
            return st('crediter_image.lic_public_domain_short', 'Domaine public');
        }
        if (code === 'Avec autorisation') {
            return st('crediter_image.lic_permission_short', 'Avec autorisation');
        }
        return code;
    }

    function buildChallengeImage(challenge) {
        const img = document.createElement('img');
        img.src = challenge.imageSrc;
        img.alt = st(challenge.altKey, challenge.imageAlt);
        img.loading = 'eager';
        img.decoding = 'async';
        return img;
    }

    const CHALLENGES = [
        {
            id: 'salamandre',
            topicKey: 'crediter_image.ch_salamandre_topic',
            topic: 'Exposé · Les amphibiens de Suisse',
            imageSrc: '../../assets/img/crediter/salamandre.webp',
            altKey: 'crediter_image.ch_salamandre_alt',
            imageAlt: 'Photographie d\'une salamandre tachetée sur une route forestière',
            fileHeading: 'File:Salamandre_tachetée.png',
            rawTitleKey: 'crediter_image.ch_salamandre_title',
            rawTitleField: 'Salamandre tachetée',
            expectedTitleKey: 'crediter_image.ch_salamandre_title',
            expectedTitle: 'Salamandre tachetée',
            acceptedTitles: ['salamandre tachetée', 'salamandre tachetee', 'salamandre', 'feuersalamander'],
            author: 'Paligui',
            url: 'https://commons.wikimedia.org/wiki/File:Salamandre_tachet%C3%A9e.png',
            dateKey: 'crediter_image.ch_salamandre_date',
            date: '31 juillet 2008',
            originNoteKey: 'crediter_image.origin_own_work',
            originNote: 'Travail personnel',
            camera: 'Nikon D5300',
            licenseCode: 'CC BY-SA',
            licenseFullKey: 'crediter_image.lic_full_by_sa',
            licenseFullText: 'Creative Commons Attribution – Partage dans les mêmes conditions'
        },
        {
            id: 'bresis',
            topicKey: 'crediter_image.ch_bresis_topic',
            topic: 'Exposé · Les châteaux au Moyen Âge',
            imageSrc: '../../assets/img/crediter/bresis.webp',
            altKey: 'crediter_image.ch_bresis_alt',
            imageAlt: 'Photographie des ruines du château-fort de Brésis dans la brume',
            fileHeading: 'File:Château-fort_en_ruines_de_Brésis.jpg',
            rawTitleKey: 'crediter_image.ch_bresis_title',
            rawTitleField: 'Ruines du château-fort de Brésis',
            expectedTitleKey: 'crediter_image.ch_bresis_title',
            expectedTitle: 'Ruines du château-fort de Brésis',
            acceptedTitles: [
                'ruines du château-fort de brésis',
                'ruines du chateau-fort de bresis',
                'château-fort en ruines de brésis',
                'chateau-fort en ruines de bresis',
                'château de brésis',
                'chateau de bresis',
                'ruines de brésis',
                'ruines de bresis',
                'ruine der burg brésis',
                'ruine der burg bresis',
                'burgruine brésis',
                'burgruine bresis'
            ],
            author: 'Dominique Robert',
            url: 'https://commons.wikimedia.org/wiki/File:Ch%C3%A2teau-fort_en_ruines_de_Br%C3%A9sis.jpg',
            dateKey: 'crediter_image.ch_bresis_date',
            date: '27 février 2020',
            originNoteKey: 'crediter_image.origin_own_work',
            originNote: 'Travail personnel',
            camera: 'Nikon Z 7',
            licenseCode: 'CC BY-SA',
            licenseFullKey: 'crediter_image.lic_full_by_sa',
            licenseFullText: 'Creative Commons Attribution – Partage dans les mêmes conditions'
        },
        {
            id: 'cervin',
            topicKey: 'crediter_image.ch_cervin_topic',
            topic: 'Exposé · Les sommets du Valais',
            imageSrc: '../../assets/img/crediter/cervin.webp',
            altKey: 'crediter_image.ch_cervin_alt',
            imageAlt: 'Photographie du Cervin enneigé vu depuis le Gornergrat à Zermatt',
            fileHeading: 'File:View_of_The_Matterhorn_from_Gornergrat_Railway.jpg',
            rawTitleKey: 'crediter_image.ch_cervin_title',
            rawTitleField: 'Le Cervin vu depuis le Gornergrat',
            expectedTitleKey: 'crediter_image.ch_cervin_title',
            expectedTitle: 'Le Cervin vu depuis le Gornergrat',
            acceptedTitles: [
                'le cervin vu depuis le gornergrat',
                'cervin vu depuis le gornergrat',
                'le cervin',
                'cervin',
                'matterhorn',
                'das matterhorn vom gornergrat aus',
                'das matterhorn vom gornergrat',
                'matterhorn vom gornergrat'
            ],
            author: 'Alarris2',
            url: 'https://commons.wikimedia.org/wiki/File:View_of_The_Matterhorn_from_Gornergrat_Railway.jpg',
            dateKey: 'crediter_image.ch_cervin_date',
            date: '14 mars 2022',
            originNoteKey: 'crediter_image.origin_own_work',
            originNote: 'Travail personnel',
            camera: 'Canon PowerShot SX730 HS',
            licenseCode: 'CC BY',
            licenseFullKey: 'crediter_image.lic_full_by',
            licenseFullText: 'Creative Commons Attribution'
        },
        {
            id: 'bouquetin',
            topicKey: 'crediter_image.ch_bouquetin_topic',
            topic: 'Exposé · La faune alpine',
            imageSrc: '../../assets/img/crediter/bouquetin.webp',
            altKey: 'crediter_image.ch_bouquetin_alt',
            imageAlt: 'Photographie de deux bouquetins des Alpes dressés sur des rochers dans le Mattertal en Valais',
            fileHeading: 'File:Ibex_fighting_in_the_Mattertal_in_Valais,_Switzerland.jpg',
            rawTitleKey: 'crediter_image.ch_bouquetin_title',
            rawTitleField: 'Bouquetins des Alpes dans le Mattertal',
            expectedTitleKey: 'crediter_image.ch_bouquetin_title',
            expectedTitle: 'Bouquetins des Alpes dans le Mattertal',
            acceptedTitles: [
                'bouquetins des alpes dans le mattertal',
                'bouquetin des alpes dans le mattertal',
                'bouquetins des alpes',
                'bouquetin des alpes',
                'bouquetin',
                'bouquetins',
                'alpensteinböcke im mattertal',
                'alpensteinbocke im mattertal',
                'alpensteinböcke',
                'alpensteinbocke',
                'steinböcke',
                'steinbocke'
            ],
            author: 'Jeffrey Pang',
            url: 'https://commons.wikimedia.org/wiki/File:Ibex_fighting_in_the_Mattertal_in_Valais,_Switzerland.jpg',
            dateKey: 'crediter_image.ch_bouquetin_date',
            date: '27 juin 2009',
            originNoteKey: 'crediter_image.origin_own_work',
            originNote: 'Travail personnel',
            camera: 'Canon EOS Rebel XSi',
            licenseCode: 'CC BY',
            licenseFullKey: 'crediter_image.lic_full_by',
            licenseFullText: 'Creative Commons Attribution'
        },
        {
            id: 'marmotte',
            topicKey: 'crediter_image.ch_marmotte_topic',
            topic: 'Exposé · Les animaux de montagne',
            imageSrc: '../../assets/img/crediter/marmotte.webp',
            altKey: 'crediter_image.ch_marmotte_alt',
            imageAlt: 'Photographie d\'une marmotte des Alpes posée sur une souche en bois',
            fileHeading: 'File:Marmota_marmota_in_Wild-_und_Wanderpark_Südliche_Weinstraße,_Silz,_2025.jpg',
            rawTitleField: 'Alpine marmot resting on a wooden stump in the mountains',
            rawTitleFixed: true,
            expectedTitleKey: 'crediter_image.ch_marmotte_title',
            expectedTitle: 'Marmotte des Alpes',
            acceptedTitles: [
                'marmotte des alpes',
                'marmotte',
                'une marmotte des alpes',
                'une marmotte',
                'marmotte des alpes sur une souche',
                'alpine marmot',
                'alpine marmot on a wooden stump',
                'alpine marmot resting on a wooden stump in the mountains',
                'marmot',
                'alpenmurmeltier',
                'murmeltier',
                'alpenmurmeltier auf einem baumstumpf'
            ],
            author: 'DimiTalen',
            url: 'https://commons.wikimedia.org/wiki/File:Marmota_marmota_in_Wild-_und_Wanderpark_S%C3%BCdliche_Weinstra%C3%9Fe,_Silz,_2025.jpg',
            dateKey: 'crediter_image.ch_marmotte_date',
            date: '21 août 2025',
            originNoteKey: 'crediter_image.origin_own_work',
            originNote: 'Travail personnel',
            camera: 'Nikon Z50 II',
            licenseCode: 'CC0',
            licenseFullKey: 'crediter_image.lic_full_cc0',
            licenseFullText: 'Creative Commons CC0 (Domaine public)'
        }
    ];

    function getLocalizedChallenge(ch) {
        return {
            topic: st(ch.topicKey, ch.topic),
            rawTitleField: ch.rawTitleFixed ? ch.rawTitleField : st(ch.rawTitleKey, ch.rawTitleField),
            expectedTitle: st(ch.expectedTitleKey, ch.expectedTitle),
            date: st(ch.dateKey, ch.date),
            originNote: st(ch.originNoteKey, ch.originNote),
            licenseFullText: st(ch.licenseFullKey, ch.licenseFullText)
        };
    }

    const QUIZ_QUESTIONS = [
        {
            qKey: 'crediter_image.quiz_q1',
            q: 'Léo veut retoucher une photo sous licence CC BY-NC-ND pour changer ses couleurs et l\'ajouter à son exposé. A-t-il le droit de la modifier ?',
            optKeys: ['crediter_image.quiz_q1_opt0', 'crediter_image.quiz_q1_opt1', 'crediter_image.quiz_q1_opt2'],
            options: ['Oui, toutes les licences CC permettent les modifications', 'Non, le sigle ND (No Derivatives) interdit toute modification', 'Oui, s\'il supprime le nom de l\'auteur'],
            correct: 1,
            explainKey: 'crediter_image.quiz_q1_explain',
            explain: 'Exact ! ND signifie « Pas de modification autorisée » : tu peux la montrer telle quelle en citant l\'auteur, mais pas la retoucher ni la découper.'
        },
        {
            qKey: 'crediter_image.quiz_q2',
            q: 'Léa copie une photo trouvée sur Google Images et écrit « Source : Google Images » sous son affiche. Est-ce correct ?',
            optKeys: ['crediter_image.quiz_q2_opt0', 'crediter_image.quiz_q2_opt1', 'crediter_image.quiz_q2_opt2'],
            options: ['Oui, c\'est là qu\'elle l\'a trouvée', 'Non, Google Images est un moteur de recherche, pas la source d\'origine', 'Oui, en 7H on peut écrire Google'],
            correct: 1,
            explainKey: 'crediter_image.quiz_q2_explain',
            explain: 'Bravo ! Google Images ne crée ni n\'héberge les photos. Il faut cliquer jusqu\'au site d\'origine (ex. Wikimedia Commons) et copier sa véritable adresse URL.'
        },
        {
            qKey: 'crediter_image.quiz_q3',
            q: 'Un élève trouve une image sous licence CC BY-SA et l\'intègre dans un document partagé sur le site de l\'école. Quelle obligation supplémentaire impose « SA » ?',
            optKeys: ['crediter_image.quiz_q3_opt0', 'crediter_image.quiz_q3_opt1', 'crediter_image.quiz_q3_opt2'],
            options: ['Aucune, il suffit de citer l\'auteur', 'Il doit partager son nouveau document modifié sous la même licence CC BY-SA', 'Il doit payer une taxe commerciale'],
            correct: 1,
            explainKey: 'crediter_image.quiz_q3_explain',
            explain: 'Parfait ! SA (Share Alike) signifie « Partage dans les mêmes conditions » : si l\'on modifie ou intègre l\'œuvre, le résultat doit garder la même licence.'
        },
        {
            qKey: 'crediter_image.quiz_q4',
            q: 'Dans un exposé de 8H, un élève écrit simplement « Licence : CC ». Pourquoi son enseignant lui demande-t-il de corriger ?',
            optKeys: ['crediter_image.quiz_q4_opt0', 'crediter_image.quiz_q4_opt1', 'crediter_image.quiz_q4_opt2'],
            options: ['Parce que « CC » ne suffit pas : il existe plusieurs licences très différentes (CC0, CC BY-SA, CC BY-NC-ND…)', 'Parce que Creative Commons est interdit à l\'école', 'Parce qu\'il faut écrire « Copyright » à la place'],
            correct: 0,
            explainKey: 'crediter_image.quiz_q4_explain',
            explain: 'Bien vu ! Entre CC0 (domaine public) et CC BY-NC-ND (très restrictive), les droits changent du tout au tout. Il faut toujours nommer la licence précise.'
        },
        {
            qKey: 'crediter_image.quiz_q5',
            q: 'En Suisse, tu utilises une image protégée (sans licence libre) pour un exposé montré uniquement à ta classe. As-tu le droit de la publier ensuite sur le site public de l\'école ?',
            optKeys: ['crediter_image.quiz_q5_opt0', 'crediter_image.quiz_q5_opt1', 'crediter_image.quiz_q5_opt2'],
            options: ['Oui, tout ce qu\'on fait à l\'école peut être publié sur Internet', 'Non : en classe fermée c\'est permis pour apprendre, mais sur un site public il faut une image libre ou l\'autorisation (et toujours citer !)', 'Oui, si on enlève le nom de l\'auteur'],
            correct: 1,
            explainKey: 'crediter_image.quiz_q5_explain',
            explain: 'Exact ! En Suisse, l\'école autorise l\'usage d\'images dans le cadre fermé de la classe. Dès qu\'on publie à l\'extérieur (site web, affiche publique), il faut une image sous licence libre (comme Creative Commons) ou une autorisation.'
        }
    ];

    // --- STATE ---
    let activeTab = 'mode7h'; // 'mode7h' | 'mode8h' | 'decryptor' | 'generator'
    let practiceGrade = '7H'; // '7H' | '8H'
    let currentChallengeIdx = 0;
    const solvedSet = { '7H': new Set(), '8H': new Set() };
    let streak = 0;
    let activeClipboard = null;

    let ccBricks = { BY: true, SA: true, NC: false, ND: false, isCC0: false };
    let quizIdx = 0;
    let quizScore = 0;
    let quizAnswered = false;

    // --- DOM ELEMENTS ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const panelPractice = document.getElementById('panel-practice');
    const panelDecryptor = document.getElementById('panel-decryptor');

    const practiceGoalTitle = document.getElementById('practice-goal-title');
    const practiceGoalDesc = document.getElementById('practice-goal-desc');
    const slideModePill = document.getElementById('slide-mode-pill');
    const challengeProgressPill = document.getElementById('challenge-progress-pill');
    const challengeSwitcher = document.getElementById('challenge-switcher');
    const completionBanner = document.getElementById('practice-completion-banner');
    const completionBannerTitle = document.getElementById('completion-banner-title');
    const completionBannerDesc = document.getElementById('completion-banner-desc');
    const btnCompletionNextMode = document.getElementById('btn-completion-next-mode');
    const completionNextModeLabel = document.getElementById('completion-next-mode-label');
    const btnCompletionGenerator = document.getElementById('btn-completion-generator');
    const btnCompletionReplay = document.getElementById('btn-completion-replay');

    const wikiUrlBtn = document.getElementById('wiki-url-btn');
    const wikiUrlText = document.getElementById('wiki-url-text');
    const wikiIndexLabel = document.getElementById('wiki-index-label');
    const wikiFileHeading = document.getElementById('wiki-file-heading');
    const wikiMediaContainer = document.getElementById('wiki-media-container');
    const wikiDescText = document.getElementById('wiki-desc-text');
    const wikiDateText = document.getElementById('wiki-date-text');
    const wikiOriginText = document.getElementById('wiki-origin-text');
    const wikiAuthorText = document.getElementById('wiki-author-text');
    const wikiCameraText = document.getElementById('wiki-camera-text');
    const wikiCcBadge = document.getElementById('wiki-cc-badge');
    const wikiLicenseText = document.getElementById('wiki-license-text');

    const slideTopicLabel = document.getElementById('slide-topic-label');
    const slideMediaContainer = document.getElementById('slide-media-container');
    const liveCaptionPreview = document.getElementById('live-caption-preview');

    const clipboardBanner = document.getElementById('clipboard-banner');
    const clipboardBannerText = document.getElementById('clipboard-banner-text');
    const btnClearClipboard = document.getElementById('btn-clear-clipboard');

    const groupTitle = document.getElementById('group-input-title');
    const groupLicense = document.getElementById('group-input-license');
    const inputTitle = document.getElementById('input-title');
    const inputAuthor = document.getElementById('input-author');
    const inputSource = document.getElementById('input-source');
    const inputLicense = document.getElementById('input-license');
    const practiceInputs = [inputTitle, inputAuthor, inputSource, inputLicense];
    const practiceFeedback = document.getElementById('practice-feedback');
    const btnNextChallenge = document.getElementById('btn-next-challenge');
    const btnClearForm = document.getElementById('btn-clear-form');
    const practiceForm = document.getElementById('tasl-practice-form');

    // --- HELPERS ---
    function normalizeText(str) {
        return (str || '')
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ');
    }

    const TITLE_TRAP_TOKENS = ['wikimedia', 'commons', 'nikon', 'canon', 'creativecommons'];

    const TITLE_SUBJECT_RULES = {
        salamandre: (tokens) => tokens.some((t) => /^salamandres?$/.test(t) || t.includes('salamander')),
        bresis: (tokens) => {
            if (tokens.includes('bresis')) {
                return true;
            }
            const hasBuilding = tokens.some((t) => ['chateau', 'chateaux', 'burg', 'burgruine', 'schloss', 'castle', 'forteresse'].includes(t));
            const hasContext = tokens.some((t) => ['ruine', 'ruines', 'ruined', 'fort', 'medieval', 'medievale', 'brume', 'nebel', 'mist'].includes(t));
            return hasBuilding && hasContext;
        },
        cervin: (tokens) => tokens.some((t) => t === 'cervin' || t.includes('matterhorn')),
        bouquetin: (tokens) => tokens.some((t) => t.startsWith('bouquetin') || t.includes('steinbock') || t === 'ibex' || t === 'ibexes'),
        marmotte: (tokens) => tokens.some((t) => /^(marmotte|marmottes|marmot|marmots)$/.test(t) || t.includes('murmeltier'))
    };

    function tokenizeTitle(str) {
        const cleaned = normalizeText(str)
            .replace(/[’'`´_-]/g, ' ')
            .replace(/[^a-z0-9\s]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        return cleaned ? cleaned.split(' ') : [];
    }

    function hasFilenameOrUrlTrap(rawTitle, normTitle, challenge) {
        return (
            rawTitle.includes('_') ||
            normTitle.startsWith('file:') ||
            /\.(jpe?g|png|webp|gif|svg)\b/.test(normTitle) ||
            normTitle.includes('%c3') ||
            normTitle.includes('http://') ||
            normTitle.includes('https://') ||
            normTitle.includes('commons.wikimedia') ||
            normTitle === normalizeText(challenge.camera)
        );
    }

    function isTitleValidForChallenge(rawTitle, normTitle, challenge) {
        if (challenge.acceptedTitles.includes(normTitle)) {
            return true;
        }
        const tokens = tokenizeTitle(rawTitle);
        if (tokens.length === 0 || tokens.length > 18) {
            return false;
        }
        if (tokens.some((t) => TITLE_TRAP_TOKENS.includes(t))) {
            return false;
        }
        if (normTitle === normalizeText(challenge.author)) {
            return false;
        }
        const matcher = TITLE_SUBJECT_RULES[challenge.id];
        if (!matcher || !matcher(tokens)) {
            return false;
        }
        // Rejeter si le titre mentionne clairement le sujet distinct d'une autre fiche
        for (const otherId of Object.keys(TITLE_SUBJECT_RULES)) {
            if (otherId !== challenge.id && TITLE_SUBJECT_RULES[otherId](tokens)) {
                return false;
            }
        }
        return true;
    }

    function normalizeUrl(url) {
        const clean = (url || '').trim();
        let decoded = clean;
        try {
            decoded = decodeURIComponent(clean);
        } catch (e) {
            decoded = clean;
        }
        return decoded
            .toLowerCase()
            .replace(/^https?:\/\//, '')
            .replace(/^www\./, '')
            .replace(/\/+$/, '');
    }

    function notifyToast(msg, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type || 'info');
        }
    }

    function triggerSound(kind) {
        if (typeof window.playSound === 'function') {
            window.playSound(kind);
        }
    }

    function clearElement(el) {
        if (el) {
            el.replaceChildren();
        }
    }

    // --- TAB SWITCHING ---
    function switchTab(tabName) {
        activeTab = tabName;
        tabBtns.forEach((btn) => {
            const isMatch = btn.dataset.tab === tabName;
            btn.classList.toggle('active', isMatch);
            btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });

        panelPractice.classList.remove('active');
        panelDecryptor.classList.remove('active');

        if (tabName === 'mode7h' || tabName === 'mode8h') {
            practiceGrade = tabName === 'mode7h' ? '7H' : '8H';
            panelPractice.classList.add('active');
            renderChallenge(currentChallengeIdx);
        } else if (tabName === 'decryptor') {
            panelDecryptor.classList.add('active');
        }
        triggerSound('click');
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });

    // --- PRACTICE MODE (7H & 8H) ---
    function getWikiPickElements() {
        return [
            wikiUrlBtn,
            document.getElementById('wiki-field-filename'),
            document.getElementById('wiki-field-title'),
            document.getElementById('wiki-field-date'),
            document.getElementById('wiki-field-origin'),
            document.getElementById('wiki-field-author'),
            document.getElementById('wiki-field-camera'),
            document.getElementById('wiki-field-license')
        ].filter(Boolean);
    }

    function updateClipboardUI() {
        if (activeClipboard !== null) {
            const preview = activeClipboard.length > 48
                ? activeClipboard.slice(0, 45) + '…'
                : activeClipboard;
            clipboardBanner.classList.add('has-clip');
            clearElement(clipboardBannerText);
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'clipboard');
            const span = document.createElement('span');
            span.textContent = st('crediter_image.clipboard_copied_preview', 'Copié : « {preview} » — Clique sur un champ ci-dessous pour coller', { preview });
            clipboardBannerText.appendChild(icon);
            clipboardBannerText.appendChild(span);
            btnClearClipboard.style.display = 'inline-flex';
            practiceInputs.forEach((inp) => {
                inp.classList.add('paste-ready');
            });
        } else {
            clipboardBanner.classList.remove('has-clip');
            clearElement(clipboardBannerText);
            const icon = document.createElement('i');
            icon.setAttribute('data-fa', 'clipboard');
            const span = document.createElement('span');
            span.textContent = st('crediter_image.clipboard_empty', 'Clique sur une information à gauche pour la copier.');
            clipboardBannerText.appendChild(icon);
            clipboardBannerText.appendChild(span);
            btnClearClipboard.style.display = 'none';
            practiceInputs.forEach((inp) => {
                inp.classList.remove('paste-ready');
            });
            getWikiPickElements().forEach((el) => {
                el.classList.remove('copied-active');
            });
        }
        window.fa?.createIcons?.(clipboardBanner);
    }

    function setActiveClipboard(value, sourceBtn) {
        activeClipboard = String(value || '').trim();
        getWikiPickElements().forEach((el) => {
            el.classList.toggle('copied-active', el === sourceBtn);
        });
        updateClipboardUI();
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(activeClipboard).catch(() => { });
        }
        triggerSound('click');
        notifyToast(st('crediter_image.toast_copied_left', 'Copié ! Clique maintenant sur un champ à droite pour coller.'), 'info');
    }

    function updateCompletionBanner() {
        const done = solvedSet[practiceGrade].size;
        const total = CHALLENGES.length;
        if (challengeProgressPill) {
            challengeProgressPill.textContent = st('crediter_image.progress_count', '{done} / {total} réussies', { done, total });
        }
        if (!completionBanner) {
            return;
        }
        const allSolved = done >= total;
        completionBanner.classList.toggle('visible', allSolved);
        if (!allSolved) {
            return;
        }
        const is7H = practiceGrade === '7H';
        completionBannerTitle.textContent = is7H
            ? st('crediter_image.completion_title_7h', '🎉 Mission 7H accomplie ! {done} / {total} images créditées !', { done, total })
            : st('crediter_image.completion_title_8h', '🏆 Mission 8H accomplie ! {done} / {total} crédits TASL parfaits !', { done, total });
        completionBannerDesc.textContent = is7H
            ? st('crediter_image.completion_desc_7h', 'Bravo ! Tu maîtrises auteur + source. Tu peux passer au mode 8H ou préparer ton vrai exposé.')
            : st('crediter_image.completion_desc_8h', 'Bravo ! Tu maîtrises les 4 éléments TASL. Tu peux maintenant générer les crédits de ton exposé.');
        btnCompletionNextMode.style.display = is7H ? 'inline-flex' : 'none';
        completionNextModeLabel.textContent = st('crediter_image.btn_goto_8h', 'Passer au mode 8H (TASL)');
        if (btnCompletionGenerator) {
            const langSuffix = (window.I18N && window.I18N.locale === 'de') ? '&lang=de' : '';
            btnCompletionGenerator.setAttribute('href', `generateur_legendes.html?format=${practiceGrade}${langSuffix}`);
        }
    }

    function renderChallengeSwitcher() {
        clearElement(challengeSwitcher);
        CHALLENGES.forEach((ch, idx) => {
            const loc = getLocalizedChallenge(ch);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'chal-dot-btn';
            if (idx === currentChallengeIdx) {
                btn.classList.add('active');
            }
            if (solvedSet[practiceGrade].has(ch.id)) {
                btn.classList.add('solved');
            }
            btn.textContent = String(idx + 1);
            btn.setAttribute('aria-label', st('crediter_image.challenge_btn_aria', 'Image {num} : {title}', { num: idx + 1, title: loc.expectedTitle }));
            btn.addEventListener('click', () => {
                renderChallenge(idx);
                triggerSound('click');
            });
            challengeSwitcher.appendChild(btn);
        });
        updateCompletionBanner();
    }

    function resetFormInputs() {
        inputTitle.value = '';
        inputAuthor.value = '';
        inputSource.value = '';
        inputLicense.value = '';
        activeClipboard = null;
        practiceFeedback.className = 'feedback-box';
        practiceFeedback.textContent = '';
        btnNextChallenge.style.display = 'none';
        updateClipboardUI();
        updateLivePreview();
    }

    function renderChallenge(idx) {
        currentChallengeIdx = idx;
        const ch = CHALLENGES[idx];
        const loc = getLocalizedChallenge(ch);
        const is8H = practiceGrade === '8H';

        if (is8H) {
            practiceGoalTitle.textContent = st('crediter_image.goal_title_8h', 'Mission 8H : méthode TASL complète (T + A + S + L)');
            practiceGoalDesc.textContent = st('crediter_image.goal_desc_8h', 'En 8H, crédite l\'image avec les 4 éléments : titre + auteur + source + licence.');
            slideModePill.textContent = st('crediter_image.slide_pill_8h', '8H · TASL complet');
            groupTitle.style.display = 'flex';
            groupLicense.style.display = 'flex';
        } else {
            practiceGoalTitle.textContent = st('crediter_image.goal_title_7h', 'Mission 7H : auteur + source');
            practiceGoalDesc.textContent = st('crediter_image.goal_desc_7h', 'En 7H, crédite l\'image avec l\'auteur et la source (le titre et la licence restent optionnels à ce stade).');
            slideModePill.textContent = st('crediter_image.slide_pill_7h', '7H · Auteur + source');
            groupTitle.style.display = 'none';
            groupLicense.style.display = 'none';
        }

        wikiUrlText.textContent = ch.url;
        wikiIndexLabel.textContent = st('crediter_image.wiki_index', 'Image {idx} / {total}', { idx: idx + 1, total: CHALLENGES.length });
        wikiFileHeading.textContent = ch.fileHeading;
        wikiDescText.textContent = loc.rawTitleField;
        wikiDateText.textContent = loc.date;
        wikiOriginText.textContent = loc.originNote;
        wikiAuthorText.textContent = ch.author;
        wikiCameraText.textContent = ch.camera;
        wikiCcBadge.textContent = ch.licenseCode;
        wikiLicenseText.textContent = loc.licenseFullText;

        clearElement(wikiMediaContainer);
        wikiMediaContainer.appendChild(buildChallengeImage(ch));
        slideTopicLabel.textContent = loc.topic;
        clearElement(slideMediaContainer);
        slideMediaContainer.appendChild(buildChallengeImage(ch));

        resetFormInputs();
        renderChallengeSwitcher();
    }

    function normalizeHttpUrl(rawUrl) {
        const trimmed = (rawUrl || '').trim();
        if (!trimmed) {
            return '';
        }
        if (/^https?:\/\//i.test(trimmed)) {
            return trimmed;
        }
        if (/^[a-z0-9.-]+\.[a-z]{2,}(?:\/|$)/i.test(trimmed)) {
            return 'https://' + trimmed;
        }
        return '';
    }

    function getSourceLabelFromUrl(resolvedUrl) {
        try {
            const host = new URL(resolvedUrl).hostname.replace(/^www\./, '').toLowerCase();
            if (host === 'commons.wikimedia.org') {
                return 'Wikimedia Commons';
            }
            return host || 'Source';
        } catch (e) {
            return 'Source';
        }
    }

    function renderFormattedCaption(targetEl, titleVal, authorVal, sourceVal, licenseVal, isFullTasl) {
        clearElement(targetEl);
        const hasAuthor = Boolean((authorVal || '').trim());
        const hasSource = Boolean((sourceVal || '').trim());
        const hasTitle = Boolean((titleVal || '').trim());
        const normalizedLic = normalizeLicenseCode(licenseVal);
        const hasLic = Boolean(normalizedLic);

        if (!hasAuthor && !hasSource && (!isFullTasl || (!hasTitle && !hasLic))) {
            targetEl.textContent = st('crediter_image.preview_placeholder', 'Aperçu de la légende sous ton image…');
            return;
        }

        const resolvedUrl = normalizeHttpUrl(sourceVal);
        const imgPrefix = st('crediter_image.caption_image_prefix', 'Image :');
        const srcPrefix = st('crediter_image.caption_source_prefix', 'Source :');
        const byWord = st('crediter_image.caption_by_word', 'par');
        const phAuthor = st('crediter_image.caption_ph_author', '[Auteur ?]');
        const phSource = st('crediter_image.caption_ph_source', '[Source ?]');
        const phTitle = st('crediter_image.caption_ph_title', '[Titre ?]');
        const phLicense = st('crediter_image.caption_ph_license', '[Licence ?]');

        if (!isFullTasl) {
            const spanAuthor = document.createElement('span');
            spanAuthor.textContent = imgPrefix + ' ' + (hasAuthor ? authorVal.trim() : phAuthor) + ' · ' + srcPrefix + ' ';
            targetEl.appendChild(spanAuthor);

            if (resolvedUrl) {
                const link = document.createElement('a');
                link.href = resolvedUrl;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.textContent = getSourceLabelFromUrl(resolvedUrl);
                targetEl.appendChild(link);
            } else {
                const spanSrc = document.createElement('span');
                spanSrc.textContent = hasSource ? sourceVal.trim() : phSource;
                targetEl.appendChild(spanSrc);
            }
            return;
        }

        // 8H TASL format: [Titre](Source) par Auteur · Source : [SourceLabel](Source) · [Licence](LicUrl)
        if (resolvedUrl && hasTitle) {
            const linkTitle = document.createElement('a');
            linkTitle.href = resolvedUrl;
            linkTitle.target = '_blank';
            linkTitle.rel = 'noopener noreferrer';
            linkTitle.textContent = titleVal.trim();
            targetEl.appendChild(linkTitle);
        } else {
            const spanT = document.createElement('span');
            spanT.textContent = hasTitle ? titleVal.trim() : phTitle;
            targetEl.appendChild(spanT);
        }

        const spanMid = document.createElement('span');
        spanMid.textContent = ' ' + byWord + ' ' + (hasAuthor ? authorVal.trim() : phAuthor) + ' · ' + srcPrefix + ' ';
        targetEl.appendChild(spanMid);

        if (resolvedUrl) {
            const linkSrc = document.createElement('a');
            linkSrc.href = resolvedUrl;
            linkSrc.target = '_blank';
            linkSrc.rel = 'noopener noreferrer';
            linkSrc.textContent = getSourceLabelFromUrl(resolvedUrl);
            targetEl.appendChild(linkSrc);
        } else {
            const spanSrc = document.createElement('span');
            spanSrc.textContent = hasSource ? sourceVal.trim() : phSource;
            targetEl.appendChild(spanSrc);
        }

        const spanDot = document.createElement('span');
        spanDot.textContent = ' · ';
        targetEl.appendChild(spanDot);

        const licDisplay = hasLic ? getLicenseDisplayLabel(normalizedLic) : phLicense;
        const licUrl = LICENSE_URLS[normalizedLic];
        if (licUrl) {
            const linkLic = document.createElement('a');
            linkLic.href = licUrl;
            linkLic.target = '_blank';
            linkLic.rel = 'noopener noreferrer';
            linkLic.textContent = licDisplay;
            targetEl.appendChild(linkLic);
        } else {
            const spanLic = document.createElement('span');
            spanLic.textContent = licDisplay;
            targetEl.appendChild(spanLic);
        }
    }

    function updateLivePreview() {
        renderFormattedCaption(
            liveCaptionPreview,
            inputTitle.value,
            inputAuthor.value,
            inputSource.value,
            inputLicense.value,
            practiceGrade === '8H'
        );
    }

    practiceInputs.forEach((el) => {
        el.addEventListener('input', updateLivePreview);
        el.addEventListener('click', () => {
            if (activeClipboard === null) {
                return;
            }
            el.value = activeClipboard;
            activeClipboard = null;
            updateClipboardUI();
            el.classList.add('pasted-flash');
            setTimeout(() => {
                el.classList.remove('pasted-flash');
            }, 450);
            updateLivePreview();
            triggerSound('click');
        });
    });

    btnClearClipboard.addEventListener('click', () => {
        activeClipboard = null;
        updateClipboardUI();
        triggerSound('click');
    });

    // Copy-on-click for ALL elements on the simulated Wikimedia Commons sheet
    wikiUrlBtn.addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(ch.url, e.currentTarget);
    });

    document.getElementById('wiki-field-filename').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(ch.fileHeading, e.currentTarget);
    });

    document.getElementById('wiki-field-title').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(getLocalizedChallenge(ch).rawTitleField, e.currentTarget);
    });

    document.getElementById('wiki-field-date').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(getLocalizedChallenge(ch).date, e.currentTarget);
    });

    document.getElementById('wiki-field-origin').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(getLocalizedChallenge(ch).originNote, e.currentTarget);
    });

    document.getElementById('wiki-field-author').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(ch.author, e.currentTarget);
    });

    document.getElementById('wiki-field-camera').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(ch.camera, e.currentTarget);
    });

    document.getElementById('wiki-field-license').addEventListener('click', (e) => {
        const ch = CHALLENGES[currentChallengeIdx];
        setActiveClipboard(ch.licenseCode, e.currentTarget);
    });

    // Validation Engine (exported for testing)
    function evaluateSubmission(grade, challenge, values) {
        const issues = [];
        const loc = getLocalizedChallenge(challenge);
        const authorVal = (values.author || '').trim();
        const sourceVal = (values.source || '').trim();
        const titleVal = (values.title || '').trim();
        const rawLicenseVal = (values.license || '').trim();
        const licenseVal = normalizeLicenseCode(rawLicenseVal);

        // Author check
        if (!authorVal) {
            issues.push(st('crediter_image.err_author_empty', 'Indique le nom ou le pseudonyme de l\'auteur (A).'));
        } else if (normalizeText(authorVal) === normalizeText(challenge.camera)) {
            issues.push(st('crediter_image.err_author_camera', 'Tu as indiqué le modèle d\'appareil photo ({camera}) au lieu de l\'auteur !', { camera: challenge.camera }));
        } else if (
            normalizeText(authorVal).includes('wikimedia') ||
            normalizeText(authorVal) === 'travail personnel' ||
            normalizeText(authorVal) === 'eigenes werk'
        ) {
            issues.push(st('crediter_image.err_author_invalid', '« {val} » n\'est pas l\'auteur de l\'image. Regarde la ligne « Auteur » de la fiche.', { val: authorVal }));
        } else if (normalizeText(authorVal) !== normalizeText(challenge.author)) {
            issues.push(st('crediter_image.err_author_mismatch', 'L\'auteur attendu pour cette fiche est « {author} ».', { author: challenge.author }));
        }

        // Source check
        const normSourceTxt = normalizeText(sourceVal);
        if (!sourceVal) {
            issues.push(st('crediter_image.err_source_empty', 'Indique l\'adresse URL source (S) où l\'on peut retrouver l\'image.'));
        } else if (normSourceTxt.includes('google')) {
            issues.push(st('crediter_image.err_source_google', '« Google Images » est un moteur de recherche, jamais la vraie source ! Utilise l\'adresse URL de Wikimedia Commons.'));
        } else if (
            normSourceTxt === 'travail personnel' ||
            normSourceTxt === 'eigenes werk' ||
            normSourceTxt === 'internet' ||
            normSourceTxt === 'wikipedia' ||
            normSourceTxt === 'wikipédia' ||
            sourceVal.startsWith('File:')
        ) {
            issues.push(st('crediter_image.err_source_incomplete', '« {val} » ne permet pas de retrouver l\'image : utilise l\'adresse URL complète commençant par https://commons.wikimedia.org/…', { val: sourceVal }));
        } else if (normalizeUrl(sourceVal) !== normalizeUrl(challenge.url)) {
            issues.push(st('crediter_image.err_source_mismatch', 'L\'URL source ne correspond pas à la barre d\'adresse de cette fiche Wikimedia Commons.'));
        }

        if (grade === '8H') {
            // Title check
            const normTitle = normalizeText(titleVal);
            if (!titleVal) {
                issues.push(st('crediter_image.err_title_empty', 'En 8H, ajoute un titre clair (T) pour l\'œuvre.'));
            } else if (hasFilenameOrUrlTrap(titleVal, normTitle, challenge)) {
                issues.push(st('crediter_image.err_title_filename', 'Évite les noms de fichier ou extensions (.jpg/.png) : écris un titre propre et lisible.'));
            } else if (!isTitleValidForChallenge(titleVal, normTitle, challenge)) {
                issues.push(st('crediter_image.err_title_mismatch', 'Précise clairement le sujet de l\'image (par exemple : « {title} »).', { title: loc.expectedTitle }));
            }

            // License check (versionless)
            if (!rawLicenseVal) {
                issues.push(st('crediter_image.err_license_empty', 'En 8H, indique la licence précise (L).'));
            } else if (
                licenseVal === 'CC' ||
                normalizeText(rawLicenseVal) === 'libre de droits' ||
                normalizeText(rawLicenseVal) === 'lizenzfrei'
            ) {
                issues.push(st('crediter_image.err_license_generic', '« {val} » ne suffit pas ! Il faut préciser la licence exacte (ici : {lic}).', { val: rawLicenseVal, lic: challenge.licenseCode }));
            } else if (licenseVal !== challenge.licenseCode) {
                issues.push(st('crediter_image.err_license_mismatch', 'La licence indiquée sur la fiche Wikimedia est « {lic} ».', { lic: challenge.licenseCode }));
            }
        }

        return {
            ok: issues.length === 0,
            issues
        };
    }

    practiceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const ch = CHALLENGES[currentChallengeIdx];
        const result = evaluateSubmission(practiceGrade, ch, {
            title: inputTitle.value,
            author: inputAuthor.value,
            source: inputSource.value,
            license: inputLicense.value
        });

        clearElement(practiceFeedback);
        if (result.ok) {
            const wasAlreadyAllSolved = solvedSet[practiceGrade].size >= CHALLENGES.length;
            practiceFeedback.className = 'feedback-box success visible';
            const strong = document.createElement('strong');
            strong.textContent = practiceGrade === '7H'
                ? st('crediter_image.ok_title_7h', 'Bravo ! Ton crédit 7H (auteur + source) est impeccable !')
                : st('crediter_image.ok_title_8h', 'Excellent travail ! Ton crédit TASL complet (8H) est parfait !');
            practiceFeedback.appendChild(strong);
            const p = document.createElement('p');
            p.style.margin = '6px 0 0 0';
            p.textContent = st('crediter_image.ok_desc', 'Cette image peut maintenant illustrer ton exposé en respectant le travail de {author}.', { author: ch.author });
            practiceFeedback.appendChild(p);

            solvedSet[practiceGrade].add(ch.id);
            streak++;
            renderChallengeSwitcher();
            btnNextChallenge.style.display = 'inline-flex';
            triggerSound('success');
            if (!wasAlreadyAllSolved && solvedSet[practiceGrade].size === CHALLENGES.length && typeof window.launchConfetti === 'function') {
                window.launchConfetti();
            }
            if (typeof window.handleStreakCelebration === 'function') {
                window.handleStreakCelebration(streak, false, solvedSet[practiceGrade].size);
            }
        } else {
            practiceFeedback.className = 'feedback-box error visible';
            const strong = document.createElement('strong');
            strong.textContent = st('crediter_image.err_heading', 'Pas tout à fait ! Vérifie ces points :');
            practiceFeedback.appendChild(strong);
            const ul = document.createElement('ul');
            ul.style.margin = '6px 0 0 18px';
            result.issues.forEach((msg) => {
                const li = document.createElement('li');
                li.textContent = msg;
                ul.appendChild(li);
            });
            practiceFeedback.appendChild(ul);
            streak = 0;
            triggerSound('error');
        }
    });

    btnNextChallenge.addEventListener('click', () => {
        const nextIdx = (currentChallengeIdx + 1) % CHALLENGES.length;
        renderChallenge(nextIdx);
        triggerSound('click');
    });

    btnClearForm.addEventListener('click', () => {
        resetFormInputs();
        triggerSound('click');
    });

    btnCompletionNextMode.addEventListener('click', () => {
        switchTab('mode8h');
    });

    btnCompletionReplay.addEventListener('click', () => {
        solvedSet[practiceGrade].clear();
        renderChallenge(0);
        triggerSound('click');
    });

    // --- TAB 3 : DECRYPTOR & QUIZ ---
    const presetCcBtns = document.querySelectorAll('.preset-cc-btn');
    const brickBtns = document.querySelectorAll('.brick-btn');
    const ccActiveSummary = document.getElementById('cc-active-summary');
    const ccRightsList = document.getElementById('cc-rights-list');

    function computeCcRights(bricks) {
        if (bricks.isCC0) {
            return {
                code: st('crediter_image.cc0_summary', 'CC0 (Domaine public)'),
                citeAuthor: { status: 'no', text: st('crediter_image.cc0_cite', 'Attribution non obligatoire (mais recommandée par courtoisie)') },
                modify: { status: 'yes', text: st('crediter_image.cc0_modify', 'Modifications & retouches autorisées') },
                commercial: { status: 'yes', text: st('crediter_image.cc0_comm', 'Usage commercial autorisé') },
                shareAlike: { status: 'no', text: st('crediter_image.cc0_sa', 'Pas d\'obligation de conserver la même licence') }
            };
        }
        const parts = ['CC'];
        if (bricks.BY) { parts.push('BY'); }
        if (bricks.NC) { parts.push('NC'); }
        if (bricks.ND) { parts.push('ND'); }
        else if (bricks.SA) { parts.push('SA'); }

        return {
            code: parts.join(parts.length > 1 ? '-' : '').replace('CC-', 'CC '),
            citeAuthor: bricks.BY
                ? { status: 'req', text: st('crediter_image.cc_by_req', 'Citer l\'auteur obligatoire (BY)') }
                : { status: 'no', text: st('crediter_image.cc_by_free', 'Attribution libre') },
            modify: bricks.ND
                ? { status: 'no', text: st('crediter_image.cc_nd_no', 'Aucune modification autorisée (ND)') }
                : { status: 'yes', text: st('crediter_image.cc_nd_yes', 'Modifications & découpages autorisés') },
            commercial: bricks.NC
                ? { status: 'no', text: st('crediter_image.cc_nc_no', 'Pas d\'utilisation commerciale (NC)') }
                : { status: 'yes', text: st('crediter_image.cc_nc_yes', 'Usage commercial autorisé') },
            shareAlike: (!bricks.ND && bricks.SA)
                ? { status: 'req', text: st('crediter_image.cc_sa_req', 'Si modifié, repartager sous la même licence (SA)') }
                : { status: 'no', text: st('crediter_image.cc_sa_free', 'Pas d\'obligation de partage à l\'identique') }
        };
    }

    function renderCcDecryptor() {
        if (ccBricks.ND && ccBricks.SA) {
            ccBricks.SA = false;
        }
        brickBtns.forEach((btn) => {
            const key = btn.dataset.brick;
            const active = !ccBricks.isCC0 && Boolean(ccBricks[key]);
            btn.classList.toggle('active', active);
        });

        const res = computeCcRights(ccBricks);
        ccActiveSummary.textContent = st('crediter_image.cc_active_prefix', 'Licence active : {code}', { code: res.code });

        presetCcBtns.forEach((pBtn) => {
            const target = pBtn.dataset.cc;
            pBtn.classList.toggle('active', res.code.startsWith(target) && (target !== 'CC BY' || res.code === 'CC BY'));
        });

        clearElement(ccRightsList);
        const rows = [
            { badge: res.citeAuthor.status === 'req' ? st('crediter_image.badge_req', 'OBLIGATOIRE') : st('crediter_image.badge_free', 'LIBRE'), cls: res.citeAuthor.status, label: res.citeAuthor.text },
            { badge: res.modify.status === 'yes' ? st('crediter_image.badge_yes', 'OUI') : st('crediter_image.badge_no', 'NON'), cls: res.modify.status, label: res.modify.text },
            { badge: res.commercial.status === 'yes' ? st('crediter_image.badge_yes', 'OUI') : st('crediter_image.badge_no', 'NON'), cls: res.commercial.status, label: res.commercial.text },
            { badge: res.shareAlike.status === 'req' ? st('crediter_image.badge_sa', 'MÊME LICENCE') : st('crediter_image.badge_free', 'LIBRE'), cls: res.shareAlike.status, label: res.shareAlike.text }
        ];

        rows.forEach((r) => {
            const div = document.createElement('div');
            div.className = 'right-item';
            const badge = document.createElement('span');
            badge.className = 'right-status ' + r.cls;
            badge.textContent = r.badge;
            const txt = document.createElement('span');
            txt.textContent = r.label;
            div.appendChild(badge);
            div.appendChild(txt);
            ccRightsList.appendChild(div);
        });
    }

    presetCcBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const cc = btn.dataset.cc;
            if (cc === 'CC0') {
                ccBricks = { BY: false, SA: false, NC: false, ND: false, isCC0: true };
            } else {
                ccBricks = {
                    BY: cc.includes('BY'),
                    SA: cc.includes('SA'),
                    NC: cc.includes('NC'),
                    ND: cc.includes('ND'),
                    isCC0: false
                };
            }
            renderCcDecryptor();
            triggerSound('click');
        });
    });

    brickBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.brick;
            ccBricks.isCC0 = false;
            if (key === 'BY') {
                ccBricks.BY = true;
                notifyToast(st('crediter_image.toast_by_required', 'Toutes les licences CC (sauf CC0) incluent BY : il faut citer l\'auteur !'), 'info');
            } else {
                ccBricks[key] = !ccBricks[key];
                if (key === 'ND' && ccBricks.ND) {
                    ccBricks.SA = false;
                } else if (key === 'SA' && ccBricks.SA) {
                    ccBricks.ND = false;
                }
                if (!ccBricks.BY) {
                    ccBricks.BY = true;
                }
            }
            renderCcDecryptor();
            triggerSound('click');
        });
    });

    // Quiz logic
    const quizProgressLabel = document.getElementById('quiz-progress-label');
    const quizScoreLabel = document.getElementById('quiz-score-label');
    const quizQuestionText = document.getElementById('quiz-question-text');
    const quizOptionsRow = document.getElementById('quiz-options-row');
    const quizFeedback = document.getElementById('quiz-feedback');
    const btnQuizNext = document.getElementById('btn-quiz-next');

    function renderQuizQuestion() {
        quizAnswered = false;
        const item = QUIZ_QUESTIONS[quizIdx];
        quizProgressLabel.textContent = st('crediter_image.quiz_progress', 'Question {idx} / {total}', { idx: quizIdx + 1, total: QUIZ_QUESTIONS.length });
        quizScoreLabel.textContent = st('crediter_image.quiz_score', 'Score : {score}', { score: quizScore });
        quizQuestionText.textContent = st(item.qKey, item.q);
        quizFeedback.className = 'feedback-box';
        quizFeedback.textContent = '';
        btnQuizNext.style.display = 'none';

        clearElement(quizOptionsRow);
        item.options.forEach((optText, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quiz-opt-btn';
            btn.textContent = st(item.optKeys[idx], optText);
            btn.addEventListener('click', () => {
                if (quizAnswered) {
                    return;
                }
                quizAnswered = true;
                const isRight = idx === item.correct;
                btn.classList.add(isRight ? 'correct' : 'wrong');
                if (!isRight) {
                    quizOptionsRow.children[item.correct]?.classList.add('correct');
                } else {
                    quizScore++;
                    quizScoreLabel.textContent = st('crediter_image.quiz_score', 'Score : {score}', { score: quizScore });
                }
                quizFeedback.className = 'feedback-box ' + (isRight ? 'success' : 'error') + ' visible';
                quizFeedback.textContent = st(item.explainKey, item.explain);
                btnQuizNext.style.display = 'inline-flex';
                triggerSound(isRight ? 'success' : 'error');
            });
            quizOptionsRow.appendChild(btn);
        });
    }

    btnQuizNext.addEventListener('click', () => {
        quizIdx = (quizIdx + 1) % QUIZ_QUESTIONS.length;
        if (quizIdx === 0) {
            quizScore = 0;
        }
        renderQuizQuestion();
        triggerSound('click');
    });

    document.getElementById('btn-copy-search-tip').addEventListener('click', () => {
        const txt = document.getElementById('search-tip-text').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).catch(() => { });
        }
        notifyToast(st('crediter_image.toast_search_copied', 'Requête exemple copiée !'), 'success');
        triggerSound('click');
    });

    // Mode TBI / Projection Hook
    window.__onProjectionChange = function (active) {
        document.body.classList.toggle('mode-tbi', Boolean(active));
    };

    // Universal Reset Hook
    window.__onResetApp = function () {
        solvedSet['7H'].clear();
        solvedSet['8H'].clear();
        streak = 0;
        quizIdx = 0;
        quizScore = 0;
        ccBricks = { BY: true, SA: true, NC: false, ND: false, isCC0: false };
        renderChallenge(0);
        renderCcDecryptor();
        renderQuizQuestion();
    };

    // Expose Test Engine
    window.CrediterImageEngine = {
        getChallenges: () => CHALLENGES,
        evaluateSubmission,
        computeCcRights,
        normalizeLicenseCode,
        getActiveClipboard: () => activeClipboard,
        getSolvedCount: (grade) => solvedSet[grade || practiceGrade].size,
        switchTab,
        renderChallenge
    };

    // Initialize
    renderChallenge(0);
    renderCcDecryptor();
    renderQuizQuestion();
    window.fa?.createIcons?.();
})();
    
